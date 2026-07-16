import { useState, useEffect, useCallback } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  runTransaction,
  doc, 
  serverTimestamp,
  orderBy,
  increment,
  QuerySnapshot,
  DocumentData,
  updateDoc
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { db, auth } from '../../../firebaseConfig';
import { toast } from 'sonner';

/**
 * TYPES
 */
export type DeliveryStatus = 
  | 'available' 
  | 'accepted' 
  | 'picked-up' 
  | 'in-transit' 
  | 'delivered' 
  | 'arrived'
  | 'cancelled';

export type DriverDelivery = {
  id: string;
  orderId: string;
  customerName: string;
  customerPhone?: string;
  customerPhoto?: string;
  pickupAddress: string;
  pickupLat: number;
  pickupLng: number;
  dropoffAddress: string;
  dropoffLat: number;
  dropoffLng: number;
  distance: number; 
  estimatedTime: number; 
  payment: number;
  status: DeliveryStatus;
  requestedTime: string; 
  priority: 'normal' | 'urgent' | 'scheduled' | 'high';
  customerNotes?: string;
  tips?: number;
  driverId?: string;
  scheduledDate?: string; 
  scheduledTime?: string;
  isResurfaced?: boolean;
  
  // --- DUAL SERVICE FIELDS (Fixes TS Error) ---
  serviceType: 'packages' | 'rides';
  packageSize?: 'small' | 'medium' | 'large';
  packageDescription?: string;
  rideType?: string;
  passengers?: number;
};

const SNOOZE_DURATION = 5 * 60 * 1000; // 5 Minutes

