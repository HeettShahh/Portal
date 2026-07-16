// TIER 3: Advanced Driver/Courier Features Types

// Service Types
export type ServiceType = 'packages' | 'rides' | 'food';

export type ServicePreferences = {
  packages: {
    enabled: boolean;
    rating: number;
    totalDeliveries: number;
  };
  rides: {
    enabled: boolean;
    rating: number;
    totalRides: number;
  };
  food: {
    enabled: boolean;
    rating: number;
    totalDeliveries: number;
  };
};

export type ServiceEarnings = {
  packages: {
    today: number;
    week: number;
    month: number;
    total: number;
  };
  rides: {
    today: number;
    week: number;
    month: number;
    total: number;
  };
  food: {
    today: number;
    week: number;
    month: number;
    total: number;
  };
};

// Driver Tier System
export type DriverTier = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';

export type TierRequirements = {
  minDeliveries: number;
  maxDeliveries: number | null;
};

export type TierBenefits = {
  payMultiplier: number;
  priorityJobs: boolean;
  exclusiveBonuses: boolean;
  freeSubscription: boolean;
  driverLoungeAccess: boolean;
  annualEvents: boolean;
  brandedMerchandise: boolean;
  customSupport: boolean;
};

export type DriverTierInfo = {
  currentTier: DriverTier;
  totalDeliveries: number;
  nextTier: DriverTier | null;
  deliveriesUntilNextTier: number | null;
  tierProgress: number; // 0-100
  benefits: TierBenefits;
};

// Quest & Challenge System
export type QuestType = 'daily' | 'weekly' | 'monthly';
export type QuestStatus = 'active' | 'completed' | 'expired' | 'claimed';

export type Quest = {
  id: string;
  type: QuestType;
  title: string;
  description: string;
  target: number;
  current: number;
  reward: number;
  rewardType: 'cash' | 'points' | 'badge';
  expiresAt: string;
  status: QuestStatus;
  icon: string;
};

export type Challenge = {
  id: string;
  type: QuestType;
  title: string;
  description: string;
  target: number;
  current: number;
  reward: number;
  rewardType: 'cash' | 'points' | 'badge' | 'tier-boost';
  expiresAt: string;
  status: QuestStatus;
  icon: string;
  difficulty: 'easy' | 'medium' | 'hard';
};

export type Milestone = {
  id: string;
  title: string;
  description: string;
  requirement: string;
  reward: number;
  rewardType: 'cash' | 'recognition' | 'badge';
  achieved: boolean;
  achievedDate?: string;
  icon: string;
  category: 'performance' | 'improvement' | 'safety';
};

export type QuestProgress = {
  dailyQuests: Quest[];
  weeklyQuests: Quest[];
  monthlyMilestones: Milestone[];
  totalRewardsEarned: number;
  activeChallenges: Challenge[];
  completedToday: number;
  completedThisWeek: number;
  completedThisMonth: number;
};

// Vehicle Requirements by Service
export type VehicleRequirements = {
  packages: {
    allowedTypes: string[];
    minCapacity?: string;
    specialFeatures?: string[];
  };
  rides: {
    allowedTypes: string[];
    minSeats: number;
    minYear: number;
    specialFeatures?: string[];
  };
  food: {
    allowedTypes: string[];
    requiredEquipment: string[];
    temperatureControl?: boolean;
  };
};
