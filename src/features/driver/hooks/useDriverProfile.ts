import { useState, useEffect, useRef, useMemo } from 'react';
import { 
  doc, 
  onSnapshot, 
  setDoc, 
  updateDoc, 
  serverTimestamp,
  Timestamp, 
  query,
  collection,
  where
} from 'firebase/firestore';
import { db, auth } from '../../../firebaseConfig';
import { onAuthStateChanged, User } from 'firebase/auth';
import { toast } from 'sonner';

/**
 * TYPE DEFINITIONS
 */
export type DriverStatus = 'online' | 'offline' | 'busy' | 'on-break';

export type DriverLifetimeStats = {
  totalEarnings: number;
  totalDeliveries: number;
  ratingSum: number;
  ratingCount: number;
};

export type DriverDailyStats = {
  todayEarnings: number;
  todayDeliveries: number;
};

export type DriverProfile = {
  id: string;
  personalInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    bio?: string;
    address?: string;
    city?: string;
  };
  vehicleInfo: {
    vehicleType: string;
    vehicleMake: string;
    vehicleModel: string;
    vehicleYear: string;
    vehicleColor: string;
    licensePlate: string;
  };
  insuranceInfo: {
    provider: string;
    policyNumber: string;
    expiryDate: string;
    status: 'active' | 'expired' | 'pending';
  };
  documents: {
    registrationUrl: string | null;
    insuranceUrl: string | null;
  };
  status: DriverStatus;
  joinedDate: Timestamp | null;
  lifetimeStats: DriverLifetimeStats;
  location?: { lat: number; lng: number };
  heading?: number;
};

const defaultLifetimeStats: DriverLifetimeStats = {
  totalEarnings: 0,
  totalDeliveries: 0,
  ratingSum: 5,
  ratingCount: 1,
};

// --- HELPER: Haversine Formula (Meters) ---
function getDistanceFromLatLonInMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371e3; 
  const dLat = (lat2 - lat1) * (Math.PI/180);
  const dLon = (lon2 - lon1) * (Math.PI/180);
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * (Math.PI/180)) * Math.cos(lat2 * (Math.PI/180)) * Math.sin(dLon/2) * Math.sin(dLon/2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  return R * c;
}

