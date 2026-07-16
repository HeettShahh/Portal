/**
 * TIER 4: Smart Technology Features Types
 * AI-Powered Routing, Demand Forecasting, Package Matching
 */

// ============================================================================
// AI-Powered Smart Routing
// ============================================================================

export type RouteOptimizationType = 'fastest' | 'shortest' | 'eco-friendly' | 'avoid-traffic';

export type WeatherCondition = 'clear' | 'rain' | 'snow' | 'fog' | 'storm';

export type TrafficLevel = 'light' | 'moderate' | 'heavy' | 'severe';

export interface RouteStop {
  id: string;
  address: string;
  lat: number;
  lng: number;
  type: 'pickup' | 'dropoff';
  deliveryId: string;
  estimatedTime: number; // minutes
  priority: 'low' | 'medium' | 'high';
  timeWindow?: {
    start: string; // ISO timestamp
    end: string;
  };
}

export interface OptimizedRoute {
  id: string;
  stops: RouteStop[];
  totalDistance: number; // miles
  totalTime: number; // minutes
  totalFuel: number; // gallons
  totalCost: number; // dollars
  co2Saved?: number; // pounds (for eco routes)
  optimizationType: RouteOptimizationType;
  trafficAvoided: boolean;
  weatherConsidered: boolean;
  createdAt: string;
}

export interface TrafficPrediction {
  segmentId: string;
  roadName: string;
  currentLevel: TrafficLevel;
  predictedLevel: TrafficLevel;
  predictedTime: string; // ISO timestamp
  delayMinutes: number;
  alternativeAvailable: boolean;
}

export interface WeatherAlert {
  id: string;
  condition: WeatherCondition;
  severity: 'low' | 'medium' | 'high';
  affectedAreas: string[];
  routeImpact: 'none' | 'minor' | 'moderate' | 'severe';
  recommendation: string;
  validUntil: string;
}

export interface ParkingSpot {
  id: string;
  location: string;
  lat: number;
  lng: number;
  available: boolean;
  probability: number; // 0-100
  type: 'street' | 'lot' | 'garage';
  price: number; // per hour
  walkingDistance: number; // feet
}

export interface EcoRoute {
  route: OptimizedRoute;
  fuelSaved: number; // gallons
  co2Reduced: number; // pounds
  moneySaved: number; // dollars
  treesEquivalent: number;
  comparison: {
    standard: { distance: number; time: number; fuel: number };
    eco: { distance: number; time: number; fuel: number };
  };
}

// ============================================================================
// Predictive Demand Forecasting
// ============================================================================

export type DemandLevel = 'very-low' | 'low' | 'medium' | 'high' | 'very-high';

export interface DemandPrediction {
  hour: number; // 0-23
  day: string; // day of week
  date: string; // ISO date
  demandLevel: DemandLevel;
  surgeMultiplier: number; // 1.0 = normal, 2.0 = 2x price
  estimatedWaitTime: number; // minutes
  driverAvailability: number; // percentage
  confidence: number; // 0-100
}

export interface BestTimeToOrder {
  recommendedTime: string; // ISO timestamp
  reason: string;
  savingsPercent: number;
  savingsAmount: number;
  demandLevel: DemandLevel;
  estimatedPrice: number;
  alternativeTimes: {
    time: string;
    price: number;
    demandLevel: DemandLevel;
  }[];
}

export interface PriceCalendar {
  date: string;
  predictions: {
    hour: number;
    price: number;
    demandLevel: DemandLevel;
    surgeMultiplier: number;
  }[];
}

export interface LockedPricing {
  id: string;
  userId: string;
  serviceType: 'package' | 'ride' | 'food';
  lockedPrice: number;
  marketPrice: number;
  savings: number;
  validUntil: string;
  route: {
    pickup: string;
    dropoff: string;
  };
  status: 'active' | 'used' | 'expired';
  bookedAt: string;
}

export interface HeatMapZone {
  id: string;
  name: string;
  lat: number;
  lng: number;
  radius: number; // miles
  demandLevel: DemandLevel;
  activeOrders: number;
  availableDrivers: number;
  averageEarnings: number; // per hour
  surgeMultiplier: number;
  peakHours: number[]; // hours of day
  color: string; // hex color for visualization
}

