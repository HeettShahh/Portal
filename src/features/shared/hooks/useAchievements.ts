import { useState, useEffect } from 'react';
import { doc, onSnapshot, updateDoc, increment, setDoc } from 'firebase/firestore';
import { auth, db } from '../../../firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';

export type BadgeType = 
  | 'first-delivery' | 'logistics-pro' | 'speed-demon' | 'frequent-sender'
  | 'big-spender' | 'early-bird' | 'night-owl' | 'weekend-warrior'
  | 'loyalty-legend' | 'social-butterfly' | 'eco-warrior' | 'premium-user';

export type Badge = {
  id: BadgeType;
  name: string;
  description: string;
  icon: string;
  requirement: string;
  progress: number;
  maxProgress: number;
  unlocked: boolean;
  unlockedDate?: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
};

export type UserStats = {
  totalDeliveries: number;
  totalSpent: number;
  currentStreak: number;
  longestStreak: number;
  referrals: number;
  averageRating: number;
  level: number;
  experience: number;
  // Specific counters for badges
  expressDeliveries: number;
  morningDeliveries: number; // Before 9 AM
  nightDeliveries: number;   // After 9 PM
  weekendDeliveries: number;
  bikeDeliveries: number;
};

const defaultStats: UserStats = {
  totalDeliveries: 0,
  totalSpent: 0,
  currentStreak: 0,
  longestStreak: 0,
  referrals: 0,
  averageRating: 5.0,
  level: 1,
  experience: 0,
  expressDeliveries: 0,
  morningDeliveries: 0,
  nightDeliveries: 0,
  weekendDeliveries: 0,
  bikeDeliveries: 0,
};

const BADGE_DEFINITIONS: Badge[] = [
  { id: 'first-delivery', name: 'First Steps', description: 'Complete your first delivery', icon: '🎉', requirement: 'Send 1 package', progress: 0, maxProgress: 1, unlocked: false, rarity: 'common' },
  { id: 'logistics-pro', name: 'Logistics Pro', description: 'Send 10 packages total', icon: '📦', requirement: 'Send 10 packages', progress: 0, maxProgress: 10, unlocked: false, rarity: 'rare' },
  { id: 'speed-demon', name: 'Speed Demon', description: 'Complete 5 express deliveries', icon: '⚡', requirement: 'Complete 5 express deliveries', progress: 0, maxProgress: 5, unlocked: false, rarity: 'rare' },
  { id: 'frequent-sender', name: 'Frequent Sender', description: 'Maintain a 7-day streak', icon: '🔥', requirement: '7-day streak', progress: 0, maxProgress: 7, unlocked: false, rarity: 'epic' },
  { id: 'big-spender', name: 'Big Spender', description: 'Spend over $500', icon: '💎', requirement: 'Spend $500', progress: 0, maxProgress: 500, unlocked: false, rarity: 'epic' },
  { id: 'early-bird', name: 'Early Bird', description: '10 deliveries before 9 AM', icon: '🌅', requirement: '10 morning deliveries', progress: 0, maxProgress: 10, unlocked: false, rarity: 'rare' },
  { id: 'night-owl', name: 'Night Owl', description: '10 deliveries after 9 PM', icon: '🦉', requirement: '10 evening deliveries', progress: 0, maxProgress: 10, unlocked: false, rarity: 'rare' },
  { id: 'weekend-warrior', name: 'Weekend Warrior', description: '15 deliveries on weekends', icon: '🎯', requirement: '15 weekend deliveries', progress: 0, maxProgress: 15, unlocked: false, rarity: 'rare' },
  { id: 'loyalty-legend', name: 'Loyalty Legend', description: 'Total spent > $2000', icon: '👑', requirement: 'Spend $2000', progress: 0, maxProgress: 2000, unlocked: false, rarity: 'legendary' },
  { id: 'social-butterfly', name: 'Social Butterfly', description: 'Refer 5 friends', icon: '🦋', requirement: 'Refer 5 friends', progress: 0, maxProgress: 5, unlocked: false, rarity: 'epic' },
  { id: 'eco-warrior', name: 'Eco Warrior', description: '20 bike deliveries', icon: '🌱', requirement: 'Use bike 20 times', progress: 0, maxProgress: 20, unlocked: false, rarity: 'rare' },
  { id: 'premium-user', name: 'Premium User', description: 'Spend over $1000 total', icon: '⭐', requirement: 'Spend $1000', progress: 0, maxProgress: 1000, unlocked: false, rarity: 'legendary' },
];

