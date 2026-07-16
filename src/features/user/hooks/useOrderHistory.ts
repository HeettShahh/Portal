import { useEffect, useState } from 'react';
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  doc,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../../../firebaseConfig';
import { toast } from 'sonner';

export type OrderStatus =
  | 'pending'
  | 'scheduled' // Added for scheduled deliveries
  | 'driver-assigned'
  | 'picked-up'
  | 'in-transit'
  | 'delivered'
  | 'cancelled'
  | 'completed';

export type Order = {
  id: string;
  type: 'immediate' | 'scheduled'; // To know which collection it came from
  date: string;
  trackingNumber: string;
  
  pickupAddress: string;
  pickupName?: string;
  pickupPhone?: string;

  dropoffAddress: string;
  dropoffName?: string;
  dropoffPhone?: string;

  packageDescription: string;
  packageWeight: string;
  packageSize: string;
  packageValue: string;

  transportMode: any; // Simplified for flexibility

  price: number;
  distance: number;
  estimatedTime: string;

  status: OrderStatus;

  driverName?: string;
  driverPhone?: string;
  driverRating?: number;

  insurance?: boolean;
  insuranceFee?: number;
  promoCode?: string;

  rating?: number;
  review?: string;
};

export function useOrderHistory(userId?: string) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setOrders([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    // 1. Query for Immediate Requests
    const q1 = query(
      collection(db, 'packageRequests'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    // 2. Query for Scheduled Deliveries
    const q2 = query(
      collection(db, 'scheduledDeliveries'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    let immediateOrders: Order[] = [];
    let scheduledOrders: Order[] = [];

    // Helper to merge lists and update state
    const updateCombinedOrders = () => {
      const combined = [...immediateOrders, ...scheduledOrders];
      // Sort combined list by date (newest first)
      combined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setOrders(combined);
      setLoading(false);
    };

    // --- Listener 1: Immediate Requests ---
    const unsub1 = onSnapshot(q1, (snapshot) => {
      immediateOrders = snapshot.docs.map((d) => {
        const data = d.data();
        return normalizeOrderData(d.id, data, 'immediate');
      });
      updateCombinedOrders();
    }, (error) => console.error("History Error (Requests):", error));

    // --- Listener 2: Scheduled Deliveries ---
    const unsub2 = onSnapshot(q2, (snapshot) => {
      scheduledOrders = snapshot.docs.map((d) => {
        const data = d.data();
        return normalizeOrderData(d.id, data, 'scheduled');
      });
      updateCombinedOrders();
    }, (error) => console.error("History Error (Scheduled):", error));

    return () => {
      unsub1();
      unsub2();
    };
  }, [userId]);

  /* --- HELPER: Normalize Data Structure --- */
  // This makes sure data from both collections looks the same to the UI
  const normalizeOrderData = (id: string, data: any, type: 'immediate' | 'scheduled'): Order => {
    let dateStr = new Date().toISOString();
    
    // Handle Firestore Timestamps
    if (data.createdAt instanceof Timestamp) {
      dateStr = data.createdAt.toDate().toISOString();
    } else if (data.scheduledDate && data.scheduledTime) {
      // For scheduled items that might lack createdAt, construct from schedule
      dateStr = `${data.scheduledDate}T${data.scheduledTime}:00`;
    }

    return {
      id: id,
      type: type,
      date: dateStr,
      // Generate a tracking number if missing
      trackingNumber: data.trackingNumber || (type === 'scheduled' ? `SCH-${id.slice(0,6)}` : `REQ-${id.slice(0,6)}`).toUpperCase(),
      
      pickupAddress: data.pickupAddress || 'Unknown',
      pickupName: data.pickupName || '',
      pickupPhone: data.pickupPhone || '',

      dropoffAddress: data.dropoffAddress || 'Unknown',
      dropoffName: data.dropoffName || '',
      dropoffPhone: data.dropoffPhone || '',

      packageDescription: data.packageDescription || 'Package',
      packageWeight: data.packageWeight || '0',
      packageSize: data.packageSize || 'small',
      packageValue: data.packageValue || '0',

      transportMode: data.transportMode || 'car',
      price: data.estimatedPrice || data.price || 0,
      distance: data.distance || 0,
      estimatedTime: data.duration || data.estimatedTime || 'N/A',

      status: data.status || (type === 'scheduled' ? 'scheduled' : 'pending'),

      driverName: data.driverName,
      driverPhone: data.driverPhone,
      
      insurance: data.needsInsurance || false,
      insuranceFee: data.insuranceCost || 0,

      rating: data.rating,
      review: data.review
    };
  };

  /* --- ACTIONS --- */

  const addOrder = async (order: any) => {
    if (!userId) return;
    const now = new Date();
    await addDoc(collection(db, 'packageRequests'), {
      ...order,
      userId,
      createdAt: Timestamp.fromDate(now),
      status: 'pending',
    });
  };

  const cancelOrder = async (orderId: string) => {
    // We don't know which collection the ID belongs to, so we try both safely.
    // This is a "brute force" approach that guarantees cancellation.
    let success = false;
    
    try {
      // Try Package Requests
      await updateDoc(doc(db, 'packageRequests', orderId), { status: 'cancelled' });
      success = true;
    } catch (e) {
      // Ignore error, it might be in the other collection
    }

    if (!success) {
      try {
        // Try Scheduled Deliveries
        await updateDoc(doc(db, 'scheduledDeliveries', orderId), { status: 'cancelled' });
        success = true;
      } catch (e) {
        console.error("Could not cancel order in either collection");
        toast.error("Failed to cancel order");
        return;
      }
    }
    toast.success("Order cancelled");
  };

  const rateOrder = async (orderId: string, rating: number, review?: string) => {
    // Try updating rating in packageRequests (most common for completed orders)
    try {
      await updateDoc(doc(db, 'packageRequests', orderId), { rating, review });
    } catch (e) {
       // If not there, try scheduled
       try {
         await updateDoc(doc(db, 'scheduledDeliveries', orderId), { rating, review });
       } catch (inner) {
         toast.error("Failed to save rating");
       }
    }
  };

  /* --- UI HELPERS --- */

  const getOrdersByStatus = (status: OrderStatus | 'all') =>
    status === 'all'
      ? orders
      : orders.filter((o) => o.status === status);

  const getTransportModeLabel = (mode: string) => {
    const map: any = {
      bike: 'Bike',
      'small-car': 'Small Car',
      car: 'Car',
      suv: 'SUV',
      van: 'Van',
      'mini-truck': 'Mini Truck',
      truck: 'Truck',
    };
    return map[mode] || mode || 'Standard';
  };

  const getStatusLabel = (status: OrderStatus) => {
    const labels: any = {
      pending: 'Pending',
      scheduled: 'Scheduled',
      'driver-assigned': 'Driver Assigned',
      'picked-up': 'Picked Up',
      'in-transit': 'In Transit',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
      completed: 'Completed',
    };
    return labels[status] || status;
  };

  const getStatusColor = (status: OrderStatus) => {
    const colors: any = {
      pending: 'bg-yellow-500',
      scheduled: 'bg-blue-500',
      'driver-assigned': 'bg-blue-600',
      'picked-up': 'bg-purple-500',
      'in-transit': 'bg-orange-500',
      delivered: 'bg-green-500',
      cancelled: 'bg-red-500',
      completed: 'bg-green-600',
    };
    return colors[status] || 'bg-gray-500';
  };

  return {
    orders,
    loading,
    addOrder,
    cancelOrder,
    rateOrder,
    getOrdersByStatus, // This is handled via filtering 'orders' in the UI
    getTransportModeLabel,
    getStatusLabel,
    getStatusColor,
  };
}