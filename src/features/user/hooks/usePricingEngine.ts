import { useState } from 'react';
import { type SavedAddress } from '../hooks/useSavedAddresses';

// --- Types ---
export interface PriceBreakdown {
  basePrice: number;
  distancePrice: number;
  sizeMultiplier: number;
  timeMultiplier: number;
  insurancePrice: number;
  promoDiscount: number;
  subtotal: number;
  serviceFee: number;
  total: number;
  estimatedTime: number; // minutes
  distance: number; // actual miles
  routeGeometry?: any;
}

export interface PricingOptions {
  packageSize: 'small' | 'medium' | 'large' | 'xlarge';
  vehicleType: 'bike' | 'car' | 'van' | 'truck';
  isUrgent: boolean;
  isScheduled: boolean;
  insuranceLevel: 'basic' | 'standard' | 'premium';
  promoCode?: string;
  scheduledTime?: string;
  distance: number;
}

// --- Legit Configuration ---
const PRICING_CONFIG = {
  basePrice: {
    bike: 5.00,
    car: 8.50,
    van: 15.00,
    truck: 25.00
  },
  pricePerMile: {
    bike: 1.20,
    car: 1.75,
    van: 2.50,
    truck: 4.00
  },
  sizeMultipliers: {
    small: 1.0,
    medium: 1.25,
    large: 1.6,
    'xlarge': 2.2
  },
  timeMultipliers: {
    urgent: 1.5,   
    normal: 1.0,
    scheduled: 0.95 
  },
  insurance: {
    basic: 0,
    standard: 3.50,
    premium: 7.99
  },
  serviceFeePercent: 0.12, 
  avgSpeedMph: {
    bike: 12,
    car: 25,
    van: 22,
    truck: 18
  }
};

/**
 * HELPER: Haversine Formula
 * Calculates the great-circle distance between two points in miles
 * Exported so other components can use it for quick estimates.
 */
export const calculateRealDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 3958.8; // Radius of Earth in Miles
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(2));
};

// Cast to any to bypass the TypeScript check
const MAPBOX_TOKEN = (import.meta as any).env.VITE_MAPBOX_ACCESS_TOKEN;

const getLegitRouteData = async (start: [number, number], end: [number, number]) => {
  // Mapbox expects [longitude, latitude]
  const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${start[0]},${start[1]};${end[0]},${end[1]}?geometries=geojson&access_token=${MAPBOX_TOKEN}`;
  
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Mapbox API Failed');
  }

  const data = await response.json();
  if (!data.routes || data.routes.length === 0) {
     throw new Error('No routes found');
  }
  
  const route = data.routes[0];
  return {
    distanceInMiles: route.distance * 0.000621371, // Convert meters to miles
    durationInMinutes: Math.floor(route.duration / 60),
    geometry: route.geometry 
  };
};

export function usePricingEngine() {
  const [isCalculating, setIsCalculating] = useState(false);

  const calculatePrice = async (
    options: PricingOptions, 
    pickup: SavedAddress, 
    dropoff: SavedAddress
  ): Promise<PriceBreakdown> => {
    setIsCalculating(true);

    let distance: number;
    let estimatedTime: number;
    let routeGeometry: any = null;

    // 1. Try to get Real Route Data (Async)
    try {
      if (!MAPBOX_TOKEN) throw new Error("No Token");

      const routeData = await getLegitRouteData(
        [pickup.lng, pickup.lat], 
        [dropoff.lng, dropoff.lat]
      );
      
      distance = routeData.distanceInMiles;
      estimatedTime = Math.ceil(routeData.durationInMinutes + 15); // Add buffer
      routeGeometry = routeData.geometry;

    } catch (error) {
      // Fallback: Use Haversine
      distance = calculateRealDistance(pickup.lat, pickup.lng, dropoff.lat, dropoff.lng);
      const travelTime = (distance / PRICING_CONFIG.avgSpeedMph[options.vehicleType]) * 60;
      estimatedTime = Math.ceil(travelTime + 15);
      
      // Simulate API delay for UI feel
      await new Promise(resolve => setTimeout(resolve, 600));
    }

    // 2. Base & Distance Cost
    const basePrice = PRICING_CONFIG.basePrice[options.vehicleType];
    const distancePrice = distance * PRICING_CONFIG.pricePerMile[options.vehicleType];

    // 3. Multipliers
    const sizeMultiplier = PRICING_CONFIG.sizeMultipliers[options.packageSize];
    let timeMultiplier = PRICING_CONFIG.timeMultipliers.normal;
    if (options.isUrgent) timeMultiplier = PRICING_CONFIG.timeMultipliers.urgent;
    if (options.isScheduled) timeMultiplier = PRICING_CONFIG.timeMultipliers.scheduled;

    // 4. Insurance
    const insurancePrice = PRICING_CONFIG.insurance[options.insuranceLevel];

    // 5. Final Calculation
    const subtotal = ((basePrice + distancePrice) * sizeMultiplier * timeMultiplier) + insurancePrice;
    const serviceFee = subtotal * PRICING_CONFIG.serviceFeePercent;
    const total = subtotal + serviceFee;

    setIsCalculating(false);

    return {
      basePrice,
      distancePrice,
      sizeMultiplier,
      timeMultiplier,
      insurancePrice,
      promoDiscount: 0,
      subtotal,
      serviceFee,
      total: parseFloat(total.toFixed(2)),
      estimatedTime,
      distance: parseFloat(distance.toFixed(2)),
      routeGeometry 
    } as PriceBreakdown;
  };

  return {
    isCalculating,
    calculatePrice
  };
}