import express from 'express';
import http from 'http';
import { Server, Socket } from 'socket.io';
import cors from 'cors';

// --- FIREBASE ADMIN SETUP ---
// Make sure serviceAccountKey.json is in your server folder!
var admin = require("firebase-admin");
var serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
// ----------------------------

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    // ✅ ALLOWS ALL YOUR URLS (Localhost + Network IP)
    origin: [
      "http://localhost:3120", 
      "https://localhost:3120", 
      "http://localhost:5173",
      "https://localhost:5173",
      "http://172.24.185.79:3120",
      "https://172.24.185.79:3120",
      "http://100.70.103.148:3120",
      "https://100.70.103.148:3120"
    ],
    methods: ["GET", "POST"],
    credentials: true
  },
});

// --- TYPES ---
type OrderStatus = 'accepted' | 'picked-up' | 'delivered';

interface Order {
  id: string; 
  orderId: string; 
  customerId: string;
  customerName: string;
  driverId?: string;
  driverName?: string;
  pickupLocation: string;
  dropoffLocation: string;
  price: number;
  status: OrderStatus;
  packageSize?: string;
  distance?: number;
  trackingNumber?: string;
  isFromSchedule?: boolean;
  scheduledTime?: string;
}

// In-Memory State for Active Orders (Syncs with Frontend Map)
let activeOrders: Order[] = [];

const getOrder = (id: string) => activeOrders.find(o => o.id === id);

