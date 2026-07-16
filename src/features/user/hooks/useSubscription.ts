import { useState, useEffect } from 'react';
import type { 
  UserSubscription, 
  SubscriptionPlan, 
  SubscriptionTier, 
  BillingCycle,
  SubscriptionHistory
} from '../../../types/subscription';

// Subscription plans configuration
const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'free',
    name: 'Portal Basic',
    description: 'Essential features to get started',
    price: {
      monthly: 0,
      annual: 0,
    },
    benefits: [
      { id: '1', title: 'Standard Pricing', description: 'Pay as you go', included: true },
      { id: '2', title: 'Basic Support', description: 'Email support', included: true },
      { id: '3', title: '5% Cashback', description: 'Earn Portal credits', included: true },
      { id: '4', title: 'Priority Support', description: '24/7 assistance', included: false },
      { id: '5', title: 'No Surge Pricing', description: 'Flat rates always', included: false },
    ],
    features: {
      packageDiscount: 0,
      rideDiscount: 0,
      foodDiscount: 0,
      cashbackRate: 5,
      prioritySupport: false,
      freeInsurance: 0,
      noCancellationFees: false,
      noSurgePricing: false,
      vipDriverMatching: false,
      apiAccess: false,
      dedicatedManager: false,
    },
  },
  {
    id: 'plus',
    name: 'Portal Plus',
    description: 'Perfect for regular users',
    price: {
      monthly: 9.99,
      annual: 99.99,
    },
    badge: 'Save $20/year',
    popular: true,
    benefits: [
      { id: '1', title: '10% Off Packages', description: 'Save on every delivery', included: true },
      { id: '2', title: '5% Off Rides', description: 'Discounted transportation', included: true },
      { id: '3', title: 'Priority Matching', description: 'Faster driver assignment', included: true },
      { id: '4', title: 'Free Insurance', description: 'Up to $100 coverage', included: true },
      { id: '5', title: '15% Cashback', description: 'Triple rewards', included: true },
      { id: '6', title: 'No Surge Pricing', description: 'On deliveries only', included: true },
    ],
    features: {
      packageDiscount: 10,
      rideDiscount: 5,
      foodDiscount: 0,
      cashbackRate: 15,
      prioritySupport: false,
      freeInsurance: 100,
      noCancellationFees: false,
      noSurgePricing: true,
      vipDriverMatching: false,
      apiAccess: false,
      dedicatedManager: false,
    },
  },
  {
    id: 'premium',
    name: 'Portal Premium',
    description: 'Ultimate experience with exclusive perks',
    price: {
      monthly: 24.99,
      annual: 249.99,
    },
    badge: 'Save $50/year',
    benefits: [
      { id: '1', title: '20% Off All Services', description: 'Maximum savings', included: true },
      { id: '2', title: 'VIP Driver Matching', description: 'Top-rated drivers only', included: true },
      { id: '3', title: 'Priority Support', description: '24/7 phone + chat', included: true },
      { id: '4', title: 'Free Insurance', description: 'Up to $500 coverage', included: true },
      { id: '5', title: '25% Cashback', description: 'Premium rewards', included: true },
      { id: '6', title: 'Unlimited Cancellations', description: 'No fees ever', included: true },
      { id: '7', title: 'Portal First Access', description: 'Early feature access', included: true },
      { id: '8', title: 'Free Scheduled Deliveries', description: 'Plan ahead at no cost', included: true },
    ],
    features: {
      packageDiscount: 20,
      rideDiscount: 20,
      foodDiscount: 20,
      cashbackRate: 25,
      prioritySupport: true,
      freeInsurance: 500,
      noCancellationFees: true,
      noSurgePricing: true,
      vipDriverMatching: true,
      apiAccess: false,
      dedicatedManager: false,
    },
  },
  {
    id: 'business',
    name: 'Portal Business',
    description: 'Complete solution for teams and enterprises',
    price: {
      monthly: 49.99,
      annual: 499.99,
    },
    badge: 'Best Value',
    benefits: [
      { id: '1', title: 'Up to 10 Team Members', description: 'Centralized billing', included: true },
      { id: '2', title: 'All Premium Features', description: 'For entire team', included: true },
      { id: '3', title: 'API Access', description: 'Custom integrations', included: true },
      { id: '4', title: 'Dedicated Manager', description: 'Personal account support', included: true },
      { id: '5', title: 'Business Reports', description: 'Expense tracking', included: true },
      { id: '6', title: 'Custom Solutions', description: 'Tailored to your needs', included: true },
      { id: '7', title: 'Volume Discounts', description: 'Scale pricing', included: true },
    ],
    features: {
      packageDiscount: 20,
      rideDiscount: 20,
      foodDiscount: 20,
      cashbackRate: 25,
      prioritySupport: true,
      freeInsurance: 500,
      noCancellationFees: true,
      noSurgePricing: true,
      vipDriverMatching: true,
      apiAccess: true,
      teamSeats: 10,
      dedicatedManager: true,
    },
  },
];

