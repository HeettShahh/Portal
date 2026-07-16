// src/shared/hooks/useOffers.ts

import { useState, useEffect } from 'react';
import { toast } from 'sonner';

export type Offer = {
  id: string;
  code: string;
  description: string;
  discountPercent: number;
  maxUses: number;
};

export const AVAILABLE_OFFERS: Offer[] = [
  { id: '1', code: 'FIRST', description: '100% Off First Delivery', discountPercent: 100, maxUses: 1 },
  { id: '2', code: 'WELCOME3', description: 'Free First 3 Deliveries', discountPercent: 100, maxUses: 3 },
  { id: '3', code: 'WEEKEND20', description: '20% Off Weekend', discountPercent: 20, maxUses: 10 },
  { id: '4', code: 'EXPRESS5', description: '$5 Off Express', discountPercent: 15, maxUses: 5 },
];

type OfferUsage = Record<string, number>;

export function useOffers() {
  const [usage, setUsage] = useState<OfferUsage>({});
  const [lastCopiedCode, setLastCopiedCode] = useState<string | null>(null);

  // Load state on mount
  useEffect(() => {
    try {
        const savedUsage = localStorage.getItem('portal_offer_usage');
        if (savedUsage) setUsage(JSON.parse(savedUsage));
        
        const savedCode = localStorage.getItem('portal_last_copied_code');
        if (savedCode) setLastCopiedCode(savedCode);
    } catch (e) { console.error("Storage load error", e); }
  }, []);

  // --- ROBUST COPY FUNCTION ---
  const copyCode = async (code: string) => {
    // 1. Save to App State (For "Smart Paste")
    setLastCopiedCode(code);
    localStorage.setItem('portal_last_copied_code', code);

    // 2. Try to write to Clipboard
    try {
        await navigator.clipboard.writeText(code);
        toast.success(`Code ${code} copied!`);
    } catch (err) {
        // Fallback if browser blocks it
        console.warn("Clipboard write failed (likely non-secure context)", err);
        toast.info(`Code ${code} selected for checkout!`); 
    }
  };

  const validateCode = (code: string) => {
    if (!code) return { valid: false, msg: "Enter a code" };
    const upperCode = code.toUpperCase().trim();
    const offer = AVAILABLE_OFFERS.find(o => o.code === upperCode);

    if (!offer) return { valid: false, msg: "Invalid promo code" };

    const usedCount = usage[upperCode] || 0;
    if (usedCount >= offer.maxUses) {
      return { valid: false, msg: `Limit reached (${usedCount}/${offer.maxUses})` };
    }

    return { valid: true, discount: offer.discountPercent, msg: `Success! ${offer.description}` };
  };

  const recordUsage = (code: string) => {
    const upperCode = code.toUpperCase().trim();
    const newUsage = { ...usage, [upperCode]: (usage[upperCode] || 0) + 1 };
    setUsage(newUsage);
    localStorage.setItem('portal_offer_usage', JSON.stringify(newUsage));
    
    // Clear copied status
    setLastCopiedCode(null);
    localStorage.removeItem('portal_last_copied_code');
  };

  return {
    offers: AVAILABLE_OFFERS,
    usage,
    lastCopiedCode,
    copyCode,
    validateCode,
    recordUsage
  };
}