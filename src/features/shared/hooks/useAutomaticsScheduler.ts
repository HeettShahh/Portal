import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where
} from 'firebase/firestore';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { auth, db } from '../../../firebaseConfig';

export function useAutomaticScheduler() {

  useEffect(() => {
    if (!auth.currentUser) return;
    // Run the check every 60 seconds
    const interval = setInterval(() => {
      checkAndMoveOrders();
    }, 60 * 1000); // 60 seconds

    // Run once immediately on mount to catch up missed orders
    checkAndMoveOrders();

    return () => clearInterval(interval);
  }, []);

  const checkAndMoveOrders = async () => {
    console.log("⏰ Scheduler: Checking for due orders...");
    
    try {
      // 1. Get all deliveries that are still "scheduled"
      // Note: In a real app, we'd query by date, but querying string dates is hard.
      // We fetch active ones and filter in JS for this prototype.
      const q = query(
        collection(db, 'scheduledDeliveries'),
        where('status', '==', 'scheduled')
      );

      const snapshot = await getDocs(q);
      const now = new Date();

      snapshot.forEach(async (d) => {
        const data = d.data();
        
        // 2. Construct the Target Date Object
        // Assumes scheduledDate is "YYYY-MM-DD" and scheduledTime is "HH:MM"
        const targetDateStr = `${data.scheduledDate}T${data.scheduledTime}:00`;
        const targetDate = new Date(targetDateStr);

        // 3. Compare Time
        // If Now is PAST the Target Date, move it!
        if (now >= targetDate) {
          console.log(`🚀 Activating Scheduled Order: ${d.id}`);
          await activateOrder(d.id, data);
        }
      });

    } catch (error) {
      console.error("Scheduler Error:", error);
    }
  };

  const activateOrder = async (scheduledId: string, data: any) => {
    try {
      // 4. Create the Live Request
      // We copy the data but change status to 'pending' so drivers see it
      await addDoc(collection(db, 'packageRequests'), {
        ...data,
        status: 'pending', // This makes it visible to drivers
        isFromSchedule: true, // Flag for tracking
        originalScheduledId: scheduledId,
        createdAt: serverTimestamp(), // It becomes "Live" now
        
        // Ensure strictly required fields exist
        paymentMethodId: data.paymentMethodId || 'WALLET',
        trackingNumber: data.trackingNumber || `AUTO-${scheduledId.slice(0,4)}`.toUpperCase(),
      });

      // 5. Mark the Schedule as 'processed' or 'completed'
      // This prevents it from being added again and again
      const scheduleRef = doc(db, 'scheduledDeliveries', scheduledId);
      await updateDoc(scheduleRef, {
        status: 'completed', // Or 'processed'
        processedAt: serverTimestamp()
      });

      toast.success(`Scheduled Order for ${data.scheduledTime} is now LIVE!`);

    } catch (error) {
      console.error("Failed to activate order:", error);
    }
  };
}