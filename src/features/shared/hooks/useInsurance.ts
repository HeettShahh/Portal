/**
 * Insurance Quote Calculator & Logic System
 * Handles all insurance calculations, quotes, applications, and claims
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ========================================
// TYPES & INTERFACES
// ========================================

export type InsuranceTier = 'basic' | 'silver' | 'gold' | 'platinum' | 'custom';
export type ServiceType = 'package' | 'ride' | 'food';
export type ClaimStatus = 'pending' | 'investigating' | 'approved' | 'denied' | 'paid';
export type RiskLevel = 'low' | 'medium' | 'high' | 'very-high';

export interface InsuranceQuote {
  id: string;
  tier: InsuranceTier;
  serviceType: ServiceType;
  itemValue: number;
  coverageAmount: number;
  premium: number;
  deductible: number;
  validUntil: Date;
  riskLevel: RiskLevel;
  riskFactors: string[];
  breakdown: PremiumBreakdown;
}

export interface PremiumBreakdown {
  basePremium: number;
  itemValueFactor: number;
  serviceTypeFactor: number;
  riskAdjustment: number;
  subscriptionDiscount: number;
  finalPremium: number;
}

export interface InsuranceCoverage {
  tier: InsuranceTier;
  maxCoverage: number;
  premium: number | 'custom';
  deductible: number;
  features: string[];
  claimsProcessingTime: string;
  specialFeatures?: string[];
}

export interface InsuranceApplication {
  id: string;
  userId: string;
  serviceType: ServiceType;
  tier: InsuranceTier;
  itemValue: number;
  itemDescription: string;
  coverageAmount: number;
  premium: number;
  status: 'draft' | 'submitted' | 'approved' | 'active' | 'expired';
  createdAt: Date;
  expiresAt?: Date;
  policyNumber?: string;
}

export interface InsuranceClaim {
  id: string;
  policyNumber: string;
  userId: string;
  deliveryId: string;
  claimAmount: number;
  incidentType: 'lost' | 'damaged' | 'stolen' | 'accident';
  description: string;
  evidence: string[]; // Photo URLs
  status: ClaimStatus;
  filedAt: Date;
  updatedAt: Date;
  resolution?: string;
  payoutAmount?: number;
}

// ========================================
// INSURANCE TIERS CONFIGURATION
// ========================================

export const INSURANCE_TIERS: Record<InsuranceTier, InsuranceCoverage> = {
  basic: {
    tier: 'basic',
    maxCoverage: 100,
    premium: 0,
    deductible: 0,
    claimsProcessingTime: '24 hours',
    features: [
      'Coverage up to $100',
      'No additional cost',
      'Simple claims process',
      '24-hour turnaround',
      'Email support',
    ],
  },
  silver: {
    tier: 'silver',
    maxCoverage: 500,
    premium: 2.99,
    deductible: 25,
    claimsProcessingTime: '12 hours',
    features: [
      'Coverage up to $500',
      'All basic features',
      'Priority claims processing',
      '12-hour turnaround',
      'Phone & email support',
      'Photo evidence accepted',
    ],
  },
  gold: {
    tier: 'gold',
    maxCoverage: 1000,
    premium: 5.99,
    deductible: 50,
    claimsProcessingTime: '6 hours',
    features: [
      'Coverage up to $1,000',
      'All silver features',
      'Dedicated claims specialist',
      '6-hour turnaround',
      '24/7 priority support',
      'Replacement assistance',
      'Tracking insurance',
    ],
  },
  platinum: {
    tier: 'platinum',
    maxCoverage: 5000,
    premium: 19.99,
    deductible: 100,
    claimsProcessingTime: '2 hours',
    features: [
      'Coverage up to $5,000',
      'All gold features',
      'White-glove claims handling',
      '2-hour turnaround',
      'Dedicated account manager',
      'Same-day resolution',
      'Full replacement guarantee',
      'Legal assistance included',
      'International coverage',
    ],
    specialFeatures: [
      'Concierge service',
      'Expedited shipping for replacements',
      'No questions asked policy (up to $500)',
    ],
  },
  custom: {
    tier: 'custom',
    maxCoverage: Infinity,
    premium: 'custom',
    deductible: 0,
    claimsProcessingTime: '1 hour',
    features: [
      'Unlimited coverage',
      'Custom policy terms',
      'Enterprise-level support',
      'Instant claims resolution',
      'Dedicated team',
      'Custom SLAs',
    ],
  },
};

// ========================================
// RISK ASSESSMENT LOGIC
// ========================================

export class RiskAssessmentEngine {
  private static RISK_FACTORS = {
    itemValue: {
      low: [0, 100],
      medium: [101, 500],
      high: [501, 2000],
      veryHigh: [2001, Infinity],
    },
    serviceType: {
      package: 1.0,
      ride: 0.5, // Lower risk
      food: 0.3, // Lowest risk
    },
    timeOfDay: {
      day: 1.0,
      evening: 1.2,
      night: 1.5,
    },
    distance: {
      short: 1.0, // 0-5 miles
      medium: 1.2, // 5-15 miles
      long: 1.5, // 15+ miles
    },
  };

  static assessRisk(params: {
    itemValue: number;
    serviceType: ServiceType;
    timeOfDay?: 'day' | 'evening' | 'night';
    distance?: number;
  }): { level: RiskLevel; score: number; factors: string[] } {
    const factors: string[] = [];
    let score = 1.0;

    // Item value risk
    if (params.itemValue > 2000) {
      score *= 1.5;
      factors.push('High-value item ($2,000+)');
    } else if (params.itemValue > 500) {
      score *= 1.3;
      factors.push('Moderate-value item ($500-$2,000)');
    } else if (params.itemValue > 100) {
      score *= 1.1;
      factors.push('Low-value item ($100-$500)');
    }

    // Service type risk
    score *= this.RISK_FACTORS.serviceType[params.serviceType];
    if (params.serviceType === 'package') {
      factors.push('Package delivery (standard risk)');
    }

    // Time of day
    if (params.timeOfDay) {
      score *= this.RISK_FACTORS.timeOfDay[params.timeOfDay];
      if (params.timeOfDay === 'night') {
        factors.push('Night delivery (increased risk)');
      }
    }

    // Distance
    if (params.distance) {
      if (params.distance > 15) {
        score *= 1.5;
        factors.push('Long distance (15+ miles)');
      } else if (params.distance > 5) {
        score *= 1.2;
        factors.push('Medium distance (5-15 miles)');
      }
    }

    // Determine risk level
    let level: RiskLevel;
    if (score >= 2.5) {
      level = 'very-high';
    } else if (score >= 1.8) {
      level = 'high';
    } else if (score >= 1.3) {
      level = 'medium';
    } else {
      level = 'low';
    }

    return { level, score, factors };
  }
}

// ========================================
// QUOTE CALCULATION ENGINE
// ========================================

export class InsuranceQuoteEngine {
  /**
   * Calculate insurance quote based on item value, tier, and risk factors
   */
  static calculateQuote(params: {
    tier: InsuranceTier;
    serviceType: ServiceType;
    itemValue: number;
    distance?: number;
    timeOfDay?: 'day' | 'evening' | 'night';
    hasSubscription?: boolean;
    subscriptionTier?: 'basic' | 'plus' | 'premium';
  }): InsuranceQuote {
    const tierInfo = INSURANCE_TIERS[params.tier];
    
    // Basic is always free
    if (params.tier === 'basic') {
      return this.createBasicQuote(params.serviceType, params.itemValue);
    }

    // Custom requires manual quote
    if (params.tier === 'custom') {
      return this.createCustomQuote(params.serviceType, params.itemValue);
    }

    // Risk assessment
    const risk = RiskAssessmentEngine.assessRisk({
      itemValue: params.itemValue,
      serviceType: params.serviceType,
      timeOfDay: params.timeOfDay,
      distance: params.distance,
    });

    // Calculate premium breakdown
    const basePremium = tierInfo.premium as number;
    
    // Item value factor (0.5% of item value, capped)
    const itemValueFactor = Math.min((params.itemValue * 0.005), basePremium * 2);
    
    // Service type factor
    const serviceTypeFactor = params.serviceType === 'package' ? 0 : -0.5;
    
    // Risk adjustment
    const riskAdjustment = (risk.score - 1.0) * basePremium;
    
    // Subscription discount
    let subscriptionDiscount = 0;
    if (params.hasSubscription) {
      if (params.subscriptionTier === 'premium') {
        subscriptionDiscount = basePremium * 0.5; // 50% off
      } else if (params.subscriptionTier === 'plus') {
        subscriptionDiscount = basePremium * 0.25; // 25% off
      } else if (params.subscriptionTier === 'basic') {
        subscriptionDiscount = basePremium * 0.10; // 10% off
      }
    }

    const finalPremium = Math.max(
      0,
      basePremium + itemValueFactor + serviceTypeFactor + riskAdjustment - subscriptionDiscount
    );

    const breakdown: PremiumBreakdown = {
      basePremium,
      itemValueFactor,
      serviceTypeFactor,
      riskAdjustment,
      subscriptionDiscount,
      finalPremium: Math.round(finalPremium * 100) / 100,
    };

    return {
      id: this.generateQuoteId(),
      tier: params.tier,
      serviceType: params.serviceType,
      itemValue: params.itemValue,
      coverageAmount: tierInfo.maxCoverage,
      premium: breakdown.finalPremium,
      deductible: tierInfo.deductible,
      validUntil: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      riskLevel: risk.level,
      riskFactors: risk.factors,
      breakdown,
    };
  }

  /**
   * Get recommended tier based on item value
   */
  static recommendTier(itemValue: number): InsuranceTier {
    if (itemValue <= 100) return 'basic';
    if (itemValue <= 500) return 'silver';
    if (itemValue <= 1000) return 'gold';
    if (itemValue <= 5000) return 'platinum';
    return 'custom';
  }

  /**
   * Compare all tiers for given item value
   */
  static compareAllTiers(params: {
    serviceType: ServiceType;
    itemValue: number;
    hasSubscription?: boolean;
    subscriptionTier?: 'basic' | 'plus' | 'premium';
  }): InsuranceQuote[] {
    const tiers: InsuranceTier[] = ['basic', 'silver', 'gold', 'platinum'];
    return tiers
      .filter(tier => INSURANCE_TIERS[tier].maxCoverage >= params.itemValue)
      .map(tier => this.calculateQuote({ ...params, tier }));
  }

  private static createBasicQuote(serviceType: ServiceType, itemValue: number): InsuranceQuote {
    return {
      id: this.generateQuoteId(),
      tier: 'basic',
      serviceType,
      itemValue,
      coverageAmount: 100,
      premium: 0,
      deductible: 0,
      validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
      riskLevel: 'low',
      riskFactors: ['Basic coverage included'],
      breakdown: {
        basePremium: 0,
        itemValueFactor: 0,
        serviceTypeFactor: 0,
        riskAdjustment: 0,
        subscriptionDiscount: 0,
        finalPremium: 0,
      },
    };
  }

  private static createCustomQuote(serviceType: ServiceType, itemValue: number): InsuranceQuote {
    return {
      id: this.generateQuoteId(),
      tier: 'custom',
      serviceType,
      itemValue,
      coverageAmount: itemValue,
      premium: 0, // Requires manual quote
      deductible: 0,
      validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      riskLevel: 'high',
      riskFactors: ['High-value item requires custom assessment'],
      breakdown: {
        basePremium: 0,
        itemValueFactor: 0,
        serviceTypeFactor: 0,
        riskAdjustment: 0,
        subscriptionDiscount: 0,
        finalPremium: 0,
      },
    };
  }

  private static generateQuoteId(): string {
    return `INS-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
  }
}

// ========================================
// INSURANCE STORE (State Management)
// ========================================

interface InsuranceState {
  applications: InsuranceApplication[];
  claims: InsuranceClaim[];
  activeQuote: InsuranceQuote | null;
  
  // Actions
  createApplication: (app: Omit<InsuranceApplication, 'id' | 'createdAt'>) => void;
  updateApplication: (id: string, updates: Partial<InsuranceApplication>) => void;
  getApplication: (id: string) => InsuranceApplication | undefined;
  
  fileClaim: (claim: Omit<InsuranceClaim, 'id' | 'filedAt' | 'updatedAt'>) => void;
  updateClaim: (id: string, updates: Partial<InsuranceClaim>) => void;
  getClaim: (id: string) => InsuranceClaim | undefined;
  
  setActiveQuote: (quote: InsuranceQuote | null) => void;
  clearActiveQuote: () => void;
}

export const useInsuranceStore = create<InsuranceState>()(
  persist(
    (set, get) => ({
      applications: [],
      claims: [],
      activeQuote: null,

      createApplication: (app) => {
        const newApp: InsuranceApplication = {
          ...app,
          id: `APP-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
          createdAt: new Date(),
        };
        set((state) => ({
          applications: [...state.applications, newApp],
        }));
      },

      updateApplication: (id, updates) => {
        set((state) => ({
          applications: state.applications.map((app) =>
            app.id === id ? { ...app, ...updates } : app
          ),
        }));
      },

      getApplication: (id) => {
        return get().applications.find((app) => app.id === id);
      },

      fileClaim: (claim) => {
        const newClaim: InsuranceClaim = {
          ...claim,
          id: `CLM-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
          filedAt: new Date(),
          updatedAt: new Date(),
        };
        set((state) => ({
          claims: [...state.claims, newClaim],
        }));
      },

      updateClaim: (id, updates) => {
        set((state) => ({
          claims: state.claims.map((claim) =>
            claim.id === id ? { ...claim, ...updates, updatedAt: new Date() } : claim
          ),
        }));
      },

      getClaim: (id) => {
        return get().claims.find((claim) => claim.id === id);
      },

      setActiveQuote: (quote) => set({ activeQuote: quote }),
      clearActiveQuote: () => set({ activeQuote: null }),
    }),
    {
      name: 'portal-insurance-store',
    }
  )
);

// ========================================
// UTILITY FUNCTIONS
// ========================================

export class InsuranceUtils {
  /**
   * Format currency
   */
  static formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }

  /**
   * Calculate claim payout after deductible
   */
  static calculatePayout(claimAmount: number, coverageAmount: number, deductible: number): number {
    const eligibleAmount = Math.min(claimAmount, coverageAmount);
    return Math.max(0, eligibleAmount - deductible);
  }

  /**
   * Check if item value is covered by tier
   */
  static isCovered(itemValue: number, tier: InsuranceTier): boolean {
    return itemValue <= INSURANCE_TIERS[tier].maxCoverage;
  }

  /**
   * Get coverage percentage
   */
  static getCoveragePercentage(itemValue: number, coverageAmount: number): number {
    return Math.min(100, (coverageAmount / itemValue) * 100);
  }
}
