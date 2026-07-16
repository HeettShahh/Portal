import { useState, useEffect, useCallback } from 'react';
import { 
  doc, 
  onSnapshot, 
  setDoc, 
  updateDoc, 
  deleteDoc,
  serverTimestamp, 
  Timestamp, 
  arrayUnion, 
  arrayRemove,
  collection,
  query,
  where,
  getDocs
} from 'firebase/firestore';
import { onAuthStateChanged, User, deleteUser } from 'firebase/auth';
import { auth, db } from '../../../firebaseConfig';

export type PaymentMethod = {
  id: string;
  type: 'card' | 'paypal';
  name: string;
  last4?: string;
  expiry?: string;
};

export type UserProfile = {
  // Personal Information
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;

  // Profile Picture
  profilePicture: string;

  // Address Information
  address: string; // Unified address field
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;

  // Emergency Contact
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactRelation: string;

  // Security & Settings
  twoFactorEnabled: boolean;
  paymentMethods: PaymentMethod[];

  // Account Stats (Real-time reflected)
  accountCreated: any; 
  accountId: string;
  totalDeliveries: number;
  totalSpent: number;
  streakDays: number;

  // Gamification Stats (Calculated dynamically)
  xp: number;
  level: number;
  badges: string[];
};

const defaultProfile: UserProfile = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  dateOfBirth: '',
  profilePicture: '', 
  address: '',
  street: '',
  city: '',
  state: '',
  zipCode: '',
  country: 'United States',
  emergencyContactName: '',
  emergencyContactPhone: '',
  emergencyContactRelation: '',
  twoFactorEnabled: false,
  paymentMethods: [],
  accountCreated: null,
  accountId: '',
  totalDeliveries: 0,
  totalSpent: 0,
  streakDays: 0,
  xp: 0,
  level: 1,
  badges: [],
};