export function useSubscription() {
  const [subscription, setSubscription] = useState<UserSubscription>(() => {
    try {
      const saved = localStorage.getItem('portal_subscription');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (error) {
      console.error('Failed to load subscription data:', error);
      localStorage.removeItem('portal_subscription');
    }
    // Default free subscription
    return {
      tier: 'free' as SubscriptionTier,
      status: 'active' as const,
      billingCycle: 'monthly' as BillingCycle,
      startDate: new Date().toISOString(),
      renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      autoRenew: false,
      totalSavings: 0,
    };
  });

  const [billingHistory, setBillingHistory] = useState<SubscriptionHistory[]>(() => {
    try {
      const saved = localStorage.getItem('portal_billing_history');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Failed to load billing history:', error);
      localStorage.removeItem('portal_billing_history');
      return [];
    }
  });

  // Save to localStorage whenever subscription changes
  useEffect(() => {
    try {
      localStorage.setItem('portal_subscription', JSON.stringify(subscription));
    } catch (error) {
      console.error('Failed to save subscription data:', error);
    }
  }, [subscription]);

  useEffect(() => {
    try {
      localStorage.setItem('portal_billing_history', JSON.stringify(billingHistory));
    } catch (error) {
      console.error('Failed to save billing history:', error);
    }
  }, [billingHistory]);

  // Get current plan details
  const getCurrentPlan = (): SubscriptionPlan => {
    return SUBSCRIPTION_PLANS.find(plan => plan.id === subscription.tier) || SUBSCRIPTION_PLANS[0];
  };

  // Get all available plans
  const getAllPlans = (): SubscriptionPlan[] => {
    return SUBSCRIPTION_PLANS;
  };

  // Subscribe to a new plan
  const subscribeToPlan = (
    tier: SubscriptionTier,
    billingCycle: BillingCycle,
    startTrial: boolean = false
  ): void => {
    const plan = SUBSCRIPTION_PLANS.find(p => p.id === tier);
    if (!plan) return;

    const now = new Date();
    const trialDays = startTrial ? 14 : 0;
    const renewalDays = billingCycle === 'annual' ? 365 : 30;

    const newSubscription: UserSubscription = {
      tier,
      status: startTrial ? 'trialing' : 'active',
      billingCycle,
      startDate: now.toISOString(),
      renewalDate: new Date(now.getTime() + (trialDays + renewalDays) * 24 * 60 * 60 * 1000).toISOString(),
      trialEndsDate: startTrial ? new Date(now.getTime() + trialDays * 24 * 60 * 60 * 1000).toISOString() : undefined,
      autoRenew: true,
      totalSavings: subscription.totalSavings,
      teamMembers: tier === 'business' ? [] : undefined,
    };

    setSubscription(newSubscription);

    // Add billing record if not free
    if (tier !== 'free') {
      const amount = billingCycle === 'annual' ? plan.price.annual : plan.price.monthly;
      const newRecord: SubscriptionHistory = {
        id: `billing-${Date.now()}`,
        date: now.toISOString(),
        amount: startTrial ? 0 : amount,
        plan: plan.name,
        billingCycle,
        status: 'paid',
      };
      setBillingHistory(prev => [newRecord, ...prev]);
    }
  };

  // Cancel subscription
  const cancelSubscription = (): void => {
    setSubscription(prev => ({
      ...prev,
      status: 'canceled',
      canceledDate: new Date().toISOString(),
      autoRenew: false,
    }));
  };

  // Reactivate canceled subscription
  const reactivateSubscription = (): void => {
    setSubscription(prev => ({
      ...prev,
      status: 'active',
      canceledDate: undefined,
      autoRenew: true,
    }));
  };

  // Update billing cycle
  const updateBillingCycle = (billingCycle: BillingCycle): void => {
    setSubscription(prev => ({
      ...prev,
      billingCycle,
    }));
  };

  // Toggle auto-renew
  const toggleAutoRenew = (): void => {
    setSubscription(prev => ({
      ...prev,
      autoRenew: !prev.autoRenew,
    }));
  };

  // Add team member (for business plan)
  const addTeamMember = (email: string): void => {
    if (subscription.tier !== 'business') return;
    
    setSubscription(prev => ({
      ...prev,
      teamMembers: [...(prev.teamMembers || []), email],
    }));
  };

  // Remove team member
  const removeTeamMember = (email: string): void => {
    if (subscription.tier !== 'business') return;
    
    setSubscription(prev => ({
      ...prev,
      teamMembers: (prev.teamMembers || []).filter(member => member !== email),
    }));
  };

  // Track savings from subscription
  const addSavings = (amount: number): void => {
    setSubscription(prev => ({
      ...prev,
      totalSavings: prev.totalSavings + amount,
    }));
  };

  // Check if feature is available in current plan
  const hasFeature = (feature: keyof SubscriptionPlan['features']): boolean => {
    const plan = getCurrentPlan();
    return plan.features[feature] as boolean;
  };

  // Get discount rate for service type
  const getDiscount = (serviceType: 'package' | 'ride' | 'food'): number => {
    const plan = getCurrentPlan();
    switch (serviceType) {
      case 'package':
        return plan.features.packageDiscount;
      case 'ride':
        return plan.features.rideDiscount;
      case 'food':
        return plan.features.foodDiscount;
      default:
        return 0;
    }
  };

  // Calculate days until renewal
  const getDaysUntilRenewal = (): number => {
    const renewalDate = new Date(subscription.renewalDate);
    const now = new Date();
    const diff = renewalDate.getTime() - now.getTime();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  };

  // Check if subscription is in trial period
  const isInTrial = (): boolean => {
    if (!subscription.trialEndsDate) return false;
    return new Date(subscription.trialEndsDate) > new Date();
  };

  return {
    subscription,
    billingHistory,
    currentPlan: getCurrentPlan(),
    allPlans: getAllPlans(),
    subscribeToPlan,
    cancelSubscription,
    reactivateSubscription,
    updateBillingCycle,
    toggleAutoRenew,
    addTeamMember,
    removeTeamMember,
    addSavings,
    hasFeature,
    getDiscount,
    getDaysUntilRenewal,
    isInTrial,
  };
}