export function useDriverProfile() {
  const [profile, setProfile] = useState<DriverProfile | null>(null);
  const [dailyStats, setDailyStats] = useState<DriverDailyStats>({ todayEarnings: 0, todayDeliveries: 0 });
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const lastUpdateRef = useRef<{ lat: number; lng: number } | null>(null);

  // 1. Auth Listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (!user) {
        setProfile(null);
        setLoading(false);
      }
    });
    return () => unsub();
  }, []);

  // 2. MAIN PROFILE LISTENER (Real-time DB)
  useEffect(() => {
    if (!currentUser) return;

    const driverRef = doc(db, 'drivers', currentUser.uid);

    const unsubProfile = onSnapshot(driverRef, async (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as DriverProfile;
        
        if (!data.lifetimeStats) {
            await updateDoc(driverRef, { lifetimeStats: defaultLifetimeStats });
        }
        
        setProfile(data);
        if (data.location && !lastUpdateRef.current) {
          lastUpdateRef.current = data.location;
        }
      } else {
        try {
          const newProfile = {
            id: currentUser.uid,
            personalInfo: {
                firstName: currentUser.displayName?.split(' ')[0] || 'New',
                lastName: currentUser.displayName?.split(' ')[1] || 'Driver',
                email: currentUser.email || '',
                phone: currentUser.phoneNumber || '',
            },
            vehicleInfo: {
                vehicleType: 'Car',
                vehicleMake: '',
                vehicleModel: '',
                vehicleYear: '',
                vehicleColor: '',
                licensePlate: ''
            },
            insuranceInfo: {
                provider: '',
                policyNumber: '',
                expiryDate: '',
                status: 'pending'
            },
            documents: {
                registrationUrl: null,
                insuranceUrl: null
            },
            status: 'offline',
            joinedDate: serverTimestamp(),
            lifetimeStats: defaultLifetimeStats,
          };
          await setDoc(driverRef, newProfile);
        } catch (error) {
          console.error("Error creating profile:", error);
        }
      }
      setLoading(false);
    });

    return () => unsubProfile();
  }, [currentUser]);

  // 3. DAILY STATS LISTENER
  useEffect(() => {
    if (!currentUser) return;

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const q = query(
      collection(db, 'packageRequests'),
      where('driverId', '==', currentUser.uid),
      where('status', '==', 'delivered'),
      where('updatedAt', '>=', startOfDay) 
    );

    const unsubDaily = onSnapshot(q, (snapshot) => {
      let earnings = 0;
      let count = 0;

      snapshot.docs.forEach(doc => {
        const data = doc.data();
        const price = Number(data.price) || Number(data.estimatedPrice) || 0;
        const tip = Number(data.tip) || Number(data.tips) || 0;
        
        earnings += (price + tip);
        count++;
      });

      setDailyStats({
        todayEarnings: earnings,
        todayDeliveries: count
      });
    });

    return () => unsubDaily();
  }, [currentUser]);

  // 4. GPS TRACKING
  useEffect(() => {
    if (!currentUser || !profile || profile.status !== 'online') return;
    
    const watchId = navigator.geolocation.watchPosition(
      async (position) => {
        const { latitude, longitude, heading } = position.coords;

        if (lastUpdateRef.current) {
          const dist = getDistanceFromLatLonInMeters(
            lastUpdateRef.current.lat,
            lastUpdateRef.current.lng,
            latitude,
            longitude
          );
          if (dist < 20) return; 
        }

        lastUpdateRef.current = { lat: latitude, lng: longitude };

        try {
          await updateDoc(doc(db, 'drivers', currentUser.uid), {
            location: { lat: latitude, lng: longitude },
            heading: heading || 0, 
            lastLocationUpdate: serverTimestamp()
          });
        } catch (e) {
            console.error("GPS Write Error", e);
        }
      },
      (err) => console.error(err),
      { enableHighAccuracy: true, maximumAge: 0 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [currentUser, profile?.status]); 

  const toggleOnline = async () => {
    if (!currentUser || !profile) return;
    const newStatus = profile.status === 'online' ? 'offline' : 'online';
    await updateDoc(doc(db, 'drivers', currentUser.uid), { status: newStatus });
    toast.success(newStatus === 'online' ? "You are ONLINE" : "You are OFFLINE");
  };

  const combinedStats = useMemo(() => {
    const life = profile?.lifetimeStats || defaultLifetimeStats;
    const rating = life.ratingCount > 0 ? (life.ratingSum / life.ratingCount) : 5.0;

    return {
      todayEarnings: dailyStats.todayEarnings,
      todayDeliveries: dailyStats.todayDeliveries,
      totalEarnings: life.totalEarnings || 0,
      totalDeliveries: life.totalDeliveries || 0,
      avgRating: parseFloat(rating.toFixed(1)),
      totalRatings: life.ratingCount,
      acceptanceRate: 98,
      onTimeRate: 95,
      cancellationRate: 2,
      streak: 15,
      hourlyRate: 28.50,
      tierName: (life.totalDeliveries || 0) > 500 ? 'Platinum' : 'Gold'
    };
  }, [profile, dailyStats]);

  return {
    profile: profile ? {
      ...profile,
      name: profile.personalInfo ? `${profile.personalInfo.firstName} ${profile.personalInfo.lastName}` : 'Driver',
      photo: null, 
      rating: combinedStats.avgRating,
      totalDeliveries: profile.lifetimeStats?.totalDeliveries || 0,
      status: profile.status || 'offline'
    } : null,
    stats: combinedStats,
    loading,
    toggleOnline,
    getStatusColor: (status: string) => status === 'online' ? 'bg-green-500' : 'bg-gray-500',
    getStatusLabel: (status: string) => status ? status.toUpperCase() : 'OFFLINE',
    currentUser
  };
}