io.on("connection", (socket: Socket) => {
  console.log(`Socket Connected: ${socket.id}`);

  // ==========================================
  // 1. ORDER LIFECYCLE
  // ==========================================
  
  // User Creates Order
  socket.on("create_order", (order: Order) => {
    activeOrders.push(order);
    socket.join(order.id); 
    io.emit("new_job_available", order);
    console.log(`New Order Broadcast: ${order.orderId}`);
  });

  // Driver Goes Online
  socket.on("driver_online", () => {
    // Return all currently active/accepted jobs so driver map populates
    const available = activeOrders; 
    socket.emit("sync_pending_jobs", available);
  });

  // Driver Accepts Order
  socket.on("accept_order", async (data: { orderId: string, driverId: string, driverName: string }) => {
    let order = getOrder(data.orderId);

    // Robustness: If server restarted, memory is empty. Fetch from DB.
    if (!order) {
        try {
            const docSnap = await db.collection('packageRequests').doc(data.orderId).get();
            if (docSnap.exists) {
                const d = docSnap.data();
                order = {
                    id: docSnap.id,
                    orderId: docSnap.id,
                    customerId: d.userId,
                    customerName: d.userName || "Customer",
                    pickupLocation: d.pickupAddress,
                    dropoffLocation: d.dropoffAddress,
                    price: d.price,
                    status: d.status,
                    trackingNumber: d.trackingNumber,
                    // ... other fields
                } as Order;
                activeOrders.push(order); // Re-hydrate memory
            }
        } catch(e) {
            console.error("Error fetching order from DB:", e);
        }
    }

    if (!order) {
      socket.emit("error", "Job already taken or unavailable.");
      io.emit("job_taken", data.orderId); 
      return;
    }

    order.status = 'accepted';
    order.driverId = data.driverId;
    order.driverName = data.driverName;

    socket.join(order.id);
    io.to(order.id).emit("order_status_updated", order);
    io.emit("job_taken", order.id);
    socket.emit("order_accepted_success", order);

    // ✅ FORCE CREATE CONVERSATION DOCUMENT SO IT APPEARS FOR DRIVER
    try {
        await db.collection('conversations').doc(order.id).set({
            id: order.id,
            orderId: order.orderId,
            participants: [order.customerId, data.driverId], // Critical for visibility
            userName: order.customerName,
            driverName: data.driverName,
            trackingNumber: order.trackingNumber || "N/A",
            isFromSchedule: order.isFromSchedule || false,
            scheduledTime: order.scheduledTime || null,
            status: 'accepted',
            orderStatus: 'accepted',
            updatedAt: new Date().toISOString()
        }, { merge: true });

        // Force UI refresh so driver sees chat immediately
        io.emit("refresh_conversations", { roomId: order.id });
    } catch(e) {
        console.error("Failed to create conversation:", e);
    }
  });

  // ==========================================
  // 2. TRACKING STATUS & LOCKING LOGIC
  // ==========================================

  socket.on("update_order_status", async (data: { orderId: string, status: OrderStatus }) => {
    if (!data.orderId || !data.status) return;

    const order = getOrder(data.orderId);
    if (order) order.status = data.status;
    
    console.log(`🔄 Status Update: ${data.orderId} -> ${data.status}`);

    // 1. Broadcast to everyone tracking this order
    io.to(data.orderId).emit("order_status_updated", { 
        id: data.orderId, 
        status: data.status 
    });
    
    // 2. LOCK CHAT IF DELIVERED
    if (data.status === 'delivered') {
        console.log(`🔒 Locking chat for order: ${data.orderId}`);
        
        // A. Mark DB as completed (Internal 'completed', External 'delivered')
        await db.collection('conversations').doc(data.orderId).set({
            status: 'completed', 
            orderStatus: 'delivered', 
            completedAt: new Date().toISOString()
        }, { merge: true });

        // B. Lock UI
        io.to(data.orderId).emit("status_update", 'delivered');

        // C. Send System Message
        const sysMsg = {
            id: 'sys_' + Date.now(),
            room: data.orderId,
            sender: 'system',
            content: 'Order delivered. Chat closed.',
            timestamp: new Date().toISOString(),
            type: 'system'
        };
        
        await db.collection('messages').add(sysMsg);
        io.to(data.orderId).emit("receive_message", sysMsg);
        
        // D. Refresh Sidebars
        io.emit("refresh_conversations", { roomId: data.orderId });
    } else {
        // Update DB status for 'picked-up' so sidebar badge updates
        await db.collection('conversations').doc(data.orderId).set({
            orderStatus: data.status 
        }, { merge: true });
        
        io.to(data.orderId).emit("status_update", data.status);
    }
  });

  // ==========================================
  // 3. CHAT & MESSAGING
  // ==========================================
  
  socket.on("leave_chat", (roomId) => {
    socket.leave(roomId);
  });

  // A. FETCH CONVERSATION LIST
  socket.on("get_conversations", async ({ role, userId }) => {
    if (!userId) return;

    console.log(`🔍 Fetching chats for ${role}: ${userId}`);

    try {
        const snapshot = await db.collection('conversations')
            .where('participants', 'array-contains', userId)
            .get();

        const list = snapshot.docs.map((doc: any) => {
            const data = doc.data();
            let displayName = "Chat";
            if (role === 'driver') displayName = data.userName || "Customer";
            if (role === 'user') displayName = data.driverName || "Driver";

            return {
                id: doc.id,
                orderId: data.orderId,
                trackingNumber: data.trackingNumber || "N/A", 
                name: displayName, 
                lastMessage: data.lastMessage,
                lastMessageTime: data.lastMessageTime,
                unreadCount: 0,
                // Critical: Prioritize orderStatus for display
                status: data.orderStatus || data.status || 'accepted',
                isFromSchedule: data.isFromSchedule || false,
                scheduledTime: data.scheduledTime
            };
        });

        // Sort: Active First, then by Time
        list.sort((a: any, b: any) => {
            const isADelivered = a.status === 'delivered' || a.status === 'completed';
            const isBDelivered = b.status === 'delivered' || b.status === 'completed';

            if (isADelivered && !isBDelivered) return 1;
            if (!isADelivered && isBDelivered) return -1;

            return new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime();
        });

        socket.emit("update_conversations_list", list);
    } catch (error) {
        console.error("Error fetching list:", error);
    }
  });

  // B. JOIN CHAT
  socket.on("join_chat", async (roomId: string) => {
    socket.rooms.forEach(room => {
       if (room !== socket.id) socket.leave(room);
    });

    socket.join(roomId);

    try {
        const messagesSnapshot = await db.collection('messages')
            .where('room', '==', roomId)
            .get();

        const history = messagesSnapshot.docs.map((doc: any) => doc.data());
        
        history.sort((a: any, b: any) => 
            new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        );

        socket.emit("load_chat_history", history);

        // Check Status (Lock/Unlock)
        const convDoc = await db.collection('conversations').doc(roomId).get();
        if (convDoc.exists) {
            const data = convDoc.data();
            if (data?.status === 'completed' || data?.orderStatus === 'delivered') {
                socket.emit("status_update", 'delivered');
            } else {
                socket.emit("status_update", data?.orderStatus || 'accepted');
            }
        }
    } catch(e) {
        console.error("Error joining chat:", e);
    }
  });

  // C. SEND MESSAGE
  socket.on("send_message", async (data) => {
    const { room, content } = data;

    try {
      // 1. SECURITY CHECK
      const convRef = db.collection('conversations').doc(room);
      const convDoc = await convRef.get();

      if (convDoc.exists) {
          const cData = convDoc.data();
          if (cData?.status === 'completed' || cData?.orderStatus === 'delivered') {
              console.log(`🚫 Blocked message in locked room: ${room}`);
              socket.emit("status_update", "delivered");
              return; 
          }
      }

      // 2. Save Message
      await db.collection('messages').add(data);

      // 3. ROBUST PARTICIPANT RESOLUTION
      let participants: string[] = [];
      let userName = "User";
      let driverName = "Driver";
      
      const activeOrder = getOrder(room);
      if (activeOrder) {
          participants = [activeOrder.customerId, activeOrder.driverId || ""];
          userName = activeOrder.customerName;
          driverName = activeOrder.driverName || "Driver";
      } 
      
      if (participants.length < 2) {
          const orderDoc = await db.collection('packageRequests').doc(room).get();
          if (orderDoc.exists) {
              const oData = orderDoc.data();
              const p1 = oData?.userId || activeOrder?.customerId;
              const p2 = oData?.driverId || activeOrder?.driverId;
              participants = [p1, p2];
              if (oData?.userName) userName = oData.userName;
              if (oData?.driverName) driverName = oData.driverName;
          }
      }

      if (convDoc.exists) {
          const existingData = convDoc.data();
          if (existingData?.participants?.length > 0) {
              if (participants.length === 0) participants = existingData.participants;
              if (userName === "User") userName = existingData.userName;
              if (driverName === "Driver") driverName = existingData.driverName;
          }
      }
      
      participants = participants.filter(p => p); 

      // 4. Update Document (✅ FIX: Use the calculated variables!)
      const updateData: any = {
        id: room,
        orderId: room,
        lastMessage: content,
        lastMessageTime: new Date().toISOString(),
        participants: participants, 
        userName: userName,     
        driverName: driverName, 
        updatedAt: new Date(),
      };

      if (!convDoc.exists) {
          updateData.status = 'in_progress';
      }

      // ✅ FIX: Use updateData here instead of a hardcoded object
      await convRef.set(updateData, { merge: true });

      // 5. Broadcast
      io.to(room).emit("receive_message", data);
      io.emit("refresh_conversations", { roomId: room });

    } catch (error) {
      console.error("Error sending message:", error);
    }
  });
  
  // ==========================================
  // 4. LOCATION TRACKING
  // ==========================================
  socket.on("share_driver_location", (data) => {
    socket.to(data.orderId).emit("track_driver", data.location);
  });

  // D. DELETE CONVERSATION (Hard Delete for User Perspective)
  socket.on("delete_conversation", async ({ roomId, userId }) => {
    try {
      const docRef = db.collection('conversations').doc(roomId);
      const doc = await docRef.get();
      if (!doc.exists) return;
      
      const data = doc.data();
      // Remove the user from participants so they don't see it anymore
      const updatedParticipants = (data.participants || []).filter((p: string) => p !== userId);
      
      await docRef.update({ participants: updatedParticipants });
      
      // Notify client to remove from list
      socket.emit("refresh_conversations", { roomId });
    } catch(e) { console.error(e); }
  });
  
});



const PORT = 3001;
server.listen(PORT, "0.0.0.0", () => {
  console.log(`REAL-TIME SERVER RUNNING ON PORT ${PORT}`);
});