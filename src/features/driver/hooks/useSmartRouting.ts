/**
 * TIER 4: AI-Powered Smart Routing Hook
 * Multi-stop optimization, traffic prediction, weather routing, parking suggestions
 */

/**
 * @fileoverview useSmartRouting Hook (Tier 4)
 * * Provides advanced, AI-powered routing capabilities for top-tier drivers. 
 * This hook manages the state and logic for multi-stop route optimization 
 * (using a nearest-neighbor approach with time windows), simulated real-time 
 * traffic and weather predictions, parking spot suggestions, and eco-friendly 
 * route comparisons. 
 * * Features & Data Persistence:
 * - Calculates complex route metrics (distance, time, fuel, CO2 emissions, costs).
 * - Automatically saves and retrieves generated routes using `localStorage` ('portal_smart_routing').
 * * Dependencies & Links:
 * - Framework: React (`useState`, `useEffect`, `useCallback`).
 * - Typing: Strictly typed using Tier 4 specific interfaces from `../../../types/driver-tier4`.
 */

import { useState, useEffect, useCallback } from 'react';
import type {
  RouteStop,
  OptimizedRoute,
  TrafficPrediction,
  WeatherAlert,
  ParkingSpot,
  EcoRoute,
  RouteOptimizationType,
  WeatherCondition,
  TrafficLevel,
} from '../../../types/driver-tier4';

const STORAGE_KEY = 'portal_smart_routing';

// Simulated traffic and weather data
const getTrafficLevel = (hour: number): TrafficLevel => {
  if (hour >= 7 && hour <= 9) return 'heavy'; // Morning rush
  if (hour >= 16 && hour <= 18) return 'severe'; // Evening rush
  if (hour >= 12 && hour <= 14) return 'moderate'; // Lunch
  return 'light';
};

const getWeatherCondition = (): WeatherCondition => {
  const conditions: WeatherCondition[] = ['clear', 'rain', 'fog'];
  return conditions[Math.floor(Math.random() * conditions.length)];
};

