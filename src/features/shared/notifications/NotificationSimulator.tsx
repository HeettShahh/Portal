import { useNotifications, NotificationType, NotificationCategory, NotificationPriority } from './NotificationContextEnhanced';

interface NotificationTemplate {
  type: NotificationType;
  category: NotificationCategory;
  priority: NotificationPriority;
  title: string;
  message: string;
  actionUrl?: string;
  actionLabel?: string;
}

// Realistic notification templates
const NOTIFICATION_TEMPLATES: NotificationTemplate[] = [
  // Package Notifications
  {
    type: 'package_driver_assigned',
    category: 'packages',
    priority: 'high',
    title: 'Driver Assigned',
    message: 'Michael is heading to pick up your package from {pickup}',
    actionUrl: 'tracking',
    actionLabel: 'Track Package'
  },
  {
    type: 'package_picked_up',
    category: 'packages',
    priority: 'high',
    title: 'Package Picked Up',
    message: 'Your package has been picked up and is on the way to {dropoff}',
    actionUrl: 'tracking',
    actionLabel: 'Track Now'
  },
  {
    type: 'package_nearby',
    category: 'packages',
    priority: 'urgent',
    title: '📍 Driver Nearby!',
    message: 'Your driver is 2 minutes away with your package',
    actionUrl: 'tracking',
    actionLabel: 'View Location'
  },
  {
    type: 'package_delivered',
    category: 'packages',
    priority: 'high',
    title: '✅ Package Delivered',
    message: 'Your package has been successfully delivered to {dropoff}',
    actionUrl: 'delivery-confirmation',
    actionLabel: 'View Details'
  },

  // Ride Notifications
  {
    type: 'ride_driver_assigned',
    category: 'rides',
    priority: 'high',
    title: 'Driver Found!',
    message: 'Sarah is on the way to pick you up. ETA: 5 minutes',
    actionUrl: 'tracking',
    actionLabel: 'Track Driver'
  },
  {
    type: 'ride_driver_arriving',
    category: 'rides',
    priority: 'urgent',
    title: 'Driver Arriving',
    message: 'Sarah is arriving in 1 minute. Get ready!',
    actionUrl: 'tracking',
    actionLabel: 'View Map'
  },
  {
    type: 'ride_completed',
    category: 'rides',
    priority: 'medium',
    title: 'Ride Complete',
    message: 'Thanks for riding with Portal! Rate your experience.',
    actionUrl: 'order-history',
    actionLabel: 'Rate Ride'
  },

  // Food Notifications
  {
    type: 'food_order_confirmed',
    category: 'food',
    priority: 'high',
    title: 'Order Confirmed!',
    message: 'Pizza Palace is preparing your order. Ready in 15-20 min.',
    actionUrl: 'tracking',
    actionLabel: 'Track Order'
  },
  {
    type: 'food_ready_for_pickup',
    category: 'food',
    priority: 'high',
    title: 'Food Ready!',
    message: 'Your order is ready and waiting for driver pickup',
    actionUrl: 'tracking',
    actionLabel: 'Track Status'
  },
  {
    type: 'food_out_for_delivery',
    category: 'food',
    priority: 'urgent',
    title: 'Food On The Way! 🍕',
    message: 'Alex is delivering your food. ETA: 12 minutes',
    actionUrl: 'tracking',
    actionLabel: 'Track Delivery'
  },

  // Driver Notifications
  {
    type: 'driver_new_request',
    category: 'drivers',
    priority: 'urgent',
    title: '🚨 New Request Available',
    message: 'Package delivery - $45 + $10 bonus. 2.3 mi away. Accept now!',
    actionUrl: 'driver-jobs',
    actionLabel: 'View Request'
  },
  {
    type: 'driver_bonus_earned',
    category: 'drivers',
    priority: 'high',
    title: '💰 Bonus Earned!',
    message: 'You earned a $15 peak hour bonus. Great work!',
    actionUrl: 'driver-earnings',
    actionLabel: 'View Earnings'
  },
  {
    type: 'driver_tier_upgraded',
    category: 'drivers',
    priority: 'high',
    title: '⭐ Tier Upgraded!',
    message: "Congrats! You've reached Gold Tier and unlocked new benefits",
    actionUrl: 'driver-tiers',
    actionLabel: 'View Benefits'
  },

  // Chat Notifications
  {
    type: 'chat_new_message',
    category: 'chats',
    priority: 'high',
    title: 'New Message',
    message: 'Michael: "Just picked up your package! On my way."',
    actionUrl: 'messaging',
    actionLabel: 'Reply'
  },
  {
    type: 'chat_driver_message',
    category: 'chats',
    priority: 'medium',
    title: 'Driver Message',
    message: 'Your driver sent you a message about the delivery',
    actionUrl: 'messaging',
    actionLabel: 'View Message'
  },

  // AI Notifications
  {
    type: 'ai_recommendation',
    category: 'ai',
    priority: 'low',
    title: '💡 Smart Suggestion',
    message: 'You could save $45/month by upgrading to Portal Plus',
    actionUrl: 'subscription',
    actionLabel: 'View Plans'
  },
  {
    type: 'ai_route_suggestion',
    category: 'ai',
    priority: 'medium',
    title: '🗺️ Better Route Found',
    message: 'AI found a faster route that saves 8 minutes',
    actionUrl: 'tracking',
    actionLabel: 'View Route'
  },
  {
    type: 'ai_savings_tip',
    category: 'ai',
    priority: 'low',
    title: '💰 Savings Tip',
    message: 'Schedule your deliveries off-peak to save 30% on fees',
    actionUrl: 'scheduled-deliveries',
    actionLabel: 'Learn More'
  },

  // Community Notifications
  {
    type: 'community_new_post',
    category: 'communities',
    priority: 'low',
    title: 'New Community Post',
    message: 'Alex shared tips for downtown navigation in SF Drivers group',
    actionUrl: 'communities',
    actionLabel: 'Read Post'
  },
  {
    type: 'community_comment',
    category: 'communities',
    priority: 'medium',
    title: 'Comment on Your Post',
    message: 'Sarah commented on your post about delivery tips',
    actionUrl: 'communities',
    actionLabel: 'View Comment'
  },

  // Payment Notifications
  {
    type: 'payment_successful',
    category: 'payments',
    priority: 'medium',
    title: 'Payment Processed',
    message: '$12.50 charged for your Pizza Palace order',
    actionUrl: 'wallet',
    actionLabel: 'View Receipt'
  },
  {
    type: 'cashback_earned',
    category: 'payments',
    priority: 'medium',
    title: '💳 Cashback Earned!',
    message: 'You earned $2.50 cashback on your last order',
    actionUrl: 'wallet',
    actionLabel: 'View Balance'
  },

  // Promotion Notifications
  {
    type: 'promo_exclusive_offer',
    category: 'promotions',
    priority: 'high',
    title: '🎁 Exclusive Offer',
    message: '20% off your next 3 food deliveries! Valid for 48 hours.',
    actionUrl: 'offers',
    actionLabel: 'Claim Now'
  },
  {
    type: 'promo_expiring_soon',
    category: 'promotions',
    priority: 'medium',
    title: '⏰ Offer Expiring Soon',
    message: 'Your $10 off coupon expires in 24 hours. Use it now!',
    actionUrl: 'offers',
    actionLabel: 'Use Coupon'
  },

  // Rewards Notifications
  {
    type: 'rewards_points_earned',
    category: 'rewards',
    priority: 'low',
    title: '⭐ Points Earned',
    message: 'You earned 250 points! Total: 3,240 points',
    actionUrl: 'wallet',
    actionLabel: 'View Rewards'
  },
  {
    type: 'rewards_badge_unlocked',
    category: 'rewards',
    priority: 'medium',
    title: '🏆 Badge Unlocked!',
    message: 'You unlocked the "Speed Demon" badge for 50 deliveries',
    actionUrl: 'profile',
    actionLabel: 'View Badges'
  },

  // Safety Notifications
  {
    type: 'safety_share_trip',
    category: 'safety',
    priority: 'high',
    title: '🛡️ Trip Shared',
    message: 'Your live location is now shared with emergency contacts',
    actionUrl: 'tracking',
    actionLabel: 'View Status'
  },

  // Subscription Notifications
  {
    type: 'subscription_activated',
    category: 'subscription',
    priority: 'high',
    title: '👑 Welcome to Portal Plus!',
    message: 'Your subscription is active. Enjoy zero fees and premium features!',
    actionUrl: 'subscription',
    actionLabel: 'Explore Benefits'
  }
];

