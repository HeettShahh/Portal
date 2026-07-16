This is a comprehensive guide to architecting your Firebase backend to support the Portal app. Since you are building a two-sided marketplace (User & Driver), your data structure must be secure, scalable, and support real-time synchronization.

Here is your complete Firestore Blueprint.

1. Database Schema (The "Data" Structure)

Firestore is a NoSQL document database. You should organize your data into root Collections and Documents.

Collection: users

This is the master record for everyone. A single user can be both a customer and a driver.

Document ID: auth.uid (Matches Authentication UID)

Fields:

uid: string

email: string

name: string

phone: string

profilePicture: url

accountType: 'user' | 'driver' (Current active mode)

roles: ['user', 'driver'] (What they are allowed to be)

createdAt: timestamp

fcmToken: string (For Push Notifications)

User Specifics:

savedAddresses: Array of objects { label: "Home", address: "...", lat: 0, lng: 0 }

stripeCustomerId: string (For payments)

Driver Specifics (Nested Object):

driverStatus: 'pending' | 'approved' | 'rejected'

isOnline: boolean

currentLocation: GeoPoint (Real-time lat/lng)

vehicle: { type: 'car', plate: 'ABC-123', color: 'Blue' }

stats: { totalEarnings: 0, rating: 4.9, totalDeliveries: 0 }

walletBalance: number

Collection: deliveries (formerly packageRequests)

The core transaction record.

Document ID: Auto-generated

Fields:

status: 'pending' | 'accepted' | 'picked-up' | 'in-transit' | 'delivered' | 'cancelled'

Customer Info:

userId: string (Reference to users)

pickupAddress: string

pickupLocation: GeoPoint

dropoffAddress: string

dropoffLocation: GeoPoint

packageDetails: { size: 'small', weight: '5kg', type: 'electronics' }

Financials:

price: number (Cost to user)

driverPayout: number (Earnings for driver, e.g., 80% of price)

paymentStatus: 'paid' | 'pending_capture'

Driver Info:

driverId: string (null if pending)

driverLocation: GeoPoint (Snapshot at acceptance)

Timestamps:

createdAt: serverTimestamp

acceptedAt: timestamp

deliveredAt: timestamp

Security:

deliveryPhoto: url (Proof of delivery)

verificationCode: string (4-digit code user gives to driver)

Collection: driverApplications

Sensitive data separated from the public profile.

Document ID: auth.uid

Fields:

licenseFrontUrl: url

licenseBackUrl: url

insuranceUrl: url

status: 'pending' | 'reviewing' | 'approved'

submittedAt: timestamp

Collection: transactions

The ledger for the wallet.

Document ID: Auto-generated

Fields:

userId: string

amount: number

type: 'deposit' | 'withdrawal' | 'earning' | 'payment'

referenceId: string (Link to deliveryId or Stripe ID)

status: 'success' | 'pending' | 'failed'

timestamp: serverTimestamp

Collection: chats

For messaging between user and driver.

Document ID: {deliveryId} (One chat per delivery)

Sub-collection: messages

senderId: string

text: string

timestamp: serverTimestamp

2. Firestore Security Rules (The "Guard")

You must implement these rules in your Firebase Console to prevent data theft and ensure process integrity.

JavaScript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Helper functions
    function isSignedIn() {
      return request.auth != null;
    }
    function isOwner(userId) {
      return request.auth.uid == userId;
    }
    function isDriver() {
      // Check if the user has a driver profile in their user doc
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data.driverStatus == 'approved';
    }

    // --- USERS ---
    match /users/{userId} {
      // Users can read/write their own profile
      allow read, update: if isOwner(userId);
      // Anyone can create a profile (Sign up)
      allow create: if isSignedIn(); 
    }

    // --- DRIVER APPLICATIONS ---
    match /driverApplications/{userId} {
      // Only the applicant can create/read. Only ADMINS (you) can update status.
      allow create, read: if isOwner(userId);
      // No update allowed by user to prevent faking approval
      allow update: if false; 
    }

    // --- DELIVERIES (The Complex Logic) ---
    match /deliveries/{deliveryId} {
      
      // 1. Create: Any signed-in user can request a package
      allow create: if isSignedIn() 
        && request.resource.data.status == 'pending'
        && request.resource.data.userId == request.auth.uid;

      // 2. Read: 
      // - The owner (User)
      // - The assigned driver
      // - OR any driver IF the status is 'pending' (So they can see available jobs)
      allow read: if isOwner(resource.data.userId) 
        || (isDriver() && (resource.data.driverId == request.auth.uid || resource.data.status == 'pending'));

      // 3. Update:
      // - The assigned Driver can update status (pickup/deliver) and location
      // - The User can cancel if status is 'pending'
      // - A Driver can ACCEPT a job (Atomic Transaction required ideally, but rules help)
      allow update: if 
        // Scenario A: Driver Accepting Job
        (isDriver() 
         && resource.data.status == 'pending' 
         && request.resource.data.status == 'accepted'
         && request.resource.data.driverId == request.auth.uid)
        
        || 
        
        // Scenario B: Assigned Driver updating progress
        (isDriver() && resource.data.driverId == request.auth.uid);
    }

    // --- WALLET / TRANSACTIONS ---
    match /transactions/{txId} {
      allow read: if isOwner(resource.data.userId);
      // NEVER allow client-side writes for money. 
      // Use Cloud Functions for creating transaction records.
      allow write: if false; 
    }
  }
}
3. The "Accept Logic" (Race Condition Handling)