export interface EarningsGoal {
  id: string;
  dailyGoal: number;
  currentEarnings: number;
  hoursWorked: number;
  hourlyRate: number;
  suggestedHours: number;
  suggestedZones: string[]; // zone IDs
  estimatedTimeToGoal: number; // minutes
  probability: number; // 0-100
}

export interface WorkScheduleSuggestion {
  id: string;
  date: string;
  shifts: {
    startTime: string; // HH:MM
    endTime: string; // HH:MM
    zone: string;
    estimatedEarnings: number;
    demandLevel: DemandLevel;
    reason: string;
  }[];
  totalEstimatedEarnings: number;
  basedOn: 'historical' | 'predicted' | 'hybrid';
}

export interface PrimeTimeAlert {
  id: string;
  zone: string;
  startTime: string;
  endTime: string;
  surgeMultiplier: number;
  estimatedEarnings: number;
  reason: string;
  notificationSent: boolean;
  createdAt: string;
}

// ============================================================================
// Smart Package Matching
// ============================================================================

export type MatchQuality = 'perfect' | 'good' | 'fair';

export interface PackageMatch {
  id: string;
  driverId: string;
  deliveryIds: string[];
  matchQuality: MatchQuality;
  reason: string;
  savings: {
    distance: number; // miles
    time: number; // minutes
    fuel: number; // gallons
    money: number; // dollars
  };
  bonusEarnings: number;
  expiresAt: string;
  accepted: boolean;
}

export interface BatchDelivery {
  id: string;
  packages: {
    deliveryId: string;
    pickup: { address: string; lat: number; lng: number };
    dropoff: { address: string; lat: number; lng: number };
    payment: number;
    priority: 'low' | 'medium' | 'high';
  }[];
  optimizedRoute: OptimizedRoute;
  totalPayment: number;
  batchBonus: number; // extra earnings for batching
  efficiency: number; // 0-100
  estimatedTime: number; // minutes
  status: 'pending' | 'accepted' | 'in-progress' | 'completed';
}

export interface AddStopOpportunity {
  id: string;
  originalDeliveryId: string;
  additionalDeliveryId: string;
  additionalPickup: string;
  additionalDropoff: string;
  bonusAmount: number;
  extraDistance: number; // miles
  extraTime: number; // minutes
  onRouteDeviation: number; // percentage
  expiresAt: string;
  accepted: boolean;
}

export interface MatchingAlgorithmResult {
  matches: PackageMatch[];
  batches: BatchDelivery[];
  addStops: AddStopOpportunity[];
  totalPotentialEarnings: number;
  totalPotentialSavings: number;
  efficiency: number; // 0-100
  processedAt: string;
}

// ============================================================================
// Smart Features Settings
// ============================================================================

export interface SmartFeaturesSettings {
  aiRouting: {
    enabled: boolean;
    preferredOptimization: RouteOptimizationType;
    avoidTolls: boolean;
    avoidHighways: boolean;
    considerWeather: boolean;
    considerTraffic: boolean;
    ecoFriendlyPreference: boolean;
  };
  demandForecasting: {
    enabled: boolean;
    showBestTimeToOrder: boolean;
    showPriceCalendar: boolean;
    priceAlerts: boolean;
    lockPricingEnabled: boolean;
  };
  driverForecasting: {
    enabled: boolean;
    showHeatMaps: boolean;
    scheduleSuggestions: boolean;
    primeTimeAlerts: boolean;
    earningsGoalTracking: boolean;
  };
  packageMatching: {
    enabled: boolean;
    autoAcceptMatches: boolean;
    minMatchQuality: MatchQuality;
    maxDeviationPercent: number;
    batchingEnabled: boolean;
    addStopEnabled: boolean;
  };
}

export interface SmartFeaturesStats {
  routing: {
    routesOptimized: number;
    milesSaved: number;
    timeSaved: number; // minutes
    fuelSaved: number; // gallons
    co2Reduced: number; // pounds
    moneySaved: number;
  };
  forecasting: {
    predictionsMade: number;
    accuracyRate: number; // 0-100
    moneySavedFromTiming: number;
    lockedPricesUsed: number;
  };
  matching: {
    matchesAccepted: number;
    batchesCompleted: number;
    addStopsCompleted: number;
    bonusEarnings: number;
    efficiencyGain: number; // percentage
  };
}
