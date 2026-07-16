// Multi-Service Platform Types

export type ServiceType = 'packages' | 'rides' | 'eats';

export type ServiceConfig = {
  id: ServiceType;
  name: string;
  displayName: string;
  description: string;
  icon: string;
  color: string;
  gradient: string;
  features: string[];
  enabled: boolean;
};

// Ride Types
export type RideType = 'economy' | 'comfort' | 'xl' | 'premium' | 'shared';

export type RideRequest = {
  pickupAddress: string;
  pickupName: string;
  pickupPhone: string;
  dropoffAddress: string;
  dropoffName: string;
  dropoffPhone: string;
  rideType: RideType;
  passengers: number;
  luggage: boolean;
  petFriendly: boolean;
  accessibility: boolean;
  estimatedPrice: number;
  distance: number;
  duration: number;
  rideId?: string;
  scheduledTime?: string;
};

export type RideTypeOption = {
  id: RideType;
  name: string;
  description: string;
  capacity: number;
  priceMultiplier: number;
  features: string[];
  icon: string;
  eta: string;
};

// Food Delivery Types
export type RestaurantCategory = 'fast-food' | 'pizza' | 'asian' | 'mexican' | 'healthy' | 'desserts' | 'coffee' | 'grocery';

export type Restaurant = {
  id: string;
  name: string;
  category: RestaurantCategory;
  rating: number;
  reviews: number;
  deliveryTime: string;
  deliveryFee: number;
  minimumOrder: number;
  image: string;
  cuisine: string[];
  featured: boolean;
  distance: string;
  isOpen: boolean;
};

export type MenuItem = {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  popular: boolean;
  customizable: boolean;
  options?: MenuItemOption[];
};

export type MenuItemOption = {
  id: string;
  name: string;
  required: boolean;
  choices: {
    id: string;
    name: string;
    price: number;
  }[];
};

export type CartItem = {
  menuItem: MenuItem;
  quantity: number;
  selectedOptions: {
    optionId: string;
    choiceId: string;
  }[];
  specialInstructions?: string;
};

export type FoodOrder = {
  orderId: string;
  restaurant: Restaurant;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  tax: number;
  tip: number;
  total: number;
  deliveryAddress: string;
  deliveryInstructions?: string;
  estimatedDeliveryTime: string;
  status: 'preparing' | 'ready' | 'picked-up' | 'delivered';
  createdAt: string;
};

// Unified Order Type
export type UnifiedOrder = {
  id: string;
  serviceType: ServiceType;
  status: string;
  createdAt: string;
  total: number;
  data: RideRequest | FoodOrder | any; // Package data from existing types
};