export function useProfile() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile>(defaultProfile);
  const [loading, setLoading] = useState(true);

  // 1. Detect Auth User
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setProfile(defaultProfile);
        setLoading(false);
      }
    });
    return () => unsub();
  }, []);

  // 2. Sync Firestore Data & Calculate Live Stats
  useEffect(() => {
    if (!user) return;

    const userRef = doc(db, 'users', user.uid);

    const unsubscribe = onSnapshot(userRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();

        // --- LIVE CALCULATION LOGIC ---
        // Ensure these are numbers to prevent NaN errors
        const spent = Number(data.totalSpent) || 0;
        const deliveries = Number(data.totalDeliveries) || 0;
        const streak = Number(data.streakDays) || 0;

        // Calculate XP: 10 XP per $1, 50 XP per delivery, 20 XP per streak day
        const calculatedXp = Math.floor((spent * 10) + (deliveries * 50) + (streak * 20));

        // Calculate Level: 1 Level every 1000 XP
        const calculatedLevel = Math.floor(calculatedXp / 1000) + 1;

        // Calculate Badges dynamically
        const existingBadges = Array.isArray(data.badges) ? data.badges : [];
        const earnedBadges = new Set(existingBadges); 

        if (!earnedBadges.has('Member')) earnedBadges.add('Member');
        if (deliveries >= 1) earnedBadges.add('First Delivery');
        if (deliveries >= 10) earnedBadges.add('Regular');
        if (spent >= 100) earnedBadges.add('Supporter');
        if (spent >= 1000) earnedBadges.add('VIP');
        if (streak >= 7) earnedBadges.add('Week Warrior');

        setProfile({
          ...defaultProfile, 
          ...data,
          // Unify Name fields if they exist differently in DB
          firstName: data.firstName || data.name?.split(' ')[0] || '',
          lastName: data.lastName || data.name?.split(' ')[1] || '',
          
          totalDeliveries: deliveries,
          totalSpent: spent,
          streakDays: streak,
          xp: calculatedXp,
          level: calculatedLevel,
          badges: Array.from(earnedBadges)
        } as UserProfile);

      } else {
        // Init Profile if missing
        const newProfile = {
          ...defaultProfile,
          firstName: user.displayName?.split(' ')[0] || 'User',
          lastName: user.displayName?.split(' ')[1] || '',
          email: user.email || '',
          accountId: `USR-${user.uid.slice(0, 8).toUpperCase()}`,
          accountCreated: serverTimestamp(),
          profilePicture: user.photoURL || defaultProfile.profilePicture
        };
        setDoc(userRef, newProfile, { merge: true });
      }
      setLoading(false);
    }, (err) => {
      console.error("Profile sync error:", err);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  // --- ACTIONS ---

  const updatePersonalInfo = async (info: Partial<UserProfile>) => {
    if (!user) return;
    // Construct full name for backward compatibility if needed
    const updates: any = { ...info };
    if (info.firstName || info.lastName) {
       const currentFirst = info.firstName || profile.firstName;
       const currentLast = info.lastName || profile.lastName;
       updates.name = `${currentFirst} ${currentLast}`.trim();
    }

    try {
      await updateDoc(doc(db, 'users', user.uid), updates);
    } catch (e) {
      console.error("Error updating info", e);
      throw e;
    }
  };

  const updateAddress = async (addressData: Partial<UserProfile>) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), addressData);
    } catch (e) {
      console.error("Error updating address", e);
      throw e;
    }
  };

  // ✅ FIX: Explicitly handle emergency contact fields to ensure they save
  const updateEmergencyContact = async (contact: { 
    emergencyContactName: string; 
    emergencyContactPhone: string; 
    emergencyContactRelation: string; 
  }) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        emergencyContactName: contact.emergencyContactName,
        emergencyContactPhone: contact.emergencyContactPhone,
        emergencyContactRelation: contact.emergencyContactRelation
      });
    } catch (e) {
      console.error("Error updating contact", e);
      throw e;
    }
  };

  const updateProfilePicture = async (url: string) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), { profilePicture: url });
    } catch (e) {
      console.error("Error updating picture", e);
    }
  };

  // --- Payment Methods Actions ---
  const addPaymentMethod = async (method: PaymentMethod) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        paymentMethods: arrayUnion(method)
      });
    } catch (e) {
      console.error("Error adding payment", e);
      throw e;
    }
  };

  const removePaymentMethod = async (method: PaymentMethod) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        paymentMethods: arrayRemove(method)
      });
    } catch (e) {
      console.error("Error removing payment", e);
      throw e;
    }
  };

  // --- DELETE ACCOUNT LOGIC ---
  const deleteAccount = async () => {
    if (!user) throw new Error("No user authenticated");

    // 1. Delete associated orders (Best effort from client side)
    // Note: For large production apps, use a Cloud Function for this.
    try {
      const ordersQuery = query(collection(db, 'packageRequests'), where('userId', '==', user.uid));
      const ordersSnapshot = await getDocs(ordersQuery);
      const deletePromises = ordersSnapshot.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(deletePromises);
    } catch (e) {
      console.warn("Could not delete all orders:", e);
    }

    // 2. Delete User Profile Document
    try {
      await deleteDoc(doc(db, 'users', user.uid));
    } catch (e) {
      console.warn("Could not delete user profile doc:", e);
    }

    // 3. Delete Authentication Account
    // This will sign the user out automatically
    await deleteUser(user);
  };

  // --- Getters ---

  const getFullName = useCallback(() => {
    if (profile.firstName && profile.lastName) return `${profile.firstName} ${profile.lastName}`;
    return profile.firstName || profile.email || 'Guest';
  }, [profile]);

  const getMembershipBadge = useCallback(() => {
    const spent = profile.totalSpent;
    if (spent > 2000) return { color: 'bg-indigo-600', label: 'Diamond Member' };
    if (spent > 1000) return { color: 'bg-purple-600', label: 'Platinum Member' };
    if (spent > 500) return { color: 'bg-yellow-500', label: 'Gold Member' };
    if (spent > 100) return { color: 'bg-gray-400', label: 'Silver Member' };
    return { color: 'bg-orange-700', label: 'Bronze Member' };
  }, [profile.totalSpent]);

  const getAccountAge = useCallback(() => {
    if (!profile.accountCreated) return 'Just joined';
    let createdDate: Date;
    if (profile.accountCreated instanceof Timestamp) {
      createdDate = profile.accountCreated.toDate();
    } else if (typeof profile.accountCreated === 'string') {
      createdDate = new Date(profile.accountCreated);
    } else {
      createdDate = new Date(); // Fallback
    }
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - createdDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    
    if (diffDays <= 1) return '1 day';
    if (diffDays < 30) return `${diffDays} days`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months`;
    const years = Math.floor(diffDays / 365);
    const remainingMonths = Math.floor((diffDays % 365) / 30);
    return remainingMonths > 0 ? `${years}y ${remainingMonths}m` : `${years} years`;
  }, [profile.accountCreated]);

  return {
    profile,
    loading,
    updatePersonalInfo,
    updateAddress,
    updateEmergencyContact,
    updateProfilePicture,
    addPaymentMethod,
    removePaymentMethod,
    deleteAccount,
    getFullName,
    getMembershipBadge,
    getAccountAge,
  };
}