export function useDriverDeliveries() {
  const [deliveries, setDeliveries] = useState<DriverDelivery[]>([]);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0); 

  // --- PERSISTENT STATE ---
  const [declinedJobIds, setDeclinedJobIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('portal_declined_jobs');
      return saved ? JSON.parse(saved) : [];
    } catch (e) { return []; }
  });

  const [snoozedJobs, setSnoozedJobs] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem('portal_snoozed_jobs');
      return saved ? JSON.parse(saved) : {};
    } catch (e) { return {}; }
  });

  // --- LISTENERS ---
  useEffect(() => {
    const interval = setInterval(() => setTick(t => t + 1), 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let unsubPackagesPending: () => void;
    let unsubPackagesActive: () => void;
    let unsubRidesPending: () => void;
    let unsubRidesActive: () => void;

    const twoHoursAgo = new Date();
      twoHoursAgo.setHours(twoHoursAgo.getHours() - 2);

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (!user) { setLoading(false); return; }

      // --- QUERIES ---
      const qPackPending = query(
        collection(db, 'packageRequests'), 
        where('status', '==', 'pending'), 
        where('createdAt', '>=', twoHoursAgo), // <-- NEW
        orderBy('createdAt', 'desc')
      );
      
      const qPackActive = query(
        collection(db, 'packageRequests'), 
        where('driverId', '==', user.uid), 
        orderBy('createdAt', 'desc')
      );
      
      const qRidePending = query(
        collection(db, 'rideRequests'), 
        where('status', '==', 'pending'), 
        where('createdAt', '>=', twoHoursAgo), // <-- NEW
        orderBy('createdAt', 'desc')
      );
      
      const qRideActive = query(
        collection(db, 'rideRequests'), 
        where('driverId', '==', user.uid), 
        orderBy('createdAt', 'desc')
      );

      const formatJob = (docSnap: any, service: 'packages' | 'rides'): DriverDelivery => {
          const data = docSnap.data();
          let reqTime = new Date().toISOString();
          if (data.scheduledDate && data.scheduledTime) {
             reqTime = new Date(`${data.scheduledDate}T${data.scheduledTime}`).toISOString();
          } else if (data.createdAt?.toDate) {
             reqTime = data.createdAt.toDate().toISOString();
          }

          return {
            id: docSnap.id,
            serviceType: service,
            orderId: `${service === 'rides' ? 'RID' : 'PKG'}-${docSnap.id.slice(0, 6).toUpperCase()}`,
            customerName: data.pickupName || 'Valued Customer',
            customerPhone: data.pickupPhone || data.phone || '555-000-0000',
            
            pickupAddress: data.pickupAddress,
            pickupLat: data.pickupLat ?? data.pickupLocation?.lat ?? 0,
            pickupLng: data.pickupLng ?? data.pickupLocation?.lng ?? 0,

            dropoffAddress: data.dropoffAddress,
            dropoffLat: data.dropoffLat ?? data.dropoffLocation?.lat ?? 0,
            dropoffLng: data.dropoffLng ?? data.dropoffLocation?.lng ?? 0,

            distance: data.distance || 0,
            estimatedTime: data.duration || 15,
            payment: Number(data.estimatedPrice) || 0,
            
            status: data.status === 'pending' ? 'available' : data.status as DeliveryStatus,
            requestedTime: reqTime,
            priority: service === 'rides' ? 'high' : (data.scheduledDate ? 'scheduled' : 'normal'),

            // Package Specific
            packageSize: data.packageSize,
            packageDescription: data.packageDescription,

            // Ride Specific
            rideType: data.rideType,
            passengers: data.passengers,

            driverId: data.driverId,
          };
      };

      let pPending: DriverDelivery[] = [];
      let pActive: DriverDelivery[] = [];
      let rPending: DriverDelivery[] = [];
      let rActive: DriverDelivery[] = [];

      const updateState = () => {
        const activeJobs = [...pActive, ...rActive];
        const pendingJobs = [...pPending, ...rPending];
        const activeIds = new Set(activeJobs.map(j => j.id));
        const uniquePending = pendingJobs.filter(p => !activeIds.has(p.id));
        
        // Sort combined list by time
        const combined = [...activeJobs, ...uniquePending].sort(
            (a, b) => new Date(b.requestedTime).getTime() - new Date(a.requestedTime).getTime()
        );
        
        setDeliveries(combined);
        setLoading(false);
      };

      unsubPackagesPending = onSnapshot(qPackPending, (snap) => { pPending = snap.docs.map(d => formatJob(d, 'packages')); updateState(); });
      unsubPackagesActive = onSnapshot(qPackActive, (snap) => { pActive = snap.docs.map(d => formatJob(d, 'packages')); updateState(); });
      unsubRidesPending = onSnapshot(qRidePending, (snap) => { rPending = snap.docs.map(d => formatJob(d, 'rides')); updateState(); });
      unsubRidesActive = onSnapshot(qRideActive, (snap) => { rActive = snap.docs.map(d => formatJob(d, 'rides')); updateState(); });
    });

    return () => {
        unsubscribeAuth?.();
        unsubPackagesPending?.();
        unsubPackagesActive?.();
        unsubRidesPending?.();
        unsubRidesActive?.();
    };
  }, []);

  // --- ACTIONS ---
  const acceptDelivery = async (id: string, serviceType: 'packages' | 'rides' = 'packages') => {
    const user = auth.currentUser;
    if (!user) return;
    try {
      await runTransaction(db, async (transaction) => {
        const coll = serviceType === 'rides' ? 'rideRequests' : 'packageRequests';
        const deliveryRef = doc(db, coll, id);
        const driverRef = doc(db, 'drivers', user.uid);
        const deliveryDoc = await transaction.get(deliveryRef);
        
        if (!deliveryDoc.exists()) throw "Job no longer exists";
        if (deliveryDoc.data().status !== "pending") throw "Job already taken";

        transaction.update(deliveryRef, {
          status: "accepted",
          driverId: user.uid,
          driverName: user.displayName || 'Driver',
          acceptedAt: serverTimestamp()
        });
        transaction.update(driverRef, { status: 'busy' });
      });

      if (snoozedJobs[id]) {
          const newSnoozes = { ...snoozedJobs };
          delete newSnoozes[id];
          setSnoozedJobs(newSnoozes);
          localStorage.setItem('portal_snoozed_jobs', JSON.stringify(newSnoozes));
      }
    } catch (error) { toast.error("Could not accept job"); }
  };

  const rejectDelivery = (id: string) => {
    const newDeclines = [...declinedJobIds, id];
    setDeclinedJobIds(newDeclines);
    localStorage.setItem('portal_declined_jobs', JSON.stringify(newDeclines));
  };

  const snoozeDelivery = (id: string) => {
    const unlockTime = Date.now() + SNOOZE_DURATION;
    const newSnoozes = { ...snoozedJobs, [id]: unlockTime };
    setSnoozedJobs(newSnoozes);
    localStorage.setItem('portal_snoozed_jobs', JSON.stringify(newSnoozes));
  };

  const markPickedUp = async (id: string, serviceType: 'packages' | 'rides') => {
    const coll = serviceType === 'rides' ? 'rideRequests' : 'packageRequests';
    const status = serviceType === 'rides' ? 'in-transit' : 'picked-up';
    try {
      await updateDoc(doc(db, coll, id), { status, pickedUpAt: serverTimestamp() });
    } catch (e) { toast.error("Update failed"); }
  };

  const markDelivered = async (id: string, payment: number, serviceType: 'packages' | 'rides') => {
    const user = auth.currentUser;
    if(!user) return;
    const coll = serviceType === 'rides' ? 'rideRequests' : 'packageRequests';
    try {
      await runTransaction(db, async (transaction) => {
        transaction.update(doc(db, coll, id), { status: 'delivered', deliveredAt: serverTimestamp() });
        transaction.update(doc(db, 'drivers', user.uid), { status: 'online', 'stats.totalEarnings': increment(payment) });
      });
    } catch (e) { toast.error("Update failed"); }
  };

  // --- FILTERING ---
  const getAvailableDeliveries = useCallback(() => {
    const now = Date.now();
    return deliveries
      .map(d => ({ ...d, isResurfaced: snoozedJobs[d.id] ? now > snoozedJobs[d.id] : false }))
      .filter(d => d.status === 'available' && !declinedJobIds.includes(d.id) && (!snoozedJobs[d.id] || now > snoozedJobs[d.id]));
  }, [deliveries, declinedJobIds, snoozedJobs, tick]);

  const getAcceptedDeliveries = useCallback(() => {
    return deliveries.filter((d) => ['accepted', 'picked-up', 'in-transit', 'arrived'].includes(d.status));
  }, [deliveries]);

  // --- HELPERS ---
  const getPriorityColor = (priority: string) => {
    const colors: Record<string, string> = { 
      urgent: 'bg-red-100 text-red-800', 
      high: 'bg-orange-100 text-orange-800',
      normal: 'bg-blue-100 text-blue-800', 
      scheduled: 'bg-purple-100 text-purple-800' 
    };
    return colors[priority] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityLabel = (priority: string) => {
    return priority.charAt(0).toUpperCase() + priority.slice(1);
  };

  const getPackageSizeIcon = (size: string) => {
    const icons: Record<string, string> = { 
      small: '📦', 
      medium: '📦📦', 
      large: '📦📦📦' 
    };
    return icons[size] || '📦';
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = { 
      available: 'bg-blue-500', 
      accepted: 'bg-yellow-500', 
      'picked-up': 'bg-purple-500', 
      'in-transit': 'bg-purple-500', 
      delivered: 'bg-green-500', 
      cancelled: 'bg-red-500' 
    };
    return colors[status] || 'bg-gray-500';
  };

  const getStatusLabel = (status: string) => status;

  return {
    deliveries, 
    loading, 
    getAvailableDeliveries, 
    getAcceptedDeliveries,
    acceptDelivery, 
    rejectDelivery, 
    snoozeDelivery, 
    markPickedUp, 
    markDelivered,
    getPriorityColor,
    getPriorityLabel,
    getPackageSizeIcon,
    getStatusColor, 
    getStatusLabel,
  };
}