const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { onDocumentUpdated, onDocumentCreated } = require("firebase-functions/v2/firestore");
const admin = require("firebase-admin");
const nodemailer = require("nodemailer");

admin.initializeApp();
const db = admin.firestore();

// ==========================================
//  PART 1: EMAIL & PASSWORD RESET LOGIC
// ==========================================

// ⚠️ UPDATE THESE WITH YOUR REAL CREDENTIALS
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'alwayshidden43@gmail.com', 
    pass: 'Heet@1912'      
  }
});

const quirkyMessages = [
    { subject: "Brain fart? We got you.", body: "Looks like the password escaped your mind. Don't worry, it happens to the best of us." },
    { subject: "Knock knock. Who's there? A new password.", body: "Did your cat walk on your keyboard? It's okay, let's start fresh." },
    { subject: "Reset your password (no judgment)", body: "We heard you forgot your password. We promise we won't tell anyone." },
    { subject: "Here is the magic key 🗝️", body: "You requested a password reset. Click the link below to get back in." },
    { subject: "Oops! We did it again.", body: "You forgot your password. It's the circle of life. Let's fix it." },
];

exports.sendQuirkyReset = onCall(async (request) => {
  const email = request.data.email;

  if (!email) {
    throw new HttpsError("invalid-argument", "The function must be called with one argument 'email'.");
  }

  try {
    const link = await admin.auth().generatePasswordResetLink(email);
    const randomMsg = quirkyMessages[Math.floor(Math.random() * quirkyMessages.length)];

    const mailOptions = {
      from: '"Portal Map Team" <your-email@gmail.com>',
      to: email,
      subject: randomMsg.subject,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; text-align: center;">
          <h2>Hello there! 👋</h2>
          <p style="font-size: 16px; color: #555;">${randomMsg.body}</p>
          <br />
          <a href="${link}" style="background-color: #4F46E5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;">Reset My Password</a>
          <br /><br />
          <p style="font-size: 12px; color: #888;">If you didn't ask for this, ignore this email.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return { success: true, message: "Email sent!" };
  } catch (error) {
    console.error("Error sending email:", error);
    throw new HttpsError("internal", "Unable to send reset email.");
  }
});

// ==========================================
//  PART 2: NOTIFICATION SYSTEM (UPDATED TO V2)
// ==========================================

// --- HELPER: Send Notification ---
async function sendNotification(userId, title, body, type, data = {}) {
  try {
    // 1. Write to Firestore (Your In-App History)
    await db.collection("notifications").add({
      userId: userId,
      type: type, 
      title: title,
      message: body,
      read: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      data: data
    });

    // 2. Send Push Notification (Buzz the Phone)
    const userDoc = await db.collection("users").doc(userId).get();
    if (!userDoc.exists) return;

    const userData = userDoc.data();
    
    // Check if they have a token AND if they enabled push
    if (userData.fcmToken && userData.pushEnabled !== false) {
      await admin.messaging().send({
        token: userData.fcmToken,
        notification: { title, body },
        webpush: {
          fcm_options: {
            link: "/notifications" // 👈 Opens this route when clicked
          },
          notification: {
            icon: '/logo192.png' // 👈 Ensure this exists in public folder
          }
        },
        data: {
          ...data,
          type: type,
          click_action: "FLUTTER_NOTIFICATION_CLICK",
        },
      });
      console.log(`Push sent to ${userId}`);
    }
  } catch (error) {
    console.error("Error sending notification:", error);
  }
}

// --- TRIGGER 1: Job Status Updates (Ride/Package Logic) ---
// UPDATED TO V2 SYNTAX: onDocumentUpdated
exports.onPackageStatusChange = onDocumentUpdated("packageRequests/{requestId}", async (event) => {
    const change = event.data; // In V2, 'change' is inside event.data
    const newData = change.after.data();
    const oldData = change.before.data();
    const requestId = event.params.requestId; // In V2, params are in event.params

    if (newData.status === oldData.status) return null;

    const customerId = newData.userId;
    const driverId = newData.driverId;

    // CASE A: Driver Accepted
    if (oldData.status === "pending" && newData.status === "accepted") {
      await sendNotification(
          customerId,
          "Driver on the way! 🚗",
          "A driver has accepted your request.",
          "delivery",
          { requestId, status: "accepted" }
      );
    }

    // CASE B: Picked Up
    if (oldData.status === "accepted" && newData.status === "picked_up") {
      await sendNotification(
          customerId,
          "Package Picked Up 📦",
          "Your driver has picked up the package.",
          "delivery",
          { requestId, status: "picked_up" }
      );
    }

    // CASE C: Delivered
    if (oldData.status === "picked_up" && newData.status === "delivered") {
      await sendNotification(
          customerId,
          "Delivered! ✅",
          "Your package has arrived safely.",
          "delivery",
          { requestId, status: "delivered" }
      );

      if (driverId) {
        await sendNotification(
            driverId,
            "Job Complete",
            "Delivery recorded successfully.",
            "system",
            { requestId }
        );
      }
    }
});

// --- TRIGGER 2: Chat Messages ---
// UPDATED TO V2 SYNTAX: onDocumentCreated
exports.onNewMessage = onDocumentCreated("chats/{chatId}/messages/{messageId}", async (event) => {
    const snapshot = event.data; // In V2, the snapshot is event.data
    if (!snapshot) {
        return;
    }
    
    const messageData = snapshot.data();
    const chatId = event.params.chatId;
    const senderId = messageData.senderId;
    const text = messageData.text || "Sent a photo";

    const chatDoc = await db.collection("chats").doc(chatId).get();
    
    if (!chatDoc.exists) return;

    const chatData = chatDoc.data();
    const recipientId = chatData.participants.find((uid) => uid !== senderId);

    if (recipientId) {
      await sendNotification(
          recipientId,
          "New Message 💬",
          text.length > 50 ? text.substring(0, 50) + "..." : text,
          "driver",
          { chatId }
      );
    }
});