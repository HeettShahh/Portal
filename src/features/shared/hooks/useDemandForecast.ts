/**
 * TIER 4: Predictive Demand Forecasting Hook
 * Best time to order, price predictions, heat maps, earnings goals
 */

import { useState, useEffect, useCallback } from 'react';
import type {
  DemandPrediction,
  BestTimeToOrder,
  PriceCalendar,
  LockedPricing,
  HeatMapZone,
  EarningsGoal,
  WorkScheduleSuggestion,
  PrimeTimeAlert,
  DemandLevel,
} from '../../../types/driver-tier4';

const STORAGE_KEY_LOCKED_PRICES = 'portal_locked_prices';
const STORAGE_KEY_EARNINGS_GOALS = 'portal_earnings_goals';

// Demand patterns by hour (0-23)
const DEMAND_PATTERNS = {
  weekday: [2, 2, 1, 1, 1, 2, 3, 4, 4, 3, 3, 4, 5, 4, 3, 3, 4, 5, 5, 4, 3, 3, 2, 2],
  weekend: [2, 1, 1, 1, 1, 1, 2, 3, 3, 4, 5, 5, 5, 5, 4, 4, 4, 4, 5, 4, 3, 3, 2, 2],
};

const getDemandLevel = (value: number): DemandLevel => {
  if (value === 1) return 'very-low';
  if (value === 2) return 'low';
  if (value === 3) return 'medium';
  if (value === 4) return 'high';
  return 'very-high';
};

const getSurgeMultiplier = (level: DemandLevel): number => {
  const multipliers = {
    'very-low': 0.8,
    low: 0.9,
    medium: 1.0,
    high: 1.3,
    'very-high': 1.8,
  };
  return multipliers[level];
};

