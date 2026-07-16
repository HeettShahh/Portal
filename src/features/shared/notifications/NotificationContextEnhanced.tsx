import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { toast } from 'sonner';

export type NotificationCategory = 
  | 'packages' 
  | 'rides' 
  | 'food' 
  | 'drivers'
  | 'chats'
  | 'ai'
  | 'communities'
  | 'payments'
  | 'promotions'
  | 'social'
  | 'system'
  | 'rewards'
  | 'safety'
  | 'subscription';

export type NotificationPriority = 'low' | 'medium' | 'high' | 'urgent';

export type NotificationType = 
  // Package Notifications
  | 'package_request_confirmed'
  | 'package_driver_assigned'
  | 'package_picked_up'
  | 'package_in_transit'
  | 'package_nearby'
  | 'package_delivered'
  | 'package_delayed'
  | 'package_cancelled'
  
  // Ride Notifications
  | 'ride_request_confirmed'
  | 'ride_driver_assigned'
  | 'ride_driver_arriving'
  | 'ride_driver_arrived'
  | 'ride_in_progress'
  | 'ride_completed'
  | 'ride_cancelled'
  
  // Food Notifications
  | 'food_order_confirmed'
  | 'food_restaurant_preparing'
  | 'food_ready_for_pickup'
  | 'food_driver_assigned'
  | 'food_out_for_delivery'
  | 'food_delivered'
  
  // Driver Notifications
  | 'driver_new_request'
  | 'driver_request_accepted'
  | 'driver_request_cancelled'
  | 'driver_payment_received'
  | 'driver_rating_received'
  | 'driver_bonus_earned'
  | 'driver_tier_upgraded'
  | 'driver_quest_completed'
  
  // Chat Notifications
  | 'chat_new_message'
  | 'chat_group_message'
  | 'chat_mention'
  | 'chat_driver_message'
  | 'chat_support_reply'
  
  // AI Notifications
  | 'ai_recommendation'
  | 'ai_route_suggestion'
  | 'ai_price_alert'
  | 'ai_savings_tip'
  | 'ai_insight'
  
  // Community Notifications
  | 'community_new_post'
  | 'community_comment'
  | 'community_like'
  | 'community_member_joined'
  | 'community_event'
  
  // Payment Notifications
  | 'payment_successful'
  | 'payment_failed'
  | 'payment_method_expiring'
  | 'refund_processed'
  | 'cashback_earned'
  
  // Promotion Notifications
  | 'promo_new_deal'
  | 'promo_expiring_soon'
  | 'promo_exclusive_offer'
  | 'promo_referral_bonus'
  
  // Social Notifications
  | 'social_friend_request'
  | 'social_friend_accepted'
  | 'social_share_received'
  | 'social_leaderboard_update'
  
  // System Notifications
  | 'system_maintenance'
  | 'system_update'
  | 'system_security_alert'
  | 'system_terms_update'
  
  // Rewards Notifications
  | 'rewards_points_earned'
  | 'rewards_level_up'
  | 'rewards_badge_unlocked'
  | 'rewards_streak_milestone'
  
  // Safety Notifications
  | 'safety_share_trip'
  | 'safety_sos_activated'
  | 'safety_emergency_contact'
  | 'safety_verification_required'
  
  // Subscription Notifications
  | 'subscription_activated'
  | 'subscription_renewed'
  | 'subscription_expiring'
  | 'subscription_payment_failed'
  | 'subscription_upgrade_available';

export interface Notification {
  id: string;
  type: NotificationType;
  category: NotificationCategory;
  priority: NotificationPriority;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionUrl?: string;
  actionLabel?: string;
  imageUrl?: string;
  metadata?: Record<string, any>;
}

export interface NotificationPreferences {
  [key: string]: {
    inApp: boolean;
    push: boolean;
    email: boolean;
    sms: boolean;
  };
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  preferences: NotificationPreferences;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: string) => void;
  clearAll: () => void;
  updatePreferences: (preferences: NotificationPreferences) => void;
  filterByCategory: (category: NotificationCategory | 'all') => Notification[];
  filterByRead: (read: boolean) => Notification[];
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

const DEFAULT_PREFERENCES: NotificationPreferences = {
  packages: { inApp: true, push: true, email: true, sms: false },
  rides: { inApp: true, push: true, email: false, sms: true },
  food: { inApp: true, push: true, email: false, sms: false },
  drivers: { inApp: true, push: true, email: true, sms: true },
  chats: { inApp: true, push: true, email: false, sms: false },
  ai: { inApp: true, push: false, email: false, sms: false },
  communities: { inApp: true, push: false, email: false, sms: false },
  payments: { inApp: true, push: true, email: true, sms: true },
  promotions: { inApp: true, push: false, email: true, sms: false },
  social: { inApp: true, push: true, email: false, sms: false },
  system: { inApp: true, push: true, email: true, sms: false },
  rewards: { inApp: true, push: true, email: false, sms: false },
  safety: { inApp: true, push: true, email: true, sms: true },
  subscription: { inApp: true, push: true, email: true, sms: false },
};

