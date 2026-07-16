import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { toast } from 'sonner';

// --- Types ---

export type UserTier = 'free' | 'plus' | 'pro';
export type DriverTier = 'standard' | 'pro' | 'elite';
export type AppMode = 'user' | 'driver';
export type BillingCycle = 'monthly' | 'yearly';

interface SubscriptionDetails {
  tier: UserTier | DriverTier;
  startDate: string;
  renewalDate: string;
  cycle: BillingCycle;
  price: number;
  status: 'active' | 'cancelled' | 'expired' | 'past_due';
  autoRenew: boolean;
}

interface SubscriptionContextType {
  // State Accessors
  userDetails: SubscriptionDetails;
  driverDetails: SubscriptionDetails;
  
  // Feature Checking
  hasFeature: (mode: AppMode, featureKey: string) => boolean;
  getCurrentTier: (mode: AppMode) => UserTier | DriverTier;
  
  // Actions
  upgradeSubscription: (mode: AppMode, newTier: string, cycle: BillingCycle) => Promise<void>;
  cancelSubscription: (mode: AppMode) => Promise<void>;
  toggleAutoRenew: (mode: AppMode) => void;
  isLoading: boolean;
}

// --- Feature Matrices ---

// Features available to Users (Customers)
const USER_FEATURES = {
  free: [
    'basic_delivery',
    'basic_rides',
    'standard_support',
    'scheduled_orders'
  ],
  plus: [
    'basic_delivery',
    'basic_rides',
    'standard_support',
    'scheduled_orders',
    'no_ads',
    'reduced_fees',
    'priority_matching',
    'shared_rides_discount'
  ],
  pro: [
    'basic_delivery',
    'basic_rides',
    'standard_support',
    'scheduled_orders',
    'no_ads',
    'reduced_fees',
    'priority_matching',
    'shared_rides_discount',
    // Pro Exclusives
    'zero_delivery_fees',
    'vip_support',
    'luxury_vehicles',
    'ai_insights',        // V3 Feature
    'gamification',       // V3 Feature
    'voice_commands',     // V3 Feature
    'exclusive_events'
  ]
};

// Features available to Drivers
const DRIVER_FEATURES = {
  standard: [
    'standard_jobs',
    'basic_earnings',
    'weekly_payouts'
  ],
  pro: [
    'standard_jobs',
    'basic_earnings',
    'weekly_payouts',
    'instant_payouts',
    'destination_preview',
    'fuel_cashback_2pct',
    'tax_tools'
  ],
  elite: [
    'standard_jobs',
    'basic_earnings',
    'weekly_payouts',
    'instant_payouts',
    'destination_preview',
    'fuel_cashback_2pct',
    'tax_tools',
    // Elite Exclusives
    'zero_commission_cap',
    'fuel_cashback_5pct',
    'priority_dispatch',
    'heat_map',           // V3 Feature
    'analytics_dashboard',// V3 Feature
    'auto_accept_filters'
  ]
};

// --- Pricing Config ---

const PRICING = {
  user: {
    free: { monthly: 0, yearly: 0 },
    plus: { monthly: 9.99, yearly: 99.99 },
    pro: { monthly: 19.99, yearly: 199.99 },
  },
  driver: {
    standard: { monthly: 0, yearly: 0 },
    pro: { monthly: 14.99, yearly: 149.99 },
    elite: { monthly: 29.99, yearly: 299.99 },
  }
};

// --- Context Provider ---

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);

  // Default States
  const defaultUserSub: SubscriptionDetails = {
    tier: 'free',
    startDate: new Date().toISOString(),
    renewalDate: '',
    cycle: 'monthly',
    price: 0,
    status: 'active',
    autoRenew: false
  };

  const defaultDriverSub: SubscriptionDetails = {
    tier: 'standard',
    startDate: new Date().toISOString(),
    renewalDate: '',
    cycle: 'monthly',
    price: 0,
    status: 'active',
    autoRenew: false
  };

  const [userDetails, setUserDetails] = useState<SubscriptionDetails>(defaultUserSub);
  const [driverDetails, setDriverDetails] = useState<SubscriptionDetails>(defaultDriverSub);

  // Load from LocalStorage
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('portal_sub_user');
      const savedDriver = localStorage.getItem('portal_sub_driver');

      if (savedUser) setUserDetails(JSON.parse(savedUser));
      if (savedDriver) setDriverDetails(JSON.parse(savedDriver));
    } catch (error) {
      console.error('Error loading subscription data', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem('portal_sub_user', JSON.stringify(userDetails));
      localStorage.setItem('portal_sub_driver', JSON.stringify(driverDetails));
    }
  }, [userDetails, driverDetails, isLoading]);

  // --- Logic ---

  const getCurrentTier = (mode: AppMode) => {
    return mode === 'user' ? userDetails.tier : driverDetails.tier;
  };

  const hasFeature = (mode: AppMode, featureKey: string): boolean => {
    if (mode === 'user') {
      const features = USER_FEATURES[userDetails.tier as UserTier] || [];
      return features.includes(featureKey);
    } else {
      const features = DRIVER_FEATURES[driverDetails.tier as DriverTier] || [];
      return features.includes(featureKey);
    }
  };

  const upgradeSubscription = async (mode: AppMode, newTier: string, cycle: BillingCycle) => {
    setIsLoading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    const priceMap = mode === 'user' ? PRICING.user : PRICING.driver;
    // @ts-ignore - dynamic key access
    const newPrice = priceMap[newTier][cycle];
    
    const now = new Date();
    const renewal = new Date();
    renewal.setDate(renewal.getDate() + (cycle === 'monthly' ? 30 : 365));

    const newDetails: SubscriptionDetails = {
      tier: newTier as any,
      startDate: now.toISOString(),
      renewalDate: renewal.toISOString(),
      cycle,
      price: newPrice,
      status: 'active',
      autoRenew: true
    };

    if (mode === 'user') {
      setUserDetails(newDetails);
      toast.success(`Welcome to User ${newTier.charAt(0).toUpperCase() + newTier.slice(1)}!`);
    } else {
      setDriverDetails(newDetails);
      toast.success(`Driver account upgraded to ${newTier.charAt(0).toUpperCase() + newTier.slice(1)}`);
    }
    
    setIsLoading(false);
  };

  const cancelSubscription = async (mode: AppMode) => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 800));

    if (mode === 'user') {
      setUserDetails(prev => ({ ...prev, status: 'cancelled', autoRenew: false }));
      toast.info('User subscription cancelled. You will retain benefits until the renewal date.');
    } else {
      setDriverDetails(prev => ({ ...prev, status: 'cancelled', autoRenew: false }));
      toast.info('Driver subscription cancelled.');
    }
    setIsLoading(false);
  };

  const toggleAutoRenew = (mode: AppMode) => {
    if (mode === 'user') {
      setUserDetails(prev => {
        const newState = !prev.autoRenew;
        toast.success(`Auto-renew ${newState ? 'enabled' : 'disabled'}`);
        return { ...prev, autoRenew: newState };
      });
    } else {
      setDriverDetails(prev => {
        const newState = !prev.autoRenew;
        toast.success(`Auto-renew ${newState ? 'enabled' : 'disabled'}`);
        return { ...prev, autoRenew: newState };
      });
    }
  };

  return (
    <SubscriptionContext.Provider
      value={{
        userDetails,
        driverDetails,
        hasFeature,
        getCurrentTier,
        upgradeSubscription,
        cancelSubscription,
        toggleAutoRenew,
        isLoading
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscription() {
  const context = useContext(SubscriptionContext);
  if (context === undefined) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return context;
}