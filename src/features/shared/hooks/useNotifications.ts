import { useState, useEffect } from 'react';
import { 
  collection, query, where, orderBy, onSnapshot, 
  addDoc, updateDoc, deleteDoc, doc, serverTimestamp, 
  limit, writeBatch 
} from 'firebase/firestore';
import { getToken, onMessage } from 'firebase/messaging';
import { onAuthStateChanged, User } from 'firebase/auth';
import { db, auth, messaging } from '../../../firebaseConfig'; 
import { toast } from 'sonner';

// --- TYPES ---
export type NotificationType = 'delivery' | 'promotion' | 'account' | 'system' | 'driver';

export type Notification = {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string; // ISO String for UI
  createdAt?: any;   // Firestore Timestamp
  read: boolean;
  actionUrl?: string;
  actionLabel?: string;
  orderId?: string;
};

const VAPID_KEY = import.meta.env.VITE_FIREBASE_VAPID_KEY; 

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>(Notification.permission);

  // 1. Listen for Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (!user) {
        setNotifications([]);
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // 2. Real-time Firestore Subscription
  useEffect(() => {
    if (!currentUser) return;

    setLoading(true);
    
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', currentUser.uid),
      orderBy('createdAt', 'desc'),
      limit(50) // Limit to last 50 to save bandwidth
    );

    const unsubNotifs = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        // Convert Firestore timestamp to ISO string for safe UI rendering
        timestamp: doc.data().createdAt?.toDate ? doc.data().createdAt.toDate().toISOString() : new Date().toISOString()
      })) as Notification[];
      setNotifications(data);
      setLoading(false);
    });

    const unsubUser = onSnapshot(doc(db, 'users', currentUser.uid), (docSnap) => {
      if (docSnap.exists()) {
        setPushEnabled(docSnap.data().pushEnabled || false);
      }
    });

    if ('Notification' in window) {
      setPermissionStatus(Notification.permission);
    }

    return () => {
      unsubNotifs();
      unsubUser();
    };
  }, [currentUser]);

  // --- ACTIONS ---

  /**
   * Request Push Permission & Save Token
   * This logic asks the OS for permission and gets the ID needed to send pushes.
   */
  // Inside useNotifications.ts

  useEffect(() => {
    if (messaging) {
      const unsubscribe = onMessage(messaging, (payload) => {
        console.log("Foreground Message:", payload);
        toast.info(payload.notification?.title || "New Message", {
          description: payload.notification?.body,
          action: {
            label: "View",
            onClick: () => window.location.href = '/notifications'
          }
        });
      });
      return () => unsubscribe();
    }
  }, []);

  const enablePushNotifications = async () => {
    if (!messaging || !currentUser) {
      console.error("Messaging or User not initialized");
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      setPermissionStatus(permission);

      if (permission === 'granted') {
        
        // 🔹 REGISTER SERVICE WORKER WITH ENV VARS
        if ('serviceWorker' in navigator) {
          // We pass the ENV variables as URL parameters here!
          const swUrl = `/firebase-messaging-sw.js?${new URLSearchParams({
            apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
            authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
            projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
            storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
            messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
            appId: import.meta.env.VITE_FIREBASE_APP_ID,
          }).toString()}`;

          await navigator.serviceWorker.register(swUrl);
        }

        // Get Token
        const token = await getToken(messaging, { vapidKey: VAPID_KEY });
        console.log("🔥 FCM Token:", token);

        // Save to DB
        await updateDoc(doc(db, 'users', currentUser.uid), {
          fcmToken: token,
          pushEnabled: true
        });

        toast.success("Push notifications enabled!");
      } else {
        toast.error("Permission denied. Enable in browser settings.");
        await updateDoc(doc(db, 'users', currentUser.uid), { pushEnabled: false });
      }
    } catch (error) {
      console.error("Error enabling push:", error);
      toast.error("Failed to enable notifications.");
    }
  };

  const requestPushPermission = async () => {
    if (!messaging || !currentUser) return;

    try {
      // Register SW with Query Params
      if ('serviceWorker' in navigator) {
        const swUrl = `/firebase-messaging-sw.js?${new URLSearchParams({
          apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
          authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
          projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
          storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
          messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
          appId: import.meta.env.VITE_FIREBASE_APP_ID,
        }).toString()}`;

        await navigator.serviceWorker.register(swUrl);
      }

      const permission = await Notification.requestPermission();
      setPermissionStatus(permission);

      if (permission === 'granted') {
        const token = await getToken(messaging, { vapidKey: VAPID_KEY });
        console.log("FCM Token:", token);

        await updateDoc(doc(db, 'users', currentUser.uid), {
          fcmToken: token,
          pushEnabled: true
        });
        
        toast.success("Notifications enabled!");
      } else {
        toast.error("Permission denied");
        await updateDoc(doc(db, 'users', currentUser.uid), { pushEnabled: false });
      }
    } catch (error) {
      console.error("Push Error:", error);
      toast.error("Failed to enable notifications. Ensure you are on HTTPS or Localhost.");
    }
  };

  const disablePushNotifications = async () => {
    if (!currentUser) return;
    try {
      // Logic to delete token could go here, but usually just flagging false is enough
      await updateDoc(doc(db, 'users', currentUser.uid), { pushEnabled: false });
      setPushEnabled(false);
      toast.info("Notifications disabled");
    } catch (e) { console.error(e); }
  };

  // Add a notification (Usually done by backend, but useful for testing/local actions)
  const addNotification = async (notification: Omit<Notification, 'id' | 'timestamp' | 'read' | 'userId' | 'createdAt'>) => {
    if (!currentUser) return;
    try {
      await addDoc(collection(db, 'notifications'), {
        ...notification,
        userId: currentUser.uid,
        read: false,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      console.error("Error adding notification:", error);
    }
  };

  const markAsRead = async (id: string) => {
    if (!currentUser) return;
    try {
      const ref = doc(db, 'notifications', id);
      await updateDoc(ref, { read: true });
    } catch (error) {
      console.error("Error marking read:", error);
    }
  };

  const markAllAsRead = async () => {
    if (!currentUser) return;
    const batch = writeBatch(db);
    const unread = notifications.filter(n => !n.read);
    
    unread.forEach(n => {
      const ref = doc(db, 'notifications', n.id);
      batch.update(ref, { read: true });
    });

    try {
      await batch.commit();
      toast.success("All marked as read");
    } catch (error) {
      console.error("Batch update failed:", error);
    }
  };

  const deleteNotification = async (id: string) => {
    if (!currentUser) return;
    try {
      await deleteDoc(doc(db, 'notifications', id));
    } catch (error) {
      toast.error("Could not delete notification");
    }
  };

  const clearAll = async () => {
    if (!currentUser) return;
    const batch = writeBatch(db);
    notifications.forEach(n => {
      const ref = doc(db, 'notifications', n.id);
      batch.delete(ref);
    });
    await batch.commit();
  };

  // --- HELPERS (Pure UI logic) ---

  const getUnreadCount = () => notifications.filter(n => !n.read).length;

  const getTypeIcon = (type: NotificationType) => {
    const icons: Record<NotificationType, string> = {
      'delivery': 'Package',
      'promotion': 'Tag',
      'account': 'User',
      'system': 'Settings',
      'driver': 'MessageSquare',
    };
    return icons[type] || 'Bell';
  };

  const getTypeColor = (type: NotificationType) => {
    const colors: Record<NotificationType, string> = {
      'delivery': 'bg-blue-500',
      'promotion': 'bg-green-500',
      'account': 'bg-purple-500',
      'system': 'bg-gray-500',
      'driver': 'bg-orange-500',
    };
    return colors[type] || 'bg-gray-500';
  };

  const getTypeLabel = (type: NotificationType) => {
    const labels: Record<NotificationType, string> = {
      'delivery': 'Delivery Updates',
      'promotion': 'Promotions',
      'account': 'Account',
      'system': 'System',
      'driver': 'Driver Messages',
    };
    return labels[type] || 'Notification';
  };

  return {
    notifications,
    loading,
    pushEnabled,
    permissionStatus,
    enablePushNotifications,
    disablePushNotifications,
    requestPushPermission,
    addNotification,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    getUnreadCount,
    getTypeIcon,
    getTypeColor,
    getTypeLabel,
  };
}