export function useSmartRouting() {
  const [optimizedRoutes, setOptimizedRoutes] = useState<OptimizedRoute[]>([]);
  const [trafficPredictions, setTrafficPredictions] = useState<TrafficPrediction[]>([]);
  const [weatherAlerts, setWeatherAlerts] = useState<WeatherAlert[]>([]);
  const [parkingSpots, setParkingSpots] = useState<ParkingSpot[]>([]);
  const [loading, setLoading] = useState(false);

  // Load saved routes
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setOptimizedRoutes(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Error loading smart routing data:', error);
    }
  }, []);

  // Save routes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(optimizedRoutes));
    } catch (error) {
      console.error('Error saving smart routing data:', error);
    }
  }, [optimizedRoutes]);

  /**
   * Optimize route using AI algorithm
   * Uses nearest neighbor with time windows and priority
   */
  const optimizeRoute = useCallback(
    (stops: RouteStop[], type: RouteOptimizationType = 'fastest'): OptimizedRoute => {
      setLoading(true);

      // Sort by priority first
      const sortedStops = [...stops].sort((a, b) => {
        const priorityWeight = { high: 3, medium: 2, low: 1 };
        return priorityWeight[b.priority] - priorityWeight[a.priority];
      });

      // Apply optimization algorithm
      const optimized = [...sortedStops];
      
      // Nearest neighbor algorithm with time windows
      for (let i = 0; i < optimized.length - 1; i++) {
        let nearestIndex = i + 1;
        let minDistance = calculateDistance(optimized[i], optimized[i + 1]);

        for (let j = i + 2; j < optimized.length; j++) {
          const distance = calculateDistance(optimized[i], optimized[j]);
          if (distance < minDistance && checkTimeWindow(optimized[j])) {
            minDistance = distance;
            nearestIndex = j;
          }
        }

        // Swap if we found a better stop
        if (nearestIndex !== i + 1) {
          [optimized[i + 1], optimized[nearestIndex]] = [optimized[nearestIndex], optimized[i + 1]];
        }
      }

      // Calculate route metrics
      const totalDistance = calculateTotalDistance(optimized);
      const totalTime = calculateTotalTime(optimized, type);
      const totalFuel = totalDistance / 25; // Assume 25 MPG
      const currentHour = new Date().getHours();
      const trafficLevel = getTrafficLevel(currentHour);
      const trafficAvoided = type === 'avoid-traffic' && trafficLevel !== 'light';

      const route: OptimizedRoute = {
        id: `route-${Date.now()}`,
        stops: optimized,
        totalDistance,
        totalTime,
        totalFuel,
        totalCost: totalFuel * 3.5, // $3.50 per gallon
        optimizationType: type,
        trafficAvoided,
        weatherConsidered: true,
        createdAt: new Date().toISOString(),
      };

      // Add CO2 savings for eco routes
      if (type === 'eco-friendly') {
        const standardFuel = totalDistance / 20; // Standard route
        route.co2Saved = (standardFuel - totalFuel) * 19.6; // 19.6 lbs CO2 per gallon
      }

      setOptimizedRoutes((prev) => [route, ...prev.slice(0, 9)]); // Keep last 10
      setLoading(false);

      return route;
    },
    []
  );

  /**
   * Calculate distance between two stops (simplified)
   */
  const calculateDistance = (stop1: RouteStop, stop2: RouteStop): number => {
    const latDiff = Math.abs(stop1.lat - stop2.lat);
    const lngDiff = Math.abs(stop1.lng - stop2.lng);
    return Math.sqrt(latDiff * latDiff + lngDiff * lngDiff) * 69; // Rough miles conversion
  };

  /**
   * Calculate total route distance
   */
  const calculateTotalDistance = (stops: RouteStop[]): number => {
    let total = 0;
    for (let i = 0; i < stops.length - 1; i++) {
      total += calculateDistance(stops[i], stops[i + 1]);
    }
    return Math.round(total * 10) / 10;
  };

  /**
   * Calculate total route time considering traffic and weather
   */
  const calculateTotalTime = (stops: RouteStop[], type: RouteOptimizationType): number => {
    const distance = calculateTotalDistance(stops);
    let baseTime = (distance / 30) * 60; // 30 MPH average, convert to minutes

    const currentHour = new Date().getHours();
    const trafficLevel = getTrafficLevel(currentHour);
    const weather = getWeatherCondition();

    // Apply traffic multiplier
    const trafficMultipliers: Record<TrafficLevel, number> = {
      light: 1.0,
      moderate: 1.2,
      heavy: 1.5,
      severe: 2.0,
    };

    // Apply weather multiplier
    const weatherMultipliers: Record<WeatherCondition, number> = {
      clear: 1.0,
      rain: 1.1,
      fog: 1.2,
      snow: 1.4,
      storm: 1.5,
    };

    let multiplier = trafficMultipliers[trafficLevel] * weatherMultipliers[weather];

    // Reduce multiplier for traffic avoidance
    if (type === 'avoid-traffic') {
      multiplier *= 0.8;
    }

    // Eco routes might take slightly longer
    if (type === 'eco-friendly') {
      multiplier *= 1.1;
    }

    return Math.round(baseTime * multiplier);
  };

  /**
   * Check if stop is within time window
   */
  const checkTimeWindow = (stop: RouteStop): boolean => {
    if (!stop.timeWindow) return true;

    const now = new Date();
    const start = new Date(stop.timeWindow.start);
    const end = new Date(stop.timeWindow.end);

    return now >= start && now <= end;
  };

  /**
   * Get traffic predictions for route
   */
  const getTrafficPredictions = useCallback((route: OptimizedRoute): TrafficPrediction[] => {
    const predictions: TrafficPrediction[] = [];
    const currentHour = new Date().getHours();

    route.stops.forEach((stop, index) => {
      if (index < route.stops.length - 1) {
        const nextStop = route.stops[index + 1];
        const estimatedArrival = currentHour + Math.floor(stop.estimatedTime / 60);
        const currentLevel = getTrafficLevel(currentHour);
        const predictedLevel = getTrafficLevel(estimatedArrival);

        predictions.push({
          segmentId: `segment-${stop.id}-${nextStop.id}`,
          roadName: `Route to ${nextStop.address.split(',')[0]}`,
          currentLevel,
          predictedLevel,
          predictedTime: new Date(Date.now() + stop.estimatedTime * 60000).toISOString(),
          delayMinutes: predictedLevel === 'severe' ? 15 : predictedLevel === 'heavy' ? 10 : 0,
          alternativeAvailable: predictedLevel === 'severe' || predictedLevel === 'heavy',
        });
      }
    });

    setTrafficPredictions(predictions);
    return predictions;
  }, []);

  /**
   * Get weather alerts
   */
  const getWeatherAlerts = useCallback((): WeatherAlert[] => {
    const condition = getWeatherCondition();
    const alerts: WeatherAlert[] = [];

    if (condition === 'rain' || condition === 'fog' || condition === 'storm') {
      alerts.push({
        id: `weather-${Date.now()}`,
        condition,
        severity: condition === 'storm' ? 'high' : condition === 'rain' ? 'medium' : 'low',
        affectedAreas: ['Downtown', 'Highway 101', 'Route 5'],
        routeImpact: condition === 'storm' ? 'severe' : 'moderate',
        recommendation:
          condition === 'storm'
            ? 'Consider delaying deliveries or using alternative routes'
            : 'Drive carefully and allow extra time',
        validUntil: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
      });
    }

    setWeatherAlerts(alerts);
    return alerts;
  }, []);

  /**
   * Find nearby parking spots
   */
  const findParkingSpots = useCallback((lat: number, lng: number): ParkingSpot[] => {
    const spots: ParkingSpot[] = [];
    const numSpots = Math.floor(Math.random() * 5) + 3; // 3-7 spots

    for (let i = 0; i < numSpots; i++) {
      const available = Math.random() > 0.3;
      spots.push({
        id: `parking-${Date.now()}-${i}`,
        location: `Parking ${i + 1}`,
        lat: lat + (Math.random() - 0.5) * 0.01,
        lng: lng + (Math.random() - 0.5) * 0.01,
        available,
        probability: Math.floor(Math.random() * 100),
        type: ['street', 'lot', 'garage'][Math.floor(Math.random() * 3)] as any,
        price: Math.floor(Math.random() * 5) + 1,
        walkingDistance: Math.floor(Math.random() * 500) + 50,
      });
    }

    setParkingSpots(spots.sort((a, b) => b.probability - a.probability));
    return spots;
  }, []);

  /**
   * Generate eco-friendly route comparison
   */
  const getEcoRoute = useCallback(
    (stops: RouteStop[]): EcoRoute => {
      const standardRoute = optimizeRoute(stops, 'fastest');
      const ecoRoute = optimizeRoute(stops, 'eco-friendly');

      const fuelSaved = standardRoute.totalFuel - ecoRoute.totalFuel;
      const co2Reduced = fuelSaved * 19.6; // 19.6 lbs CO2 per gallon
      const moneySaved = fuelSaved * 3.5; // $3.50 per gallon
      const treesEquivalent = co2Reduced / 48; // 1 tree absorbs ~48 lbs CO2/year

      return {
        route: ecoRoute,
        fuelSaved,
        co2Reduced,
        moneySaved,
        treesEquivalent: Math.round(treesEquivalent * 10) / 10,
        comparison: {
          standard: {
            distance: standardRoute.totalDistance,
            time: standardRoute.totalTime,
            fuel: standardRoute.totalFuel,
          },
          eco: {
            distance: ecoRoute.totalDistance,
            time: ecoRoute.totalTime,
            fuel: ecoRoute.totalFuel,
          },
        },
      };
    },
    [optimizeRoute]
  );

  /**
   * Get route summary statistics
   */
  const getRouteSummary = useCallback(() => {
    const totalRoutes = optimizedRoutes.length;
    const totalMilesSaved = optimizedRoutes.reduce((sum, r) => {
      const unoptimized = r.totalDistance * 1.2; // Assume 20% longer unoptimized
      return sum + (unoptimized - r.totalDistance);
    }, 0);
    const totalTimeSaved = optimizedRoutes.reduce((sum, r) => {
      const unoptimized = r.totalTime * 1.3; // Assume 30% longer unoptimized
      return sum + (unoptimized - r.totalTime);
    }, 0);
    const totalFuelSaved = totalMilesSaved / 25;
    const totalCO2Reduced = totalFuelSaved * 19.6;
    const totalMoneySaved = totalFuelSaved * 3.5;

    return {
      totalRoutes,
      totalMilesSaved: Math.round(totalMilesSaved * 10) / 10,
      totalTimeSaved: Math.round(totalTimeSaved),
      totalFuelSaved: Math.round(totalFuelSaved * 10) / 10,
      totalCO2Reduced: Math.round(totalCO2Reduced * 10) / 10,
      totalMoneySaved: Math.round(totalMoneySaved * 100) / 100,
    };
  }, [optimizedRoutes]);

  return {
    optimizedRoutes,
    trafficPredictions,
    weatherAlerts,
    parkingSpots,
    loading,
    optimizeRoute,
    getTrafficPredictions,
    getWeatherAlerts,
    findParkingSpots,
    getEcoRoute,
    getRouteSummary,
  };
}
