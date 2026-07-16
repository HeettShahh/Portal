import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { auth, db } from '../../../firebaseConfig';

// --- Updated Type Definition ---
export type SavedAddress = {
  id: string;
  label: 'home' | 'work' | 'other' | string;
  customLabel?: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  // Legit fields for Map integration
  lat: number; 
  lng: number;
  // Metadata for UX
  isFavorite: boolean;
  isDefault: boolean;
  useCount: number;
  lastUsed?: any;
  notes?: string;
  contactName?: string;
  contactPhone?: string;
};

export function useSavedAddresses() {
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const user = auth.currentUser;

  // 1. REAL-TIME CLOUD SYNC
  // This listener connects to Firestore and updates your UI automatically
  useEffect(() => {
    if (!user) {
      setAddresses([]);
      setIsLoading(false);
      return;
    }

    // Reference to the user's specific address sub-collection
    const addrQuery = query(
      collection(db, 'users', user.uid, 'addresses'),
    );

    const unsubscribe = onSnapshot(addrQuery, 
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as SavedAddress[];
        console.log("Fetched Addresses:", data);
        setAddresses(data);
        setIsLoading(false);
      },
      (error) => {
      // Only show error if it's not a standard "missing collection" error on first load
        if (error.code !== 'permission-denied') {
          console.error("Firestore Error:", error);
          toast.error("Cloud sync: Check connection");
        } else {
          console.warn("Permission denied: Check your Firestore rules or data path.");
        }
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  // 2. ADD ADDRESS (Saves what you type to the Cloud)
  const addAddress = async (address: Omit<SavedAddress, 'id' | 'useCount'>) => {
    if (!user) {
      toast.error("You must be logged in to save addresses");
      return;
    }
    try {
      await addDoc(collection(db, 'users', user.uid, 'addresses'), {
        ...address,
        useCount: 0,
        createdAt: serverTimestamp(),
      });
      toast.success("Address saved to your portal");
    } catch (err) {
      console.error(err);
      toast.error("Error saving address");
    }
  };

  // 3. UPDATE ADDRESS
  const updateAddress = async (id: string, updates: Partial<SavedAddress>) => {
    if (!user) return;
    try {
      const addrRef = doc(db, 'users', user.uid, 'addresses', id);
      await updateDoc(addrRef, updates);
    } catch (err) {
      toast.error("Update failed");
    }
  };

  // 4. DELETE ADDRESS
  const deleteAddress = async (id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'addresses', id));
      toast.info("Address removed");
    } catch (err) {
      toast.error("Delete failed");
    }
  };

  // 5. LEGIT LOGIC: Toggle Favorite
  const toggleFavorite = async (id: string, currentState: boolean) => {
    await updateAddress(id, { isFavorite: !currentState });
  };

  // 6. LEGIT LOGIC: Record Usage (For 'Recent' sorting)
  const recordAddressUse = async (id: string, currentCount: number) => {
    if (!user) return;
    const addrRef = doc(db, 'users', user.uid, 'addresses', id);
    await updateDoc(addrRef, { 
      useCount: currentCount + 1,
      lastUsed: serverTimestamp() 
    });
  };

  // Helpers
  const formatAddress = (address: SavedAddress) => {
    return `${address.street}, ${address.city}, ${address.state} ${address.zipCode}`;
  };

  const getDisplayLabel = (address: SavedAddress) => {
    if (address.label === 'other' && address.customLabel) return address.customLabel;
    return address.label.charAt(0).toUpperCase() + address.label.slice(1);
  };

  return {
    addresses,
    isLoading,
    addAddress,
    updateAddress,
    deleteAddress,
    toggleFavorite,
    recordAddressUse,
    formatAddress,
    getDisplayLabel,
    getDefault: () => addresses.find(addr => addr.isDefault),
    getFavorites: () => addresses.filter(addr => addr.isFavorite),
    };
}