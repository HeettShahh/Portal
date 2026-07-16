/**
 * TIER 4: Smart Package Matching Hook
 * Auto-match packages, batching algorithm, add-a-stop feature
 */

import { useState, useEffect, useCallback } from 'react';
import type {
  PackageMatch,
  BatchDelivery,
  AddStopOpportunity,
  MatchingAlgorithmResult,
  MatchQuality,
} from '../../../types/driver-tier4';

const STORAGE_KEY = 'portal_package_matches';

interface DeliveryData {
  id: string;
  pickup: { address: string; lat: number; lng: number };
  dropoff: { address: string; lat: number; lng: number };
  payment: number;
  priority: 'low' | 'medium' | 'high';
}

export function usePackageMatching() {
  const [matches, setMatches] = useState<PackageMatch[]>([]);
  const [batches, setBatches] = useState<BatchDelivery[]>([]);
  const [addStops, setAddStops] = useState<AddStopOpportunity[]>([]);

  // Load saved matches
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        setMatches(data.matches || []);
        setBatches(data.batches || []);
        setAddStops(data.addStops || []);
      }
    } catch (error) {
      console.error('Error loading package matches:', error);
    }
  }, []);

  // Save matches
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ matches, batches, addStops }));
    } catch (error) {
      console.error('Error saving package matches:', error);
    }
  }, [matches, batches, addStops]);

  /**
   * Calculate distance between two coordinates
   */
  const calculateDistance = (
    lat1: number,
    lng1: number,
    lat2: number,
    lng2: number
  ): number => {
    const latDiff = Math.abs(lat1 - lat2);
    const lngDiff = Math.abs(lng1 - lng2);
    return Math.sqrt(latDiff * latDiff + lngDiff * lngDiff) * 69; // Rough miles
  };

  /**
   * Check if two deliveries are a good match
   */
  const checkMatch = (
    delivery1: DeliveryData,
    delivery2: DeliveryData,
    currentLocation?: { lat: number; lng: number }
  ): { isMatch: boolean; quality: MatchQuality; reason: string; savings: any } | null => {
    // Check if pickups are close
    const pickupDistance = calculateDistance(
      delivery1.pickup.lat,
      delivery1.pickup.lng,
      delivery2.pickup.lat,
      delivery2.pickup.lng
    );

    // Check if dropoffs are close or on the way
    const dropoffDistance = calculateDistance(
      delivery1.dropoff.lat,
      delivery1.dropoff.lng,
      delivery2.dropoff.lat,
      delivery2.dropoff.lng
    );

    const isPickupClose = pickupDistance < 1.0; // Within 1 mile
    const isDropoffClose = dropoffDistance < 2.0; // Within 2 miles

    if (!isPickupClose && !isDropoffClose) {
      return null;
    }

    // Calculate savings
    const separateDistance =
      calculateDistance(
        currentLocation?.lat || delivery1.pickup.lat,
        currentLocation?.lng || delivery1.pickup.lng,
        delivery1.pickup.lat,
        delivery1.pickup.lng
      ) +
      calculateDistance(
        delivery1.pickup.lat,
        delivery1.pickup.lng,
        delivery1.dropoff.lat,
        delivery1.dropoff.lng
      ) +
      calculateDistance(
        delivery1.dropoff.lat,
        delivery1.dropoff.lng,
        delivery2.pickup.lat,
        delivery2.pickup.lng
      ) +
      calculateDistance(
        delivery2.pickup.lat,
        delivery2.pickup.lng,
        delivery2.dropoff.lat,
        delivery2.dropoff.lng
      );

    const combinedDistance =
      calculateDistance(
        currentLocation?.lat || delivery1.pickup.lat,
        currentLocation?.lng || delivery1.pickup.lng,
        delivery1.pickup.lat,
        delivery1.pickup.lng
      ) +
      calculateDistance(
        delivery1.pickup.lat,
        delivery1.pickup.lng,
        delivery2.pickup.lat,
        delivery2.pickup.lng
      ) +
      calculateDistance(
        delivery2.pickup.lat,
        delivery2.pickup.lng,
        delivery1.dropoff.lat,
        delivery1.dropoff.lng
      ) +
      calculateDistance(
        delivery1.dropoff.lat,
        delivery1.dropoff.lng,
        delivery2.dropoff.lat,
        delivery2.dropoff.lng
      );

    const distanceSaved = separateDistance - combinedDistance;
    const timeSaved = (distanceSaved / 30) * 60; // 30 mph average
    const fuelSaved = distanceSaved / 25; // 25 mpg
    const moneySaved = fuelSaved * 3.5; // $3.50/gallon

    let quality: MatchQuality = 'fair';
    let reason = 'Deliveries can be combined';

    if (isPickupClose && isDropoffClose) {
      quality = 'perfect';
      reason = 'Both pickups and dropoffs are nearby - perfect match!';
    } else if (isPickupClose) {
      quality = 'good';
      reason = 'Pickups are close together';
    } else if (isDropoffClose) {
      quality = 'good';
      reason = 'Dropoffs are in same area';
    }

    return {
      isMatch: distanceSaved > 0.5, // At least 0.5 miles saved
      quality,
      reason,
      savings: {
        distance: Math.round(distanceSaved * 10) / 10,
        time: Math.round(timeSaved),
        fuel: Math.round(fuelSaved * 100) / 100,
        money: Math.round(moneySaved * 100) / 100,
      },
    };
  };

  /**
   * Find matches for available deliveries
   */
  const findMatches = useCallback(
    (
      driverId: string,
      availableDeliveries: DeliveryData[],
      currentLocation?: { lat: number; lng: number }
    ): PackageMatch[] => {
      const foundMatches: PackageMatch[] = [];

      for (let i = 0; i < availableDeliveries.length; i++) {
        for (let j = i + 1; j < availableDeliveries.length; j++) {
          const matchResult = checkMatch(
            availableDeliveries[i],
            availableDeliveries[j],
            currentLocation
          );

          if (matchResult?.isMatch) {
            const bonusEarnings = matchResult.savings.money * 2; // 2x savings as bonus

            foundMatches.push({
              id: `match-${Date.now()}-${i}-${j}`,
              driverId,
              deliveryIds: [availableDeliveries[i].id, availableDeliveries[j].id],
              matchQuality: matchResult.quality,
              reason: matchResult.reason,
              savings: matchResult.savings,
              bonusEarnings: Math.round(bonusEarnings * 100) / 100,
              expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(), // 30 min
              accepted: false,
            });
          }
        }
      }

      setMatches(foundMatches);
      return foundMatches;
    },
    []
  );

  /**
   * Create batch deliveries from multiple packages
   */
  const createBatch = useCallback((driverId: string, deliveries: DeliveryData[]): BatchDelivery => {
    // Sort deliveries by proximity (simple nearest neighbor)
    const sorted = [...deliveries];
    for (let i = 0; i < sorted.length - 1; i++) {
      let nearestIndex = i + 1;
      let minDistance = calculateDistance(
        sorted[i].dropoff.lat,
        sorted[i].dropoff.lng,
        sorted[i + 1].pickup.lat,
        sorted[i + 1].pickup.lng
      );

      for (let j = i + 2; j < sorted.length; j++) {
        const distance = calculateDistance(
          sorted[i].dropoff.lat,
          sorted[i].dropoff.lng,
          sorted[j].pickup.lat,
          sorted[j].pickup.lng
        );
        if (distance < minDistance) {
          minDistance = distance;
          nearestIndex = j;
        }
      }

      if (nearestIndex !== i + 1) {
        [sorted[i + 1], sorted[nearestIndex]] = [sorted[nearestIndex], sorted[i + 1]];
      }
    }

    const totalPayment = sorted.reduce((sum, d) => sum + d.payment, 0);
    const batchBonus = sorted.length >= 3 ? 10 : sorted.length === 2 ? 5 : 0;
    const totalDistance = sorted.reduce((sum, d, index) => {
      if (index === 0) return sum;
      return (
        sum +
        calculateDistance(
          sorted[index - 1].dropoff.lat,
          sorted[index - 1].dropoff.lng,
          sorted[index].pickup.lat,
          sorted[index].pickup.lng
        )
      );
    }, 0);

    const estimatedTime = Math.round((totalDistance / 30) * 60 + sorted.length * 5); // 5 min per stop
    const efficiency = Math.min(100, Math.round((sorted.length / estimatedTime) * 100 * 10));

    const batch: BatchDelivery = {
      id: `batch-${Date.now()}`,
      packages: sorted.map((d) => ({
        deliveryId: d.id,
        pickup: d.pickup,
        dropoff: d.dropoff,
        payment: d.payment,
        priority: d.priority,
      })),
      optimizedRoute: {
        id: `route-${Date.now()}`,
        stops: [],
        totalDistance,
        totalTime: estimatedTime,
        totalFuel: totalDistance / 25,
        totalCost: (totalDistance / 25) * 3.5,
        optimizationType: 'fastest',
        trafficAvoided: false,
        weatherConsidered: false,
        createdAt: new Date().toISOString(),
      },
      totalPayment: Math.round(totalPayment * 100) / 100,
      batchBonus,
      efficiency,
      estimatedTime,
      status: 'pending',
    };

    setBatches((prev) => [batch, ...prev]);
    return batch;
  }, []);

  /**
   * Find add-a-stop opportunities for active delivery
   */
  const findAddStopOpportunities = useCallback(
    (
      activeDeliveryId: string,
      currentRoute: { pickup: any; dropoff: any },
      availableDeliveries: DeliveryData[]
    ): AddStopOpportunity[] => {
      const opportunities: AddStopOpportunity[] = [];

      const routeDistance = calculateDistance(
        currentRoute.pickup.lat,
        currentRoute.pickup.lng,
        currentRoute.dropoff.lat,
        currentRoute.dropoff.lng
      );

      availableDeliveries.forEach((delivery) => {
        // Check if delivery is on the way
        const detourDistance =
          calculateDistance(
            currentRoute.pickup.lat,
            currentRoute.pickup.lng,
            delivery.pickup.lat,
            delivery.pickup.lng
          ) +
          calculateDistance(
            delivery.pickup.lat,
            delivery.pickup.lng,
            delivery.dropoff.lat,
            delivery.dropoff.lng
          ) +
          calculateDistance(
            delivery.dropoff.lat,
            delivery.dropoff.lng,
            currentRoute.dropoff.lat,
            currentRoute.dropoff.lng
          );

        const deviation = ((detourDistance - routeDistance) / routeDistance) * 100;

        // Only suggest if deviation is less than 30%
        if (deviation < 30) {
          const extraTime = ((detourDistance - routeDistance) / 30) * 60;
          const bonusAmount = delivery.payment * 0.5 + (30 - deviation) * 0.2; // Bonus based on efficiency

          opportunities.push({
            id: `addstop-${Date.now()}-${delivery.id}`,
            originalDeliveryId: activeDeliveryId,
            additionalDeliveryId: delivery.id,
            additionalPickup: delivery.pickup.address,
            additionalDropoff: delivery.dropoff.address,
            bonusAmount: Math.round(bonusAmount * 100) / 100,
            extraDistance: Math.round((detourDistance - routeDistance) * 10) / 10,
            extraTime: Math.round(extraTime),
            onRouteDeviation: Math.round(deviation),
            expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(), // 15 min
            accepted: false,
          });
        }
      });

      // Sort by lowest deviation (best opportunities first)
      opportunities.sort((a, b) => a.onRouteDeviation - b.onRouteDeviation);

      setAddStops(opportunities);
      return opportunities;
    },
    []
  );

  /**
   * Accept a match
   */
  const acceptMatch = useCallback((matchId: string) => {
    setMatches((prev) =>
      prev.map((m) => (m.id === matchId ? { ...m, accepted: true } : m))
    );
  }, []);

  /**
   * Accept a batch
   */
  const acceptBatch = useCallback((batchId: string) => {
    setBatches((prev) =>
      prev.map((b) => (b.id === batchId ? { ...b, status: 'accepted' as const } : b))
    );
  }, []);

  /**
   * Accept add-a-stop opportunity
   */
  const acceptAddStop = useCallback((opportunityId: string) => {
    setAddStops((prev) =>
      prev.map((a) => (a.id === opportunityId ? { ...a, accepted: true } : a))
    );
  }, []);

  /**
   * Run matching algorithm and get all results
   */
  const runMatchingAlgorithm = useCallback(
    (
      driverId: string,
      availableDeliveries: DeliveryData[],
      activeDelivery?: { id: string; route: any },
      currentLocation?: { lat: number; lng: number }
    ): MatchingAlgorithmResult => {
      // Find matches
      const foundMatches = findMatches(driverId, availableDeliveries, currentLocation);

      // Create batches (try to batch 2-4 deliveries)
      const foundBatches: BatchDelivery[] = [];
      if (availableDeliveries.length >= 2) {
        // Try different batch sizes
        for (let size = Math.min(4, availableDeliveries.length); size >= 2; size--) {
          const batch = createBatch(driverId, availableDeliveries.slice(0, size));
          if (batch.efficiency > 50) {
            foundBatches.push(batch);
            break;
          }
        }
      }

      // Find add-stop opportunities
      let foundAddStops: AddStopOpportunity[] = [];
      if (activeDelivery) {
        foundAddStops = findAddStopOpportunities(
          activeDelivery.id,
          activeDelivery.route,
          availableDeliveries
        );
      }

      const totalPotentialEarnings =
        foundMatches.reduce((sum, m) => sum + m.bonusEarnings, 0) +
        foundBatches.reduce((sum, b) => sum + b.batchBonus, 0) +
        foundAddStops.reduce((sum, a) => sum + a.bonusAmount, 0);

      const totalPotentialSavings = foundMatches.reduce(
        (sum, m) => sum + m.savings.money,
        0
      );

      const efficiency =
        availableDeliveries.length > 0
          ? Math.round(
              ((foundMatches.length * 2 + foundBatches.length + foundAddStops.length) /
                availableDeliveries.length) *
                100
            )
          : 0;

      return {
        matches: foundMatches,
        batches: foundBatches,
        addStops: foundAddStops,
        totalPotentialEarnings: Math.round(totalPotentialEarnings * 100) / 100,
        totalPotentialSavings: Math.round(totalPotentialSavings * 100) / 100,
        efficiency: Math.min(100, efficiency),
        processedAt: new Date().toISOString(),
      };
    },
    [findMatches, createBatch, findAddStopOpportunities]
  );

  /**
   * Get matching statistics
   */
  const getMatchingStats = useCallback(() => {
    const acceptedMatches = matches.filter((m) => m.accepted).length;
    const completedBatches = batches.filter((b) => b.status === 'completed').length;
    const acceptedAddStops = addStops.filter((a) => a.accepted).length;

    const totalBonusEarnings =
      matches.filter((m) => m.accepted).reduce((sum, m) => sum + m.bonusEarnings, 0) +
      batches.filter((b) => b.status === 'completed').reduce((sum, b) => sum + b.batchBonus, 0) +
      addStops.filter((a) => a.accepted).reduce((sum, a) => sum + a.bonusAmount, 0);

    const efficiencyGain = matches
      .filter((m) => m.accepted)
      .reduce((sum, m) => sum + m.savings.distance, 0);

    return {
      matchesAccepted: acceptedMatches,
      batchesCompleted: completedBatches,
      addStopsCompleted: acceptedAddStops,
      bonusEarnings: Math.round(totalBonusEarnings * 100) / 100,
      efficiencyGain: Math.round(efficiencyGain * 10) / 10,
    };
  }, [matches, batches, addStops]);

  return {
    matches,
    batches,
    addStops,
    findMatches,
    createBatch,
    findAddStopOpportunities,
    acceptMatch,
    acceptBatch,
    acceptAddStop,
    runMatchingAlgorithm,
    getMatchingStats,
  };
}
