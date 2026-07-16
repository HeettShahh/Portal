import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  doc, 
  updateDoc, 
  setDoc,
  getDoc,
  serverTimestamp 
} from 'firebase/firestore';
import { auth, db } from '../../../firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';

export type ReferralStatus = 'pending' | 'joined' | 'completed' | 'rewarded';

export type Referral = {
  id: string;
  name: string;
  email: string; // Often masked for privacy like m***@gmail.com
  dateReferred: string;
  status: ReferralStatus;
  dateJoined?: string;
  dateCompleted?: string;
  orderCount?: number;
  rewardAmount: number;
  rewarded: boolean;
};

export type ReferralTier = {
  name: string;
  minReferrals: number;
  bonus: number;
  perks: string[];
};

export type ReferralStats = {
  totalReferrals: number;
  pendingReferrals: number;
  completedReferrals: number;
  totalEarned: number;
  currentTier: number;
};

// Fixed Tiers Definition
export const referralTiers: ReferralTier[] = [
  { name: 'Starter', minReferrals: 0, bonus: 0, perks: ['$10 per referral', 'Basic rewards'] },
  { name: 'Bronze', minReferrals: 5, bonus: 25, perks: ['$10 per referral', '$25 bonus', '5% extra cashback'] },
  { name: 'Silver', minReferrals: 10, bonus: 50, perks: ['$15 per referral', '$50 bonus', '10% extra cashback'] },
  { name: 'Gold', minReferrals: 25, bonus: 100, perks: ['$20 per referral', '$100 bonus', '15% extra cashback', 'Priority support'] },
  { name: 'Platinum', minReferrals: 50, bonus: 250, perks: ['$25 per referral', '$250 bonus', '20% extra cashback', 'VIP support', 'Exclusive perks'] },
];

export function useReferrals() {
  const [referralCode, setReferralCode] = useState<string>('REGENERATE');
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [userId, setUserId] = useState<string | null>(null);

  // 1. Auth Listener & Referral Code Setup
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setUserId(null);
        setReferralCode('');
        setReferrals([]);
        return;
      }
      setUserId(user.uid);

      // Check/Create Referral Code in User Doc
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        const data = userSnap.data();
        if (data.referralCode) {
          setReferralCode(data.referralCode);
        } else {
          // Generate new if missing
          const newCode = 'QS' + Math.random().toString(36).substring(2, 8).toUpperCase();
          await updateDoc(userRef, { referralCode: newCode });
          setReferralCode(newCode);
        }
      } else {
        // Create user doc if completely missing
        const newCode = 'QS' + Math.random().toString(36).substring(2, 8).toUpperCase();
        await setDoc(userRef, { 
          email: user.email, 
          referralCode: newCode,
          createdAt: serverTimestamp() 
        }, { merge: true });
        setReferralCode(newCode);
      }
    });

    return () => unsubAuth();
  }, []);

  // 2. Real-time Listener for Referrals
  useEffect(() => {
    if (!userId) return;

    // Assuming we store referrals in a top-level 'referrals' collection
    // where 'referrerId' == currentUserId
    const q = query(collection(db, 'referrals'), where('referrerId', '==', userId));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedReferrals: Referral[] = snapshot.docs.map(doc => {
        const data = doc.data();
        
        // Handle Firestore timestamps safely
        const getDate = (ts: any) => ts?.toDate?.()?.toISOString() || new Date().toISOString();

        return {
          id: doc.id,
          name: data.name || 'Unknown User', // Updated field name based on typical usage
          email: data.email || 'Hidden',
          dateReferred: getDate(data.createdAt),
          status: data.status || 'pending',
          dateJoined: data.joinedAt ? getDate(data.joinedAt) : undefined,
          dateCompleted: data.completedAt ? getDate(data.completedAt) : undefined,
          orderCount: data.orderCount || 0,
          rewardAmount: data.rewardAmount || 10.00,
          rewarded: data.rewarded || false, // Use specific boolean flag
        };
      });
      setReferrals(fetchedReferrals);
    });

    return () => unsubscribe();
  }, [userId]);

  // --- Actions ---

  const regenerateCode = async () => {
    if (!userId) return;
    const newCode = 'QS' + Math.random().toString(36).substring(2, 8).toUpperCase();
    setReferralCode(newCode); // Optimistic update
    try {
      await updateDoc(doc(db, 'users', userId), { referralCode: newCode });
    } catch (err) {
      console.error("Failed to regenerate code", err);
    }
    return newCode;
  };

  // Helper getters
  const getReferralsByStatus = (status: ReferralStatus | 'all') => {
    if (status === 'all') return referrals;
    return referrals.filter((ref) => ref.status === status);
  };

  const getStats = (): ReferralStats => {
    const totalReferrals = referrals.length;
    const pendingReferrals = referrals.filter((r) => r.status === 'pending').length;
    
    // 'completed' or 'rewarded' count towards tiers
    const completedReferrals = referrals.filter(
      (r) => r.status === 'completed' || r.status === 'rewarded'
    ).length;
    
    const totalEarned = referrals
      .filter((r) => r.rewarded)
      .reduce((sum, r) => sum + r.rewardAmount, 0);

    // Calculate current tier based on completed referrals
    let currentTier = 0;
    for (let i = referralTiers.length - 1; i >= 0; i--) {
      if (completedReferrals >= referralTiers[i].minReferrals) {
        currentTier = i;
        break;
      }
    }

    return {
      totalReferrals,
      pendingReferrals,
      completedReferrals,
      totalEarned,
      currentTier,
    };
  };

  const getCurrentTier = () => {
    const stats = getStats();
    return referralTiers[stats.currentTier];
  };

  const getNextTier = () => {
    const stats = getStats();
    if (stats.currentTier < referralTiers.length - 1) {
      return referralTiers[stats.currentTier + 1];
    }
    return null;
  };

  const getReferralsUntilNextTier = () => {
    const stats = getStats();
    const nextTier = getNextTier();
    if (nextTier) {
      return Math.max(0, nextTier.minReferrals - stats.completedReferrals);
    }
    return 0;
  };

  const getStatusLabel = (status: ReferralStatus) => {
    const labels: Record<ReferralStatus, string> = {
      pending: 'Pending', joined: 'Joined', completed: 'Completed', rewarded: 'Rewarded',
    };
    return labels[status];
  };

  const getStatusColor = (status: ReferralStatus) => {
    const colors: Record<ReferralStatus, string> = {
      pending: 'bg-yellow-500', joined: 'bg-blue-500', completed: 'bg-green-500', rewarded: 'bg-purple-500',
    };
    return colors[status];
  };

  const getReferralLink = () => {
    return `https://portal.app/signup?ref=${referralCode}`;
  };

  return {
    referralCode,
    referrals,
    getReferralsByStatus,
    getStats,
    getCurrentTier,
    getNextTier,
    getReferralsUntilNextTier,
    getStatusLabel,
    getStatusColor,
    getReferralLink,
    regenerateCode,
  };
}