export function useDemandForecast() {
  const [lockedPrices, setLockedPrices] = useState<LockedPricing[]>([]);
  const [earningsGoals, setEarningsGoals] = useState<EarningsGoal[]>([]);
  const [primeTimeAlerts, setPrimeTimeAlerts] = useState<PrimeTimeAlert[]>([]);

  // Load saved data
  useEffect(() => {
    try {
      const savedPrices = localStorage.getItem(STORAGE_KEY_LOCKED_PRICES);
      if (savedPrices) {
        setLockedPrices(JSON.parse(savedPrices));
      }

      const savedGoals = localStorage.getItem(STORAGE_KEY_EARNINGS_GOALS);
      if (savedGoals) {
        setEarningsGoals(JSON.parse(savedGoals));
      }
    } catch (error) {
      console.error('Error loading demand forecast data:', error);
    }
  }, []);

  // Save data
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LOCKED_PRICES, JSON.stringify(lockedPrices));
    } catch (error) {
      console.error('Error saving locked prices:', error);
    }
  }, [lockedPrices]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_EARNINGS_GOALS, JSON.stringify(earningsGoals));
    } catch (error) {
      console.error('Error saving earnings goals:', error);
    }
  }, [earningsGoals]);

  /**
   * Get demand predictions for next 24 hours
   */
  const getDemandPredictions = useCallback((date: Date = new Date()): DemandPrediction[] => {
    const predictions: DemandPrediction[] = [];
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const pattern = isWeekend ? DEMAND_PATTERNS.weekend : DEMAND_PATTERNS.weekday;

    for (let hour = 0; hour < 24; hour++) {
      const demandValue = pattern[hour];
      const demandLevel = getDemandLevel(demandValue);
      const surgeMultiplier = getSurgeMultiplier(demandLevel);

      predictions.push({
        hour,
        day: date.toLocaleDateString('en-US', { weekday: 'long' }),
        date: date.toISOString(),
        demandLevel,
        surgeMultiplier,
        estimatedWaitTime: demandValue === 5 ? 15 : demandValue === 4 ? 8 : 5,
        driverAvailability: 100 - demandValue * 15,
        confidence: 85 + Math.floor(Math.random() * 10),
      });
    }

    return predictions;
  }, []);

  /**
   * Get best time to order recommendations
   */
  const getBestTimeToOrder = useCallback((basePrice: number = 25): BestTimeToOrder => {
    const predictions = getDemandPredictions();
    const currentHour = new Date().getHours();

    // Find times with lowest demand in next 12 hours
    const upcomingPredictions = predictions.filter(
      (p) => p.hour >= currentHour && p.hour < currentHour + 12
    );

    const bestTime = upcomingPredictions.reduce((best, current) =>
      current.surgeMultiplier < best.surgeMultiplier ? current : best
    );

    const currentDemand = predictions[currentHour];
    const savingsPercent = ((currentDemand.surgeMultiplier - bestTime.surgeMultiplier) / currentDemand.surgeMultiplier) * 100;
    const savingsAmount = basePrice * (currentDemand.surgeMultiplier - bestTime.surgeMultiplier);

    // Get alternative times
    const alternatives = upcomingPredictions
      .filter((p) => p.hour !== bestTime.hour)
      .sort((a, b) => a.surgeMultiplier - b.surgeMultiplier)
      .slice(0, 3)
      .map((p) => ({
        time: new Date(new Date().setHours(p.hour, 0, 0, 0)).toISOString(),
        price: Math.round(basePrice * p.surgeMultiplier * 100) / 100,
        demandLevel: p.demandLevel,
      }));

    return {
      recommendedTime: new Date(new Date().setHours(bestTime.hour, 0, 0, 0)).toISOString(),
      reason: `${savingsPercent.toFixed(0)}% lower demand expected`,
      savingsPercent: Math.round(savingsPercent),
      savingsAmount: Math.round(savingsAmount * 100) / 100,
      demandLevel: bestTime.demandLevel,
      estimatedPrice: Math.round(basePrice * bestTime.surgeMultiplier * 100) / 100,
      alternativeTimes: alternatives,
    };
  }, [getDemandPredictions]);

  /**
   * Generate price calendar for next 7 days
   */
  const getPriceCalendar = useCallback((basePrice: number = 25): PriceCalendar[] => {
    const calendar: PriceCalendar[] = [];
    const today = new Date();

    for (let day = 0; day < 7; day++) {
      const date = new Date(today);
      date.setDate(date.getDate() + day);

      const predictions = getDemandPredictions(date);

      calendar.push({
        date: date.toISOString(),
        predictions: predictions.map((p) => ({
          hour: p.hour,
          price: Math.round(basePrice * p.surgeMultiplier * 100) / 100,
          demandLevel: p.demandLevel,
          surgeMultiplier: p.surgeMultiplier,
        })),
      });
    }

    return calendar;
  }, [getDemandPredictions]);

  /**
   * Lock in current price for future use
   */
  const lockPrice = useCallback(
    (
      serviceType: 'package' | 'ride' | 'food',
      price: number,
      pickup: string,
      dropoff: string,
      validHours: number = 24
    ): LockedPricing => {
      const currentHour = new Date().getHours();
      const predictions = getDemandPredictions();
      const currentDemand = predictions[currentHour];
      const marketPrice = price * currentDemand.surgeMultiplier;

      const locked: LockedPricing = {
        id: `locked-${Date.now()}`,
        userId: 'current-user',
        serviceType,
        lockedPrice: price,
        marketPrice: Math.round(marketPrice * 100) / 100,
        savings: Math.round((marketPrice - price) * 100) / 100,
        validUntil: new Date(Date.now() + validHours * 60 * 60 * 1000).toISOString(),
        route: { pickup, dropoff },
        status: 'active',
        bookedAt: new Date().toISOString(),
      };

      setLockedPrices((prev) => [locked, ...prev]);
      return locked;
    },
    [getDemandPredictions]
  );

  /**
   * Use a locked price
   */
  const useLockedPrice = useCallback((id: string) => {
    setLockedPrices((prev) =>
      prev.map((lp) => (lp.id === id ? { ...lp, status: 'used' as const } : lp))
    );
  }, []);

  /**
   * Generate heat map zones with demand predictions
   */
  const getHeatMapZones = useCallback((): HeatMapZone[] => {
    const zones: HeatMapZone[] = [
      {
        id: 'zone-downtown',
        name: 'Downtown',
        lat: 37.7749,
        lng: -122.4194,
        radius: 2,
        demandLevel: 'very-high',
        activeOrders: 45,
        availableDrivers: 12,
        averageEarnings: 42,
        surgeMultiplier: 1.8,
        peakHours: [7, 8, 9, 17, 18, 19],
        color: '#ef4444',
      },
      {
        id: 'zone-financial',
        name: 'Financial District',
        lat: 37.7946,
        lng: -122.3999,
        radius: 1.5,
        demandLevel: 'high',
        activeOrders: 32,
        availableDrivers: 15,
        averageEarnings: 38,
        surgeMultiplier: 1.5,
        peakHours: [12, 13, 17, 18],
        color: '#f59e0b',
      },
      {
        id: 'zone-marina',
        name: 'Marina District',
        lat: 37.8031,
        lng: -122.4363,
        radius: 2,
        demandLevel: 'medium',
        activeOrders: 18,
        availableDrivers: 20,
        averageEarnings: 28,
        surgeMultiplier: 1.2,
        peakHours: [11, 12, 18, 19, 20],
        color: '#fbbf24',
      },
      {
        id: 'zone-sunset',
        name: 'Sunset District',
        lat: 37.7544,
        lng: -122.4947,
        radius: 2.5,
        demandLevel: 'low',
        activeOrders: 8,
        availableDrivers: 25,
        averageEarnings: 22,
        surgeMultiplier: 1.0,
        peakHours: [18, 19],
        color: '#84cc16',
      },
      {
        id: 'zone-mission',
        name: 'Mission District',
        lat: 37.7599,
        lng: -122.4148,
        radius: 2,
        demandLevel: 'high',
        activeOrders: 28,
        availableDrivers: 18,
        averageEarnings: 35,
        surgeMultiplier: 1.4,
        peakHours: [12, 13, 18, 19, 20, 21],
        color: '#f59e0b',
      },
    ];

    return zones;
  }, []);

  /**
   * Set earnings goal and get suggestions
   */
  const setEarningsGoal = useCallback(
    (dailyGoal: number, currentEarnings: number = 0, hoursWorked: number = 0): EarningsGoal => {
      const zones = getHeatMapZones();
      const hourlyRate = hoursWorked > 0 ? currentEarnings / hoursWorked : 30;
      const remaining = dailyGoal - currentEarnings;
      const suggestedHours = remaining / hourlyRate;

      // Suggest best zones
      const topZones = zones
        .sort((a, b) => b.averageEarnings - a.averageEarnings)
        .slice(0, 3)
        .map((z) => z.id);

      const goal: EarningsGoal = {
        id: `goal-${Date.now()}`,
        dailyGoal,
        currentEarnings,
        hoursWorked,
        hourlyRate: Math.round(hourlyRate * 100) / 100,
        suggestedHours: Math.round(suggestedHours * 10) / 10,
        suggestedZones: topZones,
        estimatedTimeToGoal: Math.round(suggestedHours * 60),
        probability: remaining <= 0 ? 100 : Math.min(95, Math.max(60, 100 - remaining / 2)),
      };

      setEarningsGoals((prev) => [goal, ...prev.slice(0, 9)]);
      return goal;
    },
    [getHeatMapZones]
  );

  /**
   * Get work schedule suggestions based on demand
   */
  const getScheduleSuggestions = useCallback((targetEarnings: number): WorkScheduleSuggestion => {
    const zones = getHeatMapZones();
    const today = new Date();
    const predictions = getDemandPredictions();

    // Find peak hours
    const peakHours = predictions
      .filter((p) => p.demandLevel === 'very-high' || p.demandLevel === 'high')
      .map((p) => p.hour);

    // Create shift suggestions
    const shifts = [];

    // Morning shift (if peak)
    if (peakHours.some((h) => h >= 7 && h <= 9)) {
      const zone = zones.find((z) => z.peakHours.includes(8));
      if (zone) {
        shifts.push({
          startTime: '07:00',
          endTime: '10:00',
          zone: zone.name,
          estimatedEarnings: zone.averageEarnings * 3,
          demandLevel: 'very-high' as DemandLevel,
          reason: 'Morning rush hour - high demand',
        });
      }
    }

    // Lunch shift
    if (peakHours.some((h) => h >= 11 && h <= 14)) {
      const zone = zones.find((z) => z.peakHours.includes(12));
      if (zone) {
        shifts.push({
          startTime: '11:00',
          endTime: '14:00',
          zone: zone.name,
          estimatedEarnings: zone.averageEarnings * 3,
          demandLevel: 'high' as DemandLevel,
          reason: 'Lunch rush - food delivery peak',
        });
      }
    }

    // Evening shift
    if (peakHours.some((h) => h >= 17 && h <= 20)) {
      const zone = zones.find((z) => z.peakHours.includes(18));
      if (zone) {
        shifts.push({
          startTime: '17:00',
          endTime: '20:00',
          zone: zone.name,
          estimatedEarnings: zone.averageEarnings * 3,
          demandLevel: 'very-high' as DemandLevel,
          reason: 'Evening rush hour - highest demand',
        });
      }
    }

    const totalEstimated = shifts.reduce((sum, s) => sum + s.estimatedEarnings, 0);

    return {
      id: `schedule-${Date.now()}`,
      date: today.toISOString(),
      shifts,
      totalEstimatedEarnings: Math.round(totalEstimated * 100) / 100,
      basedOn: 'predicted',
    };
  }, [getHeatMapZones, getDemandPredictions]);

  /**
   * Generate prime time alerts
   */
  const generatePrimeTimeAlerts = useCallback((): PrimeTimeAlert[] => {
    const zones = getHeatMapZones();
    const predictions = getDemandPredictions();
    const currentHour = new Date().getHours();
    const alerts: PrimeTimeAlert[] = [];

    // Find upcoming prime times (next 4 hours)
    for (let i = 0; i < 4; i++) {
      const hour = (currentHour + i) % 24;
      const prediction = predictions[hour];

      if (prediction.demandLevel === 'very-high' || prediction.demandLevel === 'high') {
        const zone = zones.find((z) => z.peakHours.includes(hour));
        if (zone) {
          alerts.push({
            id: `prime-${Date.now()}-${i}`,
            zone: zone.name,
            startTime: new Date(new Date().setHours(hour, 0, 0, 0)).toISOString(),
            endTime: new Date(new Date().setHours(hour + 1, 0, 0, 0)).toISOString(),
            surgeMultiplier: zone.surgeMultiplier,
            estimatedEarnings: zone.averageEarnings * zone.surgeMultiplier,
            reason:
              hour >= 7 && hour <= 9
                ? 'Morning rush hour'
                : hour >= 12 && hour <= 14
                ? 'Lunch rush'
                : 'Evening rush hour',
            notificationSent: false,
            createdAt: new Date().toISOString(),
          });
        }
      }
    }

    setPrimeTimeAlerts(alerts);
    return alerts;
  }, [getHeatMapZones, getDemandPredictions]);

  return {
    lockedPrices,
    earningsGoals,
    primeTimeAlerts,
    getDemandPredictions,
    getBestTimeToOrder,
    getPriceCalendar,
    lockPrice,
    useLockedPrice,
    getHeatMapZones,
    setEarningsGoal,
    getScheduleSuggestions,
    generatePrimeTimeAlerts,
  };
}