// Mock notifications for demo
const MOCK_NOTIFICATIONS: Omit<Notification, 'id' | 'timestamp' | 'read'>[] = [
  {
    type: 'package_driver_assigned',
    category: 'packages',
    priority: 'high',
    title: 'Driver Assigned to Your Package',
    message: 'Michael is on the way to pick up your package from 123 Main St.',
    actionUrl: 'tracking',
    actionLabel: 'Track Package'
  },
  {
    type: 'food_out_for_delivery',
    category: 'food',
    priority: 'high',
    title: 'Your Food is On the Way!',
    message: 'Sarah is delivering your order from Pizza Palace. ETA: 15 minutes.',
    actionUrl: 'tracking',
    actionLabel: 'Track Order'
  },
  {
    type: 'chat_new_message',
    category: 'chats',
    priority: 'medium',
    title: 'New Message from Driver',
    message: 'Michael: "Just picked up your package! On my way."',
    actionUrl: 'messaging',
    actionLabel: 'Reply'
  },
  {
    type: 'ai_recommendation',
    category: 'ai',
    priority: 'low',
    title: '💡 Smart Suggestion',
    message: 'Based on your delivery patterns, you could save $45/month by upgrading to Portal Plus.',
    actionUrl: 'subscription',
    actionLabel: 'View Plans'
  },
  {
    type: 'rewards_points_earned',
    category: 'rewards',
    priority: 'low',
    title: '⭐ Points Earned!',
    message: 'You earned 250 points from your last delivery. Total: 3,240 points.',
    actionUrl: 'wallet',
    actionLabel: 'View Rewards'
  },
  {
    type: 'promo_exclusive_offer',
    category: 'promotions',
    priority: 'medium',
    title: '🎁 Exclusive Offer for You',
    message: 'Get 20% off your next 3 food deliveries! Valid for 48 hours.',
    actionUrl: 'offers',
    actionLabel: 'Claim Offer'
  },
  {
    type: 'community_new_post',
    category: 'communities',
    priority: 'low',
    title: 'New Post in SF Drivers',
    message: 'Alex shared tips for navigating downtown traffic during rush hour.',
    actionUrl: 'communities',
    actionLabel: 'Read Post'
  },
  {
    type: 'driver_new_request',
    category: 'drivers',
    priority: 'urgent',
    title: '🚨 New Delivery Request',
    message: 'Package pickup in your area - $45 payout + $10 bonus. 2.3 miles away.',
    actionUrl: 'driver-jobs',
    actionLabel: 'View Request'
  },
  {
    type: 'payment_successful',
    category: 'payments',
    priority: 'medium',
    title: 'Payment Processed',
    message: '$12.50 charged for your Pizza Palace order.',
    actionUrl: 'wallet',
    actionLabel: 'View Receipt'
  },
  {
    type: 'subscription_activated',
    category: 'subscription',
    priority: 'high',
    title: '👑 Welcome to Portal Plus!',
    message: 'Your subscription is now active. Enjoy zero fees and premium features!',
    actionUrl: 'subscription',
    actionLabel: 'Explore Features'
  }
];

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [preferences, setPreferences] = useState<NotificationPreferences>(DEFAULT_PREFERENCES);

  // Load from localStorage
  useEffect(() => {
    const savedNotifications = localStorage.getItem('portal_notifications');
    const savedPreferences = localStorage.getItem('portal_notification_preferences');
    
    if (savedNotifications) {
      try {
        setNotifications(JSON.parse(savedNotifications));
      } catch (error) {
        console.error('Error loading notifications:', error);
      }
    } else {
      // Add mock notifications on first load
      const mockWithIds = MOCK_NOTIFICATIONS.map((notif, index) => ({
        ...notif,
        id: `mock-${index}-${Date.now()}`,
        timestamp: new Date(Date.now() - index * 3600000).toISOString(), // Stagger by hours
        read: index > 2 // First 3 unread
      }));
      setNotifications(mockWithIds);
    }
    
    if (savedPreferences) {
      try {
        setPreferences(JSON.parse(savedPreferences));
      } catch (error) {
        console.error('Error loading preferences:', error);
      }
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('portal_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('portal_notification_preferences', JSON.stringify(preferences));
  }, [preferences]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const addNotification = (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: `notif-${Date.now()}-${Math.random()}`,
      timestamp: new Date().toISOString(),
      read: false
    };

    setNotifications(prev => [newNotification, ...prev]);

    // Show toast if in-app notifications enabled for this category
    if (preferences[notification.category]?.inApp) {
      const priorityConfig = {
        urgent: { duration: 10000, className: 'bg-red-600' },
        high: { duration: 5000, className: 'bg-orange-600' },
        medium: { duration: 3000, className: 'bg-blue-600' },
        low: { duration: 2000, className: 'bg-gray-600' }
      };

      const config = priorityConfig[notification.priority];
      
      toast(notification.title, {
        description: notification.message,
        duration: config.duration,
        action: notification.actionLabel && notification.actionUrl ? {
          label: notification.actionLabel,
          onClick: () => {
            // Handle navigation
            window.dispatchEvent(new CustomEvent('portal-navigate', { 
              detail: notification.actionUrl 
            }));
          }
        } : undefined
      });
    }

    // Simulate push notification (would be real in production)
    if (preferences[notification.category]?.push && 'Notification' in window) {
      // Request permission and show push notification
      if (Notification.permission === 'granted') {
        new Notification(notification.title, {
          body: notification.message,
          icon: '/vite.svg',
          badge: '/vite.svg'
        });
      }
    }
  };

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(notif =>
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notif => ({ ...notif, read: true }))
    );
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  const updatePreferences = (newPreferences: NotificationPreferences) => {
    setPreferences(newPreferences);
  };

  const filterByCategory = (category: NotificationCategory | 'all') => {
    if (category === 'all') return notifications;
    return notifications.filter(n => n.category === category);
  };

  const filterByRead = (read: boolean) => {
    return notifications.filter(n => n.read === read);
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        preferences,
        addNotification,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        clearAll,
        updatePreferences,
        filterByCategory,
        filterByRead
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}
