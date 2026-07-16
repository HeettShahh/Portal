// Core application types

import type { SavedAddress } from '../features/user/hooks/useSavedAddresses';
import type { PackageDetails } from '../features/user/components/package-flow/VisualPackageBuilder';
import type { ScheduleDetails } from '../features/user/components/package-flow/DeliveryScheduler';
import type { PriceBreakdown } from '../features/user/hooks/usePricingEngine';

// Comprehensive delivery request format (supports all use cases)
export type DeliveryRequest = {
  // Legacy flat structure (for backward compatibility)
  pickupAddress?: string;
  pickupName?: string;
  pickupPhone?: string;
  dropoffAddress?: string;
  dropoffName?: string;
  dropoffPhone?: string;
  packageDescription?: string;
  packageWeight?: string;
  packageSize?: string;
  packageValue?: string;
  
  // New nested structure (for driver dashboard & enhanced features)
  pickup?: {
    address: string;
    name?: string;
    phone?: string;
    lat?: number;
    lng?: number;
  };
  dropoff?: {
    address: string;
    name?: string;
    phone?: string;
    lat?: number;
    lng?: number;
  };
  
  // Enhanced fields
  packageDetails?: PackageDetails;
  schedule?: ScheduleDetails;
  pricing?: PriceBreakdown;
  
  // Common fields
  id?: string;
  deliveryId?: string;
  transportMode?: 'bike' | 'small-car' | 'car' | 'suv' | 'van' | 'mini-truck' | 'truck' | '';
  estimatedPrice?: number;
  distance?: number;
  estimatedTime?: number;
  proofPhotoUrl?: string;
  status?: string;
  userId?: string;
  driverId?: string;
  createdAt?: string;
};

// Keep legacy types for reference (but use DeliveryRequest above)
export type LegacyDeliveryRequest = {
  pickupAddress: string;
  pickupName: string;
  pickupPhone: string;
  dropoffAddress: string;
  dropoffName: string;
  dropoffPhone: string;
  packageDescription: string;
  packageWeight: string;
  packageSize: string;
  packageValue: string;
  transportMode: 'bike' | 'small-car' | 'car' | 'suv' | 'van' | 'mini-truck' | 'truck' | '';
  estimatedPrice: number;
  distance: number;
  deliveryId?: string;
  proofPhotoUrl?: string;
};

// Enhanced delivery request format
export type EnhancedDeliveryRequest = {
  pickupAddress: SavedAddress;
  dropoffAddress: SavedAddress;
  packageDetails: PackageDetails;
  schedule: ScheduleDetails;
  pricing: PriceBreakdown;
  deliveryId?: string;
  proofPhotoUrl?: string;
};

export type DeliveryStatus = 
  | 'idle' 
  | 'creating' 
  | 'searching'
  | 'finding-driver' 
  | 'matched'
  | 'driver-assigned' 
  | 'picked-up' 
  | 'in-transit'
  | 'arriving'
  | 'delivered';

export type User = {
  id?: string;
  email: string;
  name: string;
  phone?: string;
  accountType: 'user' | 'driver';
  createdAt?: string;
} | null;

export type Page = 
  | 'landing' 
  | 'driver-landing'
  | 'request' 
  | 'package-request'
  | 'ride-request'      // NEW: Ride request page
  | 'food-order'        // NEW: Restaurant browser
  | 'eats-browse'       // NEW: Restaurant browser (alias)
  | 'eats-restaurant'   // NEW: Restaurant menu page
  | 'matching' 
  | 'find-ride-driver' // NEW: Rides - driver matching
  | 'ride-tracking' // NEW: Rides - tracking
  | 'ride-summary' // NEW: Rides - delivery Confirmation
  | 'driver-matching'
  | 'tracking' 
  | 'confirmed' 
  | 'delivery-confirmation'
  | 'driver-signup' 
  | 'offers' 
  | 'about' 
  | 'careers' 
  | 'press' 
  | 'help' 
  | 'safety' 
  | 'contact' 
  | 'terms' 
  | 'privacy' 
  | 'insurance' 
  | 'settings' 
  | 'saved-addresses' 
  | 'payment-methods' 
  | 'order-history' 
  | 'notifications' 
  | 'profile' 
  | 'wallet' 
  | 'referrals' 
  | 'messages' 
  | 'messaging'
  | 'driver-dashboard' 
  | 'driver-jobs'
  | 'driver-active-deliveries'
  | 'driver-earnings'
  | 'driver-schedule'
  | 'driver-stats'
  | 'driver-vehicle'
  | 'driver-profile'
  | 'driver-settings'
  | 'driver-messages'
  | 'driver-messaging'
  | 'driver-notifications'
  | 'driver-services'      // TIER 3: Multi-service settings
  | 'driver-tiers'         // TIER 3: Driver tiers & benefits
  | 'driver-quests'        // TIER 3: Quests & challenges
  | 'smart-features'       // TIER 4: Smart features (users)
  | 'driver-smart'         // TIER 4: Smart features (drivers)
  | 'scheduled-deliveries' 
  | 'leaderboard'
  | 'subscriptions'
  | 'subscription'           // NEW: Subscription plans page
  | 'notification-hub'       // NEW: Notification center
  // TIER 5: Social & Community Features
  | 'communities'          // Communities hub
  | 'driver-forums'        // Driver forums  
  | 'carpool'              // Carpool matching (alias)
  | 'carpool-matching'     // Carpool matching
  | 'business-network'     // Business network
  | 'community-detail'     // Individual community page
  | 'social-sharing'       // Social sharing hub
  | 'group-rides'          // Group rides management
  | 'collaborative-delivery' // Collaborative package delivery
  | 'referral-competition' // Referral competition leaderboard
  | 'charity-hub'          // Charity programs hub
  | 'round-up-donations'   // Round-up donations
  | 'food-rescue'          // Food rescue program
  | 'medical-delivery'     // Medical deliveries
  | 'disaster-relief'      // Disaster relief mode
  // TIER 6: Advanced Features (V3.0)
  | 'advanced-features'    // Advanced features hub
  | 'live-chat'            // Live chat system
  | 'gamification'         // Gamification dashboard
  | 'heat-map'             // Live heat map
  | 'voice-commands'       // Voice commands
  | 'photo-verification'   // Photo verification
  | 'split-payment'        // Split payment
  | 'ai-insights'          // AI-powered insights
  | 'analytics-dashboard' // Advanced analytics
  | 'neighborhoods';

export type AppMode = 'user' | 'driver';