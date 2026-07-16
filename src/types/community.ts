// TIER 5: Social & Community Features Types

// Portal Communities
export type CommunityType = 'neighborhood' | 'driver-forum' | 'carpool' | 'business';

export type Community = {
  id: string;
  name: string;
  type: CommunityType;
  description: string;
  memberCount: number;
  location?: string;
  verified: boolean;
  category?: string;
  tags: string[];
  createdAt: string;
  activeMembers: number;
  postsToday: number;
  imageUrl?: string;
};

export type CommunityMember = {
  id: string;
  name: string;
  avatar: string;
  role: 'admin' | 'moderator' | 'member';
  joinedAt: string;
  contributionScore: number;
  badges: string[];
};

export type CommunityPost = {
  id: string;
  communityId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  timestamp: string;
  likes: number;
  comments: number;
  isLiked: boolean;
  isPinned: boolean;
  category?: string;
  images?: string[];
};

export type ForumTopic = {
  id: string;
  title: string;
  description: string;
  category: 'tips' | 'vehicle' | 'safety' | 'earnings' | 'tech' | 'general';
  author: {
    name: string;
    avatar: string;
    level: number;
  };
  replies: number;
  views: number;
  lastActivity: string;
  isPinned: boolean;
  isResolved: boolean;
};

export type CarpoolMatch = {
  id: string;
  driverName: string;
  driverAvatar: string;
  driverRating: number;
  route: {
    from: string;
    to: string;
  };
  schedule: {
    days: string[];
    time: string;
  };
  seatsAvailable: number;
  pricePerSeat: number;
  verified: boolean;
  matchScore: number;
};

export type BusinessPartner = {
  id: string;
  businessName: string;
  logo: string;
  industry: string;
  deliveryVolume: 'low' | 'medium' | 'high';
  rating: number;
  verified: boolean;
  location: string;
  lookingFor: string[];
};

// Social Sharing & Referrals
export type ShareableRide = {
  id: string;
  type: 'package' | 'ride' | 'food';
  trackingUrl: string;
  estimatedArrival: string;
  currentLocation: {
    lat: number;
    lng: number;
  };
  shareCode: string;
};

export type GroupRide = {
  id: string;
  organizerId: string;
  organizerName: string;
  destination: string;
  departureTime: string;
  participants: {
    id: string;
    name: string;
    avatar: string;
    shareAmount: number;
  }[];
  totalCost: number;
  status: 'organizing' | 'confirmed' | 'in-progress' | 'completed';
  maxParticipants: number;
};

export type CollaborativeDelivery = {
  id: string;
  initiatorId: string;
  initiatorName: string;
  packageDescription: string;
  totalCost: number;
  contributors: {
    id: string;
    name: string;
    avatar: string;
    contributionAmount: number;
    isPaid: boolean;
  }[];
  status: 'pending' | 'funded' | 'in-delivery' | 'completed';
  deadline: string;
};

export type SocialAchievement = {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  shareCount: number;
};

export type ReferralCompetition = {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  prize: string;
  participants: {
    id: string;
    name: string;
    avatar: string;
    referralCount: number;
    rank: number;
  }[];
  yourRank: number;
  yourReferrals: number;
};

// Charity & Give-Back Programs
export type CharityProgram = {
  id: string;
  name: string;
  type: 'round-up' | 'food-rescue' | 'medical' | 'disaster-relief';
  description: string;
  partnerOrganization: string;
  logo: string;
  totalRaised?: number;
  participantCount?: number;
  impactMetrics: {
    label: string;
    value: string;
  }[];
};

export type RoundUpDonation = {
  id: string;
  deliveryId: string;
  originalAmount: number;
  roundedAmount: number;
  donationAmount: number;
  charity: string;
  timestamp: string;
};

export type FoodRescueDelivery = {
  id: string;
  restaurant: string;
  restaurantLogo: string;
  pickupAddress: string;
  dropoffAddress: string;
  itemsCount: number;
  mealsProvided: number;
  scheduledTime: string;
  status: 'available' | 'claimed' | 'in-progress' | 'completed';
  volunteer?: {
    name: string;
    avatar: string;
  };
};

export type MedicalDelivery = {
  id: string;
  pickupLocation: string;
  dropoffLocation: string;
  medicationType: 'prescription' | 'medical-supply' | 'lab-sample';
  urgency: 'standard' | 'urgent' | 'critical';
  estimatedTime: string;
  status: 'pending' | 'assigned' | 'in-transit' | 'delivered';
  specialInstructions?: string;
};

export type DisasterReliefMode = {
  isActive: boolean;
  disasterType: string;
  affectedAreas: string[];
  activatedAt: string;
  volunteerCount: number;
  deliveriesCompleted: number;
  requestedItems: {
    item: string;
    priority: 'high' | 'medium' | 'low';
    quantity: number;
  }[];
};

export type VolunteerDriver = {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  vehicle: string;
  currentLocation: string;
  availableUntil: string;
  specialCapabilities: string[];
  deliveriesCompleted: number;
};
