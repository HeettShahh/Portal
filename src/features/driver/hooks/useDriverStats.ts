/**
 * PURPOSE & SUMMARY:
 * This file is the real-time analytics engine for the driver's dashboard. It exports a 
 * custom hook (`useDriverStats`) that connects directly to Firebase to crunch the driver's 
 * live performance data and work history.
 * * WHAT IT ACTUALLY DOES:
 * - Real-Time Tracking: Listens to both `packageRequests` and `driverShifts` in Firestore 
 * to calculate earnings, completion/acceptance rates, distances, and average delivery times.
 * - Time Filtering: Parses dates to filter stats by day, week, month, year, or all-time.
 * - Live Shift Ticker: Uses a 60-second interval to continuously update the driver's 
 * "active hours" in real-time while they are currently on an active shift.
 * - Master Profile Sync (Critical): When looking at 'all' time stats, this hook acts as the 
 * source of truth. It takes the total calculated lifetime numbers and pushes them back up to 
 * the public `drivers/{uid}` document so customers can see the driver's real rating and total deliveries.
 * * LINKS & DEPENDENCIES:
 * - Database: Firebase Firestore (`packageRequests`, `driverShifts`, and `drivers` collections).
 * - Configuration: Pulls `auth` and `db` from `../../../firebaseConfig`.
 */

