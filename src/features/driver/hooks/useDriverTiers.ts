/**
 * PURPOSE & SUMMARY:
 * This file powers the driver loyalty and rewards system. It exports a custom React 
 * hook (`useDriverTiers`) that automatically calculates a driver's current status tier 
 * (Bronze through Diamond) based on their total lifetime deliveries.
 * * * WHAT IT ACTUALLY DOES:
 * - Tier Calculation: Instantly determines a driver's current tier and unlocks their 
 * specific perks (like pay multipliers, priority jobs, or free subscriptions).
 * - Progress Tracking: Does the math to figure out exactly how many deliveries are left 
 * until the next rank, outputting a clean percentage specifically for UI progress bars.
 * - UI Consistency: Acts as the single source of truth for tier aesthetics, providing 
 * helper functions for exact gradient colors, badge styles, and display names.
 * - Performance: Wraps the calculation logic in a `useMemo` hook so it only re-runs 
 * when the driver's total delivery count actually changes.
 * * * LINKS & DEPENDENCIES:
 * - Relies on strictly typed interfaces from `../../../types/driver-tier3`.
 */

import { useState, useEffect, useMemo } from 'react';
import type { DriverTier, DriverTierInfo, TierBenefits, TierRequirements } from '../../../types/driver-tier3';

const TIER_REQUIREMENTS: Record<DriverTier, TierRequirements> = {
  bronze: { minDeliveries: 0, maxDeliveries: 99 },
  silver: { minDeliveries: 100, maxDeliveries: 499 },
  gold: { minDeliveries: 500, maxDeliveries: 1999 },
  platinum: { minDeliveries: 2000, maxDeliveries: 4999 },
  diamond: { minDeliveries: 5000, maxDeliveries: null },
};

const TIER_BENEFITS: Record<DriverTier, TierBenefits> = {
  bronze: {
    payMultiplier: 1.0,
    priorityJobs: false,
    exclusiveBonuses: false,
    freeSubscription: false,
    driverLoungeAccess: false,
    annualEvents: false,
    brandedMerchandise: false,
    customSupport: false,
  },
  silver: {
    payMultiplier: 1.05,
    priorityJobs: false,
    exclusiveBonuses: true,
    freeSubscription: false,
    driverLoungeAccess: false,
    annualEvents: false,
    brandedMerchandise: true,
    customSupport: false,
  },
  gold: {
    payMultiplier: 1.10,
    priorityJobs: true,
    exclusiveBonuses: true,
    freeSubscription: false,
    driverLoungeAccess: true,
    annualEvents: true,
    brandedMerchandise: true,
    customSupport: false,
  },
  platinum: {
    payMultiplier: 1.15,
    priorityJobs: true,
    exclusiveBonuses: true,
    freeSubscription: true,
    driverLoungeAccess: true,
    annualEvents: true,
    brandedMerchandise: true,
    customSupport: true,
  },
  diamond: {
    payMultiplier: 1.25,
    priorityJobs: true,
    exclusiveBonuses: true,
    freeSubscription: true,
    driverLoungeAccess: true,
    annualEvents: true,
    brandedMerchandise: true,
    customSupport: true,
  },
};

const TIER_ORDER: DriverTier[] = ['bronze', 'silver', 'gold', 'platinum', 'diamond'];

const STORAGE_KEY = 'portal_driver_tier_info';

export function useDriverTiers(totalDeliveries: number) {
  const tierInfo = useMemo<DriverTierInfo>(() => {
    // Determine current tier based on total deliveries
    let currentTier: DriverTier = 'bronze';
    for (const tier of TIER_ORDER) {
      const req = TIER_REQUIREMENTS[tier];
      if (totalDeliveries >= req.minDeliveries && (req.maxDeliveries === null || totalDeliveries <= req.maxDeliveries)) {
        currentTier = tier;
        break;
      }
    }

    // Determine next tier
    const currentTierIndex = TIER_ORDER.indexOf(currentTier);
    const nextTier = currentTierIndex < TIER_ORDER.length - 1 ? TIER_ORDER[currentTierIndex + 1] : null;

    // Calculate deliveries until next tier
    let deliveriesUntilNextTier: number | null = null;
    let tierProgress = 0;

    if (nextTier) {
      const nextTierReq = TIER_REQUIREMENTS[nextTier];
      deliveriesUntilNextTier = nextTierReq.minDeliveries - totalDeliveries;

      // Calculate progress within current tier
      const currentTierReq = TIER_REQUIREMENTS[currentTier];
      const tierRange = nextTierReq.minDeliveries - currentTierReq.minDeliveries;
      const tierPosition = totalDeliveries - currentTierReq.minDeliveries;
      tierProgress = Math.min((tierPosition / tierRange) * 100, 100);
    } else {
      // Diamond tier - already at max
      tierProgress = 100;
    }

    return {
      currentTier,
      totalDeliveries,
      nextTier,
      deliveriesUntilNextTier,
      tierProgress,
      benefits: TIER_BENEFITS[currentTier],
    };
  }, [totalDeliveries]);

  const getTierColor = (tier: DriverTier): string => {
    const colors = {
      bronze: 'from-amber-700 to-amber-900',
      silver: 'from-gray-400 to-gray-600',
      gold: 'from-yellow-400 to-yellow-600',
      platinum: 'from-cyan-400 to-cyan-600',
      diamond: 'from-blue-400 via-purple-500 to-pink-500',
    };
    return colors[tier];
  };

  const getTierBadgeColor = (tier: DriverTier): string => {
    const colors = {
      bronze: 'bg-amber-700 text-white',
      silver: 'bg-gray-400 text-gray-900',
      gold: 'bg-yellow-500 text-yellow-900',
      platinum: 'bg-cyan-500 text-cyan-900',
      diamond: 'bg-linear-to-r from-blue-500 via-purple-500 to-pink-500 text-white',
    };
    return colors[tier];
  };

  const getTierName = (tier: DriverTier): string => {
    const names = {
      bronze: 'Bronze',
      silver: 'Silver',
      gold: 'Gold',
      platinum: 'Platinum',
      diamond: 'Diamond',
    };
    return names[tier];
  };

  const getAllTiers = () => TIER_ORDER;

  const getTierRequirements = (tier: DriverTier) => TIER_REQUIREMENTS[tier];

  const getTierBenefits = (tier: DriverTier) => TIER_BENEFITS[tier];

  return {
    tierInfo,
    getTierColor,
    getTierBadgeColor,
    getTierName,
    getAllTiers,
    getTierRequirements,
    getTierBenefits,
    TIER_ORDER,
    TIER_REQUIREMENTS,
    TIER_BENEFITS,
  };
}
