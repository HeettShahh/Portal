// Subscription types for Portal Pass

export type SubscriptionTier = 'free' | 'plus' | 'premium' | 'business';

export type SubscriptionStatus = 'active' | 'canceled' | 'expired' | 'trialing';

export type BillingCycle = 'monthly' | 'annual';

export type SubscriptionBenefit = {
  id: string;
  title: string;
  description: string;
  included: boolean;
};

export type SubscriptionPlan = {
  id: SubscriptionTier;
  name: string;
  description: string;
  price: {
    monthly: number;
    annual: number;
  };
  badge?: string;
  popular?: boolean;
  benefits: SubscriptionBenefit[];
  features: {
    packageDiscount: number;
    rideDiscount: number;
    foodDiscount: number;
    cashbackRate: number;
    prioritySupport: boolean;
    freeInsurance: number;
    noCancellationFees: boolean;
    noSurgePricing: boolean;
    vipDriverMatching: boolean;
    apiAccess: boolean;
    teamSeats?: number;
    dedicatedManager: boolean;
  };
};

export type UserSubscription = {
  tier: SubscriptionTier;
  status: SubscriptionStatus;
  billingCycle: BillingCycle;
  startDate: string;
  renewalDate: string;
  canceledDate?: string;
  trialEndsDate?: string;
  autoRenew: boolean;
  teamMembers?: string[];
  totalSavings: number;
};

export type SubscriptionHistory = {
  id: string;
  date: string;
  amount: number;
  plan: string;
  billingCycle: BillingCycle;
  status: 'paid' | 'failed' | 'pending';
};