export function useNotificationSimulator() {
  const { addNotification } = useNotifications();

  const sendRandomNotification = () => {
    const template = NOTIFICATION_TEMPLATES[Math.floor(Math.random() * NOTIFICATION_TEMPLATES.length)];
    
    // Replace placeholders with realistic data
    const locations = [
      '123 Main St',
      '456 Oak Ave',
      '789 Pine Rd',
      '321 Market St',
      '654 Broadway'
    ];

    const message = template.message
      .replace('{pickup}', locations[Math.floor(Math.random() * locations.length)])
      .replace('{dropoff}', locations[Math.floor(Math.random() * locations.length)]);

    addNotification({
      type: template.type,
      category: template.category,
      priority: template.priority,
      title: template.title,
      message,
      actionUrl: template.actionUrl,
      actionLabel: template.actionLabel
    });
  };

  const sendNotificationByType = (type: NotificationType) => {
    const template = NOTIFICATION_TEMPLATES.find(t => t.type === type);
    if (template) {
      addNotification({
        type: template.type,
        category: template.category,
        priority: template.priority,
        title: template.title,
        message: template.message,
        actionUrl: template.actionUrl,
        actionLabel: template.actionLabel
      });
    }
  };

  const sendNotificationByCategory = (category: NotificationCategory) => {
    const templates = NOTIFICATION_TEMPLATES.filter(t => t.category === category);
    if (templates.length > 0) {
      const template = templates[Math.floor(Math.random() * templates.length)];
      addNotification({
        type: template.type,
        category: template.category,
        priority: template.priority,
        title: template.title,
        message: template.message,
        actionUrl: template.actionUrl,
        actionLabel: template.actionLabel
      });
    }
  };

  // Simulate real-time notifications
  const startSimulation = (intervalMs: number = 30000) => {
    const interval = setInterval(() => {
      sendRandomNotification();
    }, intervalMs);

    return () => clearInterval(interval);
  };

  return {
    sendRandomNotification,
    sendNotificationByType,
    sendNotificationByCategory,
    startSimulation
  };
}