export function useAchievements() {
  const [stats, setStats] = useState<UserStats>(defaultStats);
  const [badges, setBadges] = useState<Badge[]>(BADGE_DEFINITIONS);
  const [userId, setUserId] = useState<string | null>(null);

  // 1. Sync Stats from Firestore
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setStats(defaultStats);
        setUserId(null);
        return;
      }
      
      setUserId(user.uid);
      const userRef = doc(db, 'users', user.uid);
      
      const unsubDb = onSnapshot(userRef, (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          // Merge defaults with existing data to ensure no undefined fields
          setStats({ ...defaultStats, ...data });
        } else {
          // Initialize document if it doesn't exist
          setDoc(userRef, defaultStats, { merge: true });
        }
      });
      return () => unsubDb();
    });

    return () => unsubAuth();
  }, []);

  // 2. Calculate Badge Unlocks (Local Derived State)
  useEffect(() => {
    setBadges(prevBadges => 
      prevBadges.map(badge => {
        let currentProgress = 0;

        switch (badge.id) {
          case 'first-delivery':
          case 'logistics-pro':
            currentProgress = stats.totalDeliveries;
            break;
          case 'speed-demon':
            currentProgress = stats.expressDeliveries;
            break;
          case 'frequent-sender':
            currentProgress = stats.currentStreak;
            break;
          case 'big-spender':
          case 'premium-user':
          case 'loyalty-legend':
            currentProgress = stats.totalSpent;
            break;
          case 'early-bird':
            currentProgress = stats.morningDeliveries;
            break;
          case 'night-owl':
            currentProgress = stats.nightDeliveries;
            break;
          case 'weekend-warrior':
            currentProgress = stats.weekendDeliveries;
            break;
          case 'eco-warrior':
            currentProgress = stats.bikeDeliveries;
            break;
          case 'social-butterfly':
            currentProgress = stats.referrals;
            break;
        }

        const displayProgress = Math.min(currentProgress, badge.maxProgress);
        const isUnlocked = currentProgress >= badge.maxProgress;

        return {
          ...badge,
          progress: displayProgress,
          unlocked: isUnlocked,
        };
      })
    );
  }, [stats]);

  // 3. Write Actions (Updates Firestore)
  
  // Call this when an order is completed
  const addDelivery = async (amount: number, transportMode: string, isExpress: boolean = false) => {
    if (!userId) return;

    const now = new Date();
    const hour = now.getHours();
    const day = now.getDay(); // 0 is Sunday, 6 is Saturday
    const isWeekend = day === 0 || day === 6;

    const updates: any = {
      totalDeliveries: increment(1),
      totalSpent: increment(amount),
      experience: increment(amount * 10), // 10 XP per dollar
    };

    // Conditional Increments
    if (transportMode === 'bike') updates.bikeDeliveries = increment(1);
    if (isExpress) updates.expressDeliveries = increment(1);
    if (hour < 9) updates.morningDeliveries = increment(1);
    if (hour >= 21) updates.nightDeliveries = increment(1);
    if (isWeekend) updates.weekendDeliveries = increment(1);

    // Level Calculation Logic could go here (updating a 'level' field in DB)
    // but for simplicity, we calculate level on the fly or just store raw XP.

    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, updates);
    } catch (error) {
      console.error("Error updating stats:", error);
    }
  };

  const getUnlockedBadges = () => badges.filter(b => b.unlocked);
  const getLockedBadges = () => badges.filter(b => !b.unlocked);

  const getNextBadge = () => {
    const locked = getLockedBadges();
    return locked.sort((a, b) => {
      const progressA = (a.progress / a.maxProgress) * 100;
      const progressB = (b.progress / b.maxProgress) * 100;
      return progressB - progressA;
    })[0];
  };

  // Helper to calculate level from XP
  const getLevel = () => Math.floor(stats.experience / 1000) + 1;
  const getNextLevelProgress = () => (stats.experience % 1000) / 10; // returns 0-100

  return {
    stats,
    level: getLevel(),
    levelProgress: getNextLevelProgress(),
    badges,
    addDelivery,
    getUnlockedBadges,
    getLockedBadges,
    getNextBadge,
  };
}