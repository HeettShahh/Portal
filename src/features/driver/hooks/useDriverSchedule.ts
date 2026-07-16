import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  addDoc, 
  deleteDoc, 
  doc,
  updateDoc,
  serverTimestamp
} from 'firebase/firestore';
import { db, auth } from '../../../firebaseConfig';
import { toast } from 'sonner';

export type ScheduledShift = {
  id: string;
  driverId: string;
  date: string;     
  startTime: string; 
  endTime: string;   
  zone: string;
  status: 'upcoming' | 'active' | 'completed';
  estimatedEarnings: number;
  actualStart?: any; 
  actualEnd?: any;   
};

export function useDriverSchedule() {
  const [shifts, setShifts] = useState<ScheduledShift[]>([]);
  const [loading, setLoading] = useState(true);
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) {
      setShifts([]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'driverShifts'),
      where('driverId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ScheduledShift[];
      setShifts(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // --- HELPER: FORMAT TIME DURATION ---
  const formatWaitTime = (ms: number) => {
    const totalMinutes = Math.ceil(ms / 60000);
    const days = Math.floor(totalMinutes / (24 * 60));
    const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
    const minutes = totalMinutes % 60;

    if (days > 0) return `${days} day${days > 1 ? 's' : ''}, ${hours} hr${hours !== 1 ? 's' : ''}`;
    if (hours > 0) return `${hours} hour${hours !== 1 ? 's' : ''}, ${minutes} min${minutes !== 1 ? 's' : ''}`;
    return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
  };

  // --- ACTIONS ---

  const addShift = async (shift: Omit<ScheduledShift, 'id' | 'driverId' | 'status' | 'estimatedEarnings'>) => {
    if (!user) return;

    const now = new Date();
    const scheduledStart = new Date(`${shift.date}T${shift.startTime}`);
    
    if (scheduledStart.getTime() < (now.getTime() - 5 * 60000)) {
        toast.error("Cannot schedule shift in the past.");
        return;
    }

    try {
      await addDoc(collection(db, 'driverShifts'), {
        ...shift,
        driverId: user.uid,
        status: 'upcoming',
        estimatedEarnings: 0,
        createdAt: serverTimestamp()
      });
      toast.success("Shift scheduled successfully");
    } catch (error) {
      toast.error("Failed to schedule shift");
    }
  };

  // ✅ NEW: EDIT FUNCTION
  const editShift = async (id: string, updates: Partial<ScheduledShift>) => {
    try {
      const shiftRef = doc(db, 'driverShifts', id);
      
      // If dates are being updated, we should re-validate them
      if (updates.date && updates.startTime) {
         const now = new Date();
         const newStart = new Date(`${updates.date}T${updates.startTime}`);
         if (newStart.getTime() < (now.getTime() - 5 * 60000)) {
            toast.error("Cannot move shift to the past.");
            return;
         }
      }

      await updateDoc(shiftRef, updates);
      toast.success("Shift updated successfully");
    } catch (error) {
      console.error(error);
      toast.error("Failed to update shift");
    }
  };

  const startShift = async (id: string) => {
    const shift = shifts.find(s => s.id === id);
    if (!shift) return;

    const now = new Date();
    const scheduledStart = new Date(`${shift.date}T${shift.startTime}`);
    const allowedStart = new Date(scheduledStart.getTime() - 15 * 60000);

    if (now < allowedStart) {
      const waitMs = allowedStart.getTime() - now.getTime();
      toast.error(`Too Early!`, {
        description: `You can start this shift in ${formatWaitTime(waitMs)}.`
      });
      return;
    }

    try {
      await updateDoc(doc(db, 'driverShifts', id), { 
        status: 'active',
        actualStart: serverTimestamp()
      });
      toast.success("Shift started! Timer running.");
    } catch (error) {
      toast.error("Error starting shift");
    }
  };

  const endShift = async (id: string) => {
    try {
      await updateDoc(doc(db, 'driverShifts', id), { 
        status: 'completed',
        actualEnd: serverTimestamp()
      });
      toast.success("Shift ended.");
    } catch (error) {
      toast.error("Error ending shift");
    }
  };

  const deleteShift = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'driverShifts', id));
      toast.success("Shift cancelled");
    } catch (error) {
      toast.error("Failed to cancel shift");
    }
  };

  return { shifts, loading, addShift, editShift, deleteShift, startShift, endShift };
}