import {
  collection,
  doc,
  onSnapshot,
  query,
  Timestamp,
  updateDoc,
  where
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { auth, db } from '../../../firebaseConfig';

export type TimePeriod = 'day' | 'week' | 'month' | 'year' | 'all';

export interface DriverStats {
  deliveries: number;
  earnings: number;
  rating: number;
  ratingCount: number;
  acceptance: number;
  completion: number;
  onTimeRate: number;
  avgDeliveryTime: number;
  totalDistance: number;
  activeHours: number;
}

export function useDriverStats(period: TimePeriod) {
  const [stats, setStats] = useState<DriverStats>({
    deliveries: 0,
    earnings: 0,
    rating: 0,
    ratingCount: 0,
    acceptance: 0,
    completion: 0,
    onTimeRate: 0,
    avgDeliveryTime: 0,
    totalDistance: 0,
    activeHours: 0,
  });
  const [loading, setLoading] = useState(true);
  
  // Ticker to update active hours every minute
  const [ticker, setTicker] = useState(0);
  const user = auth.currentUser;

  // Helper: Get Start Date
  const getStartDate = () => {
    const now = new Date();
    const start = new Date();
    
    if (period === 'day') {
      start.setHours(0,0,0,0);
      return start;
    }
    if (period === 'week') {
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1); 
      start.setDate(diff);
      start.setHours(0,0,0,0);
      return start;
    }
    if (period === 'month') return new Date(now.getFullYear(), now.getMonth(), 1);
    if (period === 'year') return new Date(now.getFullYear(), 0, 1);
    
    return new Date(0); // All time
  };

  useEffect(() => {
    const timer = setInterval(() => setTicker(t => t + 1), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const startDate = getStartDate();

    // 1. Listen to Package Requests
    const qDeliveries = query(
      collection(db, 'packageRequests'),
      where('driverId', '==', user.uid)
    );

    // 2. Listen to Driver Shifts
    const qShifts = query(
      collection(db, 'driverShifts'),
      where('driverId', '==', user.uid)
    );

    let deliveryData = { 
      count: 0, 
      earnings: 0, 
      ratingSum: 0, 
      ratingCount: 0, 
      dist: 0, 
      timeSum: 0, 
      timeCount: 0, 
      completed: 0, 
      totalOffers: 0,
      onTime: 0
    };

    let shiftHours = 0;

    // --- HANDLE DELIVERIES ---
    const unsubDeliveries = onSnapshot(qDeliveries, (snapshot) => {
      const jobs = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })) as any[];

      // Filter by Date (using createdAt)
      const periodJobs = jobs.filter(job => {
        const jobDate = job.createdAt instanceof Timestamp ? job.createdAt.toDate() : new Date(job.createdAt || 0);
        return jobDate >= startDate;
      });

      // Reset
      deliveryData = { count: 0, earnings: 0, ratingSum: 0, ratingCount: 0, dist: 0, timeSum: 0, timeCount: 0, completed: 0, totalOffers: 0, onTime: 0 };
      
      deliveryData.totalOffers = periodJobs.length;

      periodJobs.forEach(j => {
        const status = (j.status || '').toLowerCase();
        
        // MAPPING FIX: Check for 'delivered' OR 'completed'
        const isCompleted = status === 'delivered' || status === 'completed';

        if (isCompleted) {
          deliveryData.count++;
          deliveryData.completed++;

          const price = Number(j.estimatedPrice) || Number(j.price) || 0;
          const tip = Number(j.tip) || 0;
          deliveryData.earnings += (price + tip);

          deliveryData.dist += (Number(j.distance) || 0);

          if (j.rating && Number(j.rating) > 0) {
            deliveryData.ratingSum += Number(j.rating);
            deliveryData.ratingCount++;
          }

          const pickupTimestamp = j.pickedUpAt || j.pickupTime;
          const deliveryTimestamp = j.deliveredAt || j.actualDeliveryTime;

          if (pickupTimestamp && deliveryTimestamp) {
            const start = pickupTimestamp instanceof Timestamp ? pickupTimestamp.toDate() : new Date(pickupTimestamp);
            const end = deliveryTimestamp instanceof Timestamp ? deliveryTimestamp.toDate() : new Date(deliveryTimestamp);
            
            const diffMins = (end.getTime() - start.getTime()) / 60000;
            
            if (diffMins > 0) {
              deliveryData.timeSum += diffMins;
              deliveryData.timeCount++;
            }

            if (j.expectedDeliveryTime) {
              const expected = j.expectedDeliveryTime instanceof Timestamp ? j.expectedDeliveryTime.toDate() : new Date(j.expectedDeliveryTime);
              if (end <= expected) deliveryData.onTime++;
            } else {
              deliveryData.onTime++; 
            }
          }
        }
      });
      
      updateState();
    });

    // --- HANDLE SHIFTS ---
    const unsubShifts = onSnapshot(qShifts, (snapshot) => {
      const shifts = snapshot.docs.map(doc => doc.data()) as any[];

      const periodShifts = shifts.filter(s => {
        const shiftDate = s.actualStart instanceof Timestamp ? s.actualStart.toDate() : new Date(s.date || 0);
        return shiftDate >= startDate;
      });

      let totalMs = 0;
      const now = new Date();

      periodShifts.forEach(s => {
        if (!s.actualStart) return;
        const start = s.actualStart instanceof Timestamp ? s.actualStart.toDate() : new Date(s.actualStart);
        
        let end;
        if (s.actualEnd) {
          end = s.actualEnd instanceof Timestamp ? s.actualEnd.toDate() : new Date(s.actualEnd);
        } else if (s.status === 'active' || s.status === 'in-progress') {
          end = now; 
        } else {
          return; 
        }

        const diff = end.getTime() - start.getTime();
        if (diff > 0) totalMs += diff;
      });

      shiftHours = Number((totalMs / (1000 * 60 * 60)).toFixed(2));
      updateState();
    });

    const updateState = () => {
      // Rates
      const acceptanceRate = deliveryData.totalOffers > 0 
        ? Math.round((deliveryData.count / deliveryData.totalOffers) * 100)
        : 100;
        
      const completionRate = deliveryData.totalOffers > 0
        ? Math.round((deliveryData.count / deliveryData.totalOffers) * 100)
        : 100;

      const calculatedRating = deliveryData.ratingCount > 0 ? (deliveryData.ratingSum / deliveryData.ratingCount) : 0;

      setStats({
        deliveries: deliveryData.count,
        earnings: Number(deliveryData.earnings.toFixed(2)),
        rating: calculatedRating,
        ratingCount: deliveryData.ratingCount,
        acceptance: acceptanceRate,
        completion: completionRate,
        onTimeRate: deliveryData.count > 0 ? Math.round((deliveryData.onTime / deliveryData.count) * 100) : 0,
        avgDeliveryTime: deliveryData.timeCount > 0 ? Math.round(deliveryData.timeSum / deliveryData.timeCount) : 0,
        totalDistance: Number(deliveryData.dist.toFixed(1)),
        activeHours: shiftHours 
      });
      setLoading(false);

      // --- CRITICAL SYNC: Update Public Profile ---
      // If we are looking at 'all' time stats, this is the master record.
      // We push this to the drivers/{uid} document so the USER app can see it.
      if (period === 'all' && user) {
        syncToProfile(user.uid, {
          totalDeliveries: deliveryData.count,
          totalEarnings: deliveryData.earnings,
          ratingSum: deliveryData.ratingSum,
          ratingCount: deliveryData.ratingCount
        });
      }
    };

    return () => {
      unsubDeliveries();
      unsubShifts();
    };
  }, [user, period, ticker]);

  // --- SYNC FUNCTION ---
  const syncToProfile = async (uid: string, data: any) => {
    try {
      const driverRef = doc(db, 'drivers', uid);
      // We use updateDoc to selectively update just the lifetimeStats
      await updateDoc(driverRef, {
        lifetimeStats: data
      });
      // Silent success - no toast needed
    } catch (err) {
      console.error("Failed to sync stats to profile:", err);
    }
  };

  return { stats, loading };
}