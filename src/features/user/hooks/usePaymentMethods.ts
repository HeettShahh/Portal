import { useState, useEffect } from 'react';
import { db } from '../../../firebaseConfig';
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
} from 'firebase/firestore';

// --- TYPES (from File 1, includes userId) ---
export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'discover' | 'other';
export type WalletType = 'apple-pay' | 'google-pay' | 'paypal';

export type CreditCardMethod = {
  id: string;
  type: 'card';
  cardBrand: CardBrand;
  last4: string;
  expiryMonth: string;
  expiryYear: string;
  cardholderName: string;
  isDefault: boolean;
  billingZip?: string;
  userId?: string;
};

export type DigitalWalletMethod = {
  id: string;
  type: 'wallet';
  walletType: WalletType;
  email?: string;
  isDefault: boolean;
  userId?: string;
};

export type PaymentMethod = CreditCardMethod | DigitalWalletMethod;

// LocalStorage key (for caching)
const STORAGE_KEY = 'portal_payment_methods_cache';

export function usePaymentMethods(userId?: string) {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch data from Firestore
  useEffect(() => {
    const fetchPaymentMethods = async (idToFetch: string) => {
      setLoading(true);
      try {
        // Use the idToFetch to query the correct user's (or guest's) methods
        const q = query(
          collection(db, 'paymentMethods'),
          where('userId', '==', idToFetch)
        );

        const snapshot = await getDocs(q);
        const data = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as PaymentMethod[];

        setPaymentMethods(data);

        // Cache to localStorage
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch (error) {
        console.error('Error fetching payment methods:', error);

        // Load from cache if Firestore fails
        const cached = localStorage.getItem(STORAGE_KEY);
        if (cached) setPaymentMethods(JSON.parse(cached));
      } finally {
        setLoading(false);
      }
    };

    // Fetch 'guest' methods if no user is logged in, or the user's methods if they are
    const idToFetch = userId || 'guest';
    fetchPaymentMethods(idToFetch);
  }, [userId]);

  // Set one as default (re-usable internal logic)
  const setDefaultPaymentMethod = async (id: string) => {
    const currentDefault = paymentMethods.find((m) => m.isDefault);

    try {
      // Unset current default in DB if one exists
      if (currentDefault && currentDefault.id !== id) {
        await updateDoc(doc(db, 'paymentMethods', currentDefault.id), {
          isDefault: false,
        });
      }

      // Set new default in DB
      await updateDoc(doc(db, 'paymentMethods', id), { isDefault: true });

      // Update local state
      setPaymentMethods((prev) =>
        prev.map((m) => ({
          ...m,
          isDefault: m.id === id,
        }))
      );
    } catch (error) {
      console.error('Error setting default payment method:', error);
    }
  };

  // Add a new payment method
  const addPaymentMethod = async (method: Omit<PaymentMethod, 'id'>) => {
    try {
      const newData = {
        ...method,
        userId: userId || 'guest', // Assign to current user or 'guest'
      };

      const docRef = await addDoc(collection(db, 'paymentMethods'), newData);
      const newMethod = { ...newData, id: docRef.id } as PaymentMethod;

      // **Refinement:** If the new method is default, call setDefault to update state
      if (newMethod.isDefault) {
        // This will handle unsetting the old default and updating state
        await setDefaultPaymentMethod(newMethod.id);
      } else {
        // Otherwise, just add it to the list
        setPaymentMethods((prev) => [...prev, newMethod]);
      }

      return newMethod;
    } catch (error) {
      console.error('Error adding payment method:', error);
    }
  };

  // Update a payment method
  const updatePaymentMethod = async (
    id: string,
    updates: Partial<PaymentMethod>
  ) => {
    try {
      const ref = doc(db, 'paymentMethods', id);
      await updateDoc(ref, updates);

      setPaymentMethods((prev) =>
        prev.map((m) =>
          m.id === id ? ({ ...m, ...updates } as PaymentMethod) : m
        )
      );

      // **Refinement:** If the update made this default, ensure it's set properly
      if (updates.isDefault) {
        await setDefaultPaymentMethod(id);
      }
    } catch (error) {
      console.error('Error updating payment method:', error);
    }
  };

  // Delete a payment method
  const deletePaymentMethod = async (id: string) => {
    try {
      // **UX logic from File 2:** Check if we are deleting the default
      const methodToDelete = paymentMethods.find((m) => m.id === id);
      const wasDefault = methodToDelete?.isDefault;

      // Delete from DB
      await deleteDoc(doc(db, 'paymentMethods', id));

      const remainingMethods = paymentMethods.filter((m) => m.id !== id);

      // **UX logic from File 2:** If we deleted the default, set a new one
      if (wasDefault && remainingMethods.length > 0) {
        // Set the first remaining method as the new default
        // This re-uses our robust DB-aware function
        await setDefaultPaymentMethod(remainingMethods[0].id);
      } else {
        // Otherwise, just update local state
        setPaymentMethods(remainingMethods);
      }
    } catch (error) {
      console.error('Error deleting payment method:', error);
    }
  };

  // --- Getters and Helpers (Identical in both, kept for completeness) ---

  const getDefaultPaymentMethod = () =>
    paymentMethods.find((m) => m.isDefault);

  const getPaymentMethod = (id: string) =>
    paymentMethods.find((m) => m.id === id);

  const getCardBrandName = (brand: CardBrand): string => {
    const brandNames: Record<CardBrand, string> = {
      visa: 'Visa',
      mastercard: 'Mastercard',
      amex: 'American Express',
      discover: 'Discover',
      other: 'Card',
    };
    return brandNames[brand];
  };

  const getWalletName = (walletType: WalletType): string => {
    const walletNames: Record<WalletType, string> = {
      'apple-pay': 'Apple Pay',
      'google-pay': 'Google Pay',
      paypal: 'PayPal',
    };
    return walletNames[walletType];
  };

  // --- Validation Helpers (Identical in both, kept for completeness) ---

  const formatCardNumber = (number: string): string =>
    number.replace(/\D/g, '').replace(/(\d{4})/g, '$1 ').trim();

  const detectCardBrand = (cardNumber: string): CardBrand => {
    const cleaned = cardNumber.replace(/\D/g, '');
    if (/^4/.test(cleaned)) return 'visa';
    if (/^5[1-5]/.test(cleaned)) return 'mastercard';
    if (/^3[47]/.test(cleaned)) return 'amex';
    if (/^6(?:011|5)/.test(cleaned)) return 'discover';
    return 'other';
  };

  const validateCardNumber = (cardNumber: string): boolean => {
    const cleaned = cardNumber.replace(/\D/g, '');
    if (cleaned.length < 13 || cleaned.length > 19) return false;
    let sum = 0;
    let isEven = false;
    for (let i = cleaned.length - 1; i >= 0; i--) {
      let digit = parseInt(cleaned[i], 10);
      if (isEven) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
      isEven = !isEven;
    }
    return sum % 10 === 0;
  };

  // ✅ Using the more robust 2-digit year check from File 1
  const validateExpiryDate = (month: string, year: string): boolean => {
    const now = new Date();
    const expMonth = parseInt(month, 10);
    // Ensure year is 4 digits (e.g., '25' becomes '2025')
    const expYear = parseInt(year.length === 2 ? `20${year}` : year, 10);
    if (expMonth < 1 || expMonth > 12) return false;
    if (expYear < now.getFullYear()) return false;
    if (expYear === now.getFullYear() && expMonth < now.getMonth() + 1)
      return false;
    return true;
  };

  const validateCVV = (cvv: string, cardBrand: CardBrand): boolean => {
    const cleaned = cvv.replace(/\D/g, '');
    return cardBrand === 'amex' ? cleaned.length === 4 : cleaned.length === 3;
  };

  return {
    paymentMethods,
    loading,
    addPaymentMethod,
    updatePaymentMethod,
    deletePaymentMethod,
    setDefaultPaymentMethod,
    getDefaultPaymentMethod,
    getPaymentMethod,
    getCardBrandName,
    getWalletName,
    formatCardNumber,
    detectCardBrand,
    validateCardNumber,
    validateExpiryDate,
    validateCVV,
  };
}