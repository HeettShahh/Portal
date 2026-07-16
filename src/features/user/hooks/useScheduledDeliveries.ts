import {
  addDoc,
  collection,
  deleteDoc, // ✅ Added deleteDoc
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { auth, db } from '../../../firebaseConfig'; // Check your path to firebaseConfig

export type ScheduledDelivery = {
  id: string;
  userId: string;

  // Address Info
  pickupAddress: string;
  pickupLat?: number;
  pickupLng?: number;
  dropoffAddress: string;
  dropoffLat?: number;
  dropoffLng?: number;
  // Schedule Info
  scheduledDate: string;
  scheduledTime: string;
  // Package Info
  packageSize: 'small' | 'medium' | 'large';
  packageDescription: string;
  packageWeight?: string;
  packageValue?: string;

  specialInstructions?: string;
  distance?: number;
  recurring: boolean;
  recurringPattern?: 'daily' | 'weekly' | 'monthly';
  recurringDays?: number[]; 
  recurringEndDate?: string;
  estimatedPrice: number;
  status: 'scheduled' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled';
  
  driverId?: string;
  driverName?: string; 
  orderId?: string;
  createdAt?: any;
};

export function useScheduledDeliveries() {
  const [scheduledDeliveries, setScheduledDeliveries] = useState<ScheduledDelivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(() => auth.currentUser);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged(setUser);
    return () => unsub();
  }, []);

  // 1. Real-time Listener
  useEffect(() => {
    if (!user) {
        setScheduledDeliveries([]);
        setLoading(false);
        return;
    }

    const q = query(
      collection(db, 'scheduledDeliveries'),
      where('userId', '==', user.uid),
      orderBy('scheduledDate', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ScheduledDelivery[];
      setScheduledDeliveries(data);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching scheduled deliveries:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Helper to remove undefined values
  const sanitizeData = (data: any) => {
    return Object.entries(data).reduce((acc, [key, value]) => {
      if (value !== undefined) {
        acc[key] = value;
      }
      return acc;
    }, {} as any);
  };

  // --- ACTIONS ---

  const addScheduledDelivery = async (delivery: Partial<ScheduledDelivery>) => {
    if (!user) return;

    // Default values if missing
    const defaults = {
        userId: user.uid,
        status: 'scheduled',
        createdAt: serverTimestamp(),
        packageSize: 'small',
        estimatedPrice: 0,
        distance: 0,
        recurring: false
    };

    // Combine and Sanitize
    const finalData = sanitizeData({ ...defaults, ...delivery });

    try {
      await addDoc(collection(db, "scheduledDeliveries"), finalData);
      // Toast handled in component or here
    } catch (error) {
      console.error(error);
      toast.error("Failed to schedule delivery");
      throw error; // Throw so component knows it failed
    }
  };

  // ✅ Added Update Function
  const updateScheduledDelivery = async (id: string, updates: Partial<ScheduledDelivery>) => {
    try {
      const docRef = doc(db, 'scheduledDeliveries', id);
      await updateDoc(docRef, updates);
      // toast.success("Delivery updated"); // Optional toast
    } catch (error) {
      console.error("Error updating delivery:", error);
      toast.error("Failed to update delivery");
    }
  };

  // ✅ Added Delete Function
  const deleteScheduledDelivery = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'scheduledDeliveries', id));
      toast.success("Delivery deleted"); // Optional toast
    } catch (error) {
      console.error("Error deleting delivery:", error);
      toast.error("Failed to delete delivery");
    }
  };

  const cancelScheduledDelivery = async (id: string) => {
    try {
      await updateDoc(doc(db, 'scheduledDeliveries', id), { status: 'cancelled' });
      toast.success("Delivery cancelled");
    } catch (error) {
      console.error(error);
      toast.error("Failed to cancel delivery");
    }
  };

  // --- HELPER FUNCTIONS (For UI) ---

  const getUpcomingDeliveries = () => {
    const now = new Date();
    return scheduledDeliveries.filter((d) => {
      if (d.status === 'cancelled' || d.status === 'completed') return false;
      const dDate = new Date(`${d.scheduledDate}T${d.scheduledTime}:00`);
      return dDate >= now;
    });
  };

  const getPastDeliveries = () => {
    const now = new Date();
    return scheduledDeliveries.filter((d) => {
      if (d.status === 'completed') return true;
      if (d.status === 'cancelled') return false;
      const dDate = new Date(`${d.scheduledDate}T${d.scheduledTime}:00`);
      return dDate < now;
    });
  };

  // ✅ Added Recurring Getter
  const getRecurringDeliveries = () => {
    return scheduledDeliveries.filter(d => d.recurring === true && d.status !== 'cancelled');
  };

  // ✅ Added Recurring Label Helper
  const getRecurringLabel = (delivery: ScheduledDelivery) => {
    if (!delivery.recurring) return '';
    if (delivery.recurringPattern === 'daily') return 'Daily';
    if (delivery.recurringPattern === 'monthly') return 'Monthly';
    
    if (delivery.recurringPattern === 'weekly' && delivery.recurringDays) {
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      // Sort days and map to names
      const dayNames = delivery.recurringDays
        .sort((a, b) => a - b)
        .map(d => days[d]);
      
      return `Weekly on ${dayNames.join(', ')}`;
    }
    return 'Recurring';
  };

  const getStatusColor = (status: ScheduledDelivery['status']) => {
    const colors = {
      scheduled: 'bg-blue-500',
      confirmed: 'bg-green-500',
      'in-progress': 'bg-purple-500',
      completed: 'bg-gray-500',
      cancelled: 'bg-red-500',
    };
    return colors[status] || 'bg-gray-500';
  };

  const getStatusLabel = (status: ScheduledDelivery['status']) => {
    const labels = {
      scheduled: 'Scheduled',
      confirmed: 'Confirmed',
      'in-progress': 'In Progress',
      completed: 'Completed',
      cancelled: 'Cancelled',
    };
    return labels[status] || status;
  };

  const formatDateTime = (date: string, time: string) => {
    try {
    const dateObj = new Date(`${date}T${time}`);
    return dateObj.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
    } catch (e) {
      return `${date} ${time}`;
    }
  };

  return {
    scheduledDeliveries,
    loading,
    addScheduledDelivery,
    updateScheduledDelivery, // ✅ Exported
    cancelScheduledDelivery,
    deleteScheduledDelivery, // ✅ Exported
    getUpcomingDeliveries,
    getPastDeliveries,
    getRecurringDeliveries,  // ✅ Exported
    getRecurringLabel,       // ✅ Exported
    getStatusColor,
    getStatusLabel,
    formatDateTime
  };
}