When a user requests a package, it shows up on multiple drivers' screens. If two drivers click "Accept" at the exact same second, you need to ensure only one gets it.

Do NOT use a simple setDoc. Use a Transaction.

In your useDriverDeliveries.ts (inside acceptDelivery function):

TypeScript
import { runTransaction, doc } from "firebase/firestore";

const acceptDelivery = async (id: string) => {
  const deliveryRef = doc(db, "deliveries", id);

  try {
    await runTransaction(db, async (transaction) => {
      const deliveryDoc = await transaction.get(deliveryRef);
      if (!deliveryDoc.exists()) throw "Document does not exist!";

      const data = deliveryDoc.data();
      
      // CRITICAL CHECK: Is it still pending?
      if (data.status !== "pending") {
        throw "Job already taken by another driver!";
      }

      // If yes, claim it
      transaction.update(deliveryRef, {
        status: "accepted",
        driverId: auth.currentUser!.uid,
        acceptedAt: serverTimestamp()
      });
    });
    
    toast.success("Job Accepted!");
  } catch (e) {
    toast.error("Job unavailable: " + e);
  }
};
4. Real-Time Stats & Wallet (Cloud Functions)

You asked for automatic updates of earnings, ratings, and deliveries. Do not do this on the frontend. If a hacker modifies their app code, they could send totalEarnings: 999999 to your database.

You need Firebase Cloud Functions (Server-side logic) to listen to changes and update stats safely.

Example Logic (Concept):

Trigger: onUpdate of a deliveries document.

Condition: If status changes from in-transit to delivered.

Action:

Get the driverId and driverPayout amount.

Update users/{driverId} -> Increment walletBalance by driverPayout.

Update users/{driverId} -> Increment totalDeliveries by 1.

Create a document in transactions collection recording the earning.

5. Managing "Switching Modes" in Firestore

To support your requirement that "User Mode" and "Driver Mode" feel distinct but share an account:

Unified Auth: Keep one users document.

Role Flag: The field accountType in the users document dictates the "Default" view on login.

When they click "Switch to Driver": Update Firestore accountType to 'driver'.

When they click "Switch to User": Update Firestore accountType to 'user'.

App Logic: Your App.tsx already listens to user state. By updating the Firestore document, the onSnapshot listener in your app will detect the change and perform the redirection logic automatically if you wire it up that way (or keep it local storage for speed, as we did).

6. Driver "Popup" Logic

You asked for the request to "pop up" for drivers.

Firestore Query: Your useDriverDeliveries hook is already listening to where('status', '==', 'pending').

The UI: When a new document enters that query snapshot, React will re-render.

Notification: Inside your useEffect in useDriverDeliveries, compare the previous list of jobs to the new list. If new > old, trigger a local notification sound or a toast saying "New Delivery Request Nearby!".

7. Offers, Referrals & Settings

Settings: Store these in the users/{uid} doc under a map field settings: { pushEnabled: true, emailEnabled: false }.

Referrals:

Add referralCode (e.g., "ALEX123") to the user doc.

Add referredBy field to track who invited them.

Use a Cloud Function to award $10 to the referrer when the referee completes their first delivery.

Offers: Create a root collection offers.

Fields: code, discountPercent, expiryDate, maxUses.

Drivers/Users read from this collection to see banners in the app.