import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';

export type NotificationCategory = 
  | 'package' 
  | 'ride' 
  | 'food' 
  | 'driver' 
  | 'chat' 
  | 'ai' 
  | 'community'
  | 'payment'
  | 'promotion'
  | 'system'
  | 'social'
  | 'security'
  | 'achievement';

export type NotificationPriority = 'low' | 'normal' | 'high' | 'urgent';

export interface Notification {
  id: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  actionUrl?: string;
  actionLabel?: string;
  icon?: string;
  imageUrl?: string;
  metadata?: Record<string, any>;
}

export interface NotificationPreferences {
  categories: Record<NotificationCategory, {
    inApp: boolean;
    push: boolean;
    email: boolean;
  }>;
  doNotDisturb: {
    enabled: boolean;
    start: string; // HH:mm format
    end: string;
  };
  soundEnabled: boolean;
  vibrationEnabled: boolean;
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
  updatePreferences: (preferences: Partial<NotificationPreferences>) => void;
  getNotificationsByCategory: (category: NotificationCategory) => Notification[];
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// Default preferences
const DEFAULT_PREFERENCES: NotificationPreferences = {
  categories: {
    package: { inApp: true, push: true, email: true },
    ride: { inApp: true, push: true, email: true },
    food: { inApp: true, push: true, email: true },
    driver: { inApp: true, push: true, email: true },
    chat: { inApp: true, push: true, email: false },
    ai: { inApp: true, push: false, email: false },
    community: { inApp: true, push: false, email: false },
    payment: { inApp: true, push: true, email: true },
    promotion: { inApp: true, push: false, email: true },
    system: { inApp: true, push: true, email: false },
    social: { inApp: true, push: false, email: false },
    security: { inApp: true, push: true, email: true },
    achievement: { inApp: true, push: true, email: false },
  },
  doNotDisturb: {
    enabled: false,
    start: '22:00',
    end: '08:00',
  },
  soundEnabled: true,
  vibrationEnabled: true,
};

// Mock notifications for demo
const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    category: 'package',
    priority: 'high',
    title: 'Package Delivered! 📦',
    message: 'Your package to 123 Main St has been delivered successfully.',
    timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
    read: false,
    actionUrl: 'order-history',
    actionLabel: 'View Details',
    icon: '📦'
  },
  {
    id: '2',
    category: 'ride',
    priority: 'urgent',
    title: 'Driver Arriving Soon 🚗',
    message: 'James will arrive in 2 minutes. Toyota Camry - ABC 1234',
    timestamp: new Date(Date.now() - 10 * 60000).toISOString(),
    read: false,
    actionUrl: 'tracking',
    actionLabel: 'Track',
    icon: '🚗'
  },
  {
    id: '3',
    category: 'food',
    priority: 'normal',
    title: 'Order Confirmed 🍕',
    message: 'Your order from Pizza Palace is being prepared. Est. 25 mins.',
    timestamp: new Date(Date.now() - 20 * 60000).toISOString(),
    read: false,
    icon: '🍕'
  },
  {
    id: '4',
    category: 'chat',
    priority: 'normal',
    title: 'New Message from Sarah',
    message: 'Thanks for the quick delivery! Left a 5-star review.',
    timestamp: new Date(Date.now() - 30 * 60000).toISOString(),
    read: false,
    actionUrl: 'messaging',
    icon: '💬'
  },
  {
    id: '5',
    category: 'ai',
    priority: 'low',
    title: '🤖 Smart Suggestion',
    message: 'Based on your schedule, book your morning ride now and save 15%.',
    timestamp: new Date(Date.now() - 60 * 60000).toISOString(),
    read: false,
    actionUrl: 'ride-request',
    actionLabel: 'Book Now'
  },
  {
    id: '6',
    category: 'payment',
    priority: 'high',
    title: 'Payment Successful 💳',
    message: '$45.50 charged to Visa •••• 1234. Receipt sent to email.',
    timestamp: new Date(Date.now() - 90 * 60000).toISOString(),
    read: true,
    icon: '💳'
  },
  {
    id: '7',
    category: 'promotion',
    priority: 'normal',
    title: '🎉 Weekend Special!',
    message: 'Get 20% off all food deliveries this weekend. Use code: WEEKEND20',
    timestamp: new Date(Date.now() - 120 * 60000).toISOString(),
    read: true,
    actionUrl: 'eats-browse',
    actionLabel: 'Order Now'
  },
  {
    id: '8',
    category: 'community',
    priority: 'low',
    title: 'New Post in Tech Community',
    message: 'John shared "Best practices for efficient deliveries"',
    timestamp: new Date(Date.now() - 180 * 60000).toISOString(),
    read: true,
    actionUrl: 'communities',
    icon: '👥'
  },
  {
    id: '9',
    category: 'achievement',
    priority: 'normal',
    title: '🏆 Achievement Unlocked!',
    message: 'You\'ve completed 50 deliveries! Earned "Veteran User" badge.',
    timestamp: new Date(Date.now() - 240 * 60000).toISOString(),
    read: true,
    actionUrl: 'profile',
    actionLabel: 'View Badge'
  },
  {
    id: '10',
    category: 'security',
    priority: 'high',
    title: '🔒 New Login Detected',
    message: 'New login from iPhone in San Francisco. Was this you?',
    timestamp: new Date(Date.now() - 300 * 60000).toISOString(),
    read: true,
    actionUrl: 'settings',
    actionLabel: 'Review'
  }
];

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [preferences, setPreferences] = useState<NotificationPreferences>(DEFAULT_PREFERENCES);

  // Load from localStorage on mount
  useEffect(() => {
    const savedNotifications = localStorage.getItem('portal_notifications');
    const savedPreferences = localStorage.getItem('portal_notification_preferences');

    if (savedNotifications) {
      try {
        setNotifications(JSON.parse(savedNotifications));
      } catch (error) {
        console.error('Error loading notifications:', error);
        setNotifications(MOCK_NOTIFICATIONS);
      }
    } else {
      setNotifications(MOCK_NOTIFICATIONS);
    }

    if (savedPreferences) {
      try {
        setPreferences(JSON.parse(savedPreferences));
      } catch (error) {
        console.error('Error loading preferences:', error);
      }
    }
  }, []);

  // Save to localStorage when notifications change
  useEffect(() => {
    localStorage.setItem('portal_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Save preferences to localStorage
  useEffect(() => {
    localStorage.setItem('portal_notification_preferences', JSON.stringify(preferences));
  }, [preferences]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    // Check if notifications are enabled for this category
    if (!preferences.categories[notification.category]?.inApp) {
      return;
    }

    // Check do not disturb
    if (preferences.doNotDisturb.enabled) {
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      const { start, end } = preferences.doNotDisturb;
      
      // Simple time range check (doesn't handle overnight ranges perfectly, but works for demo)
      if (currentTime >= start || currentTime <= end) {
        // In DND mode, only allow urgent notifications
        if (notification.priority !== 'urgent') {
          return;
        }
      }
    }

    const newNotification: Notification = {
      ...notification,
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      read: false,
    };

    setNotifications(prev => [newNotification, ...prev]);

    // Play sound if enabled
    if (preferences.soundEnabled) {
      playNotificationSound();
    }

    // Vibrate if enabled
    if (preferences.vibrationEnabled && 'vibrate' in navigator) {
      navigator.vibrate([200, 100, 200]);
    }

    // Request push notification permission if enabled
    if (preferences.categories[notification.category]?.push) {
      requestPushNotification(newNotification);
    }
  }, [preferences]);

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev =>
      prev.map(n => ({ ...n, read: true }))
    );
  }, []);

  const deleteNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const updatePreferences = useCallback((newPreferences: Partial<NotificationPreferences>) => {
    setPreferences(prev => ({
      ...prev,
      ...newPreferences,
      categories: {
        ...prev.categories,
        ...(newPreferences.categories || {}),
      },
      doNotDisturb: {
        ...prev.doNotDisturb,
        ...(newPreferences.doNotDisturb || {}),
      },
    }));
  }, []);

  const getNotificationsByCategory = useCallback((category: NotificationCategory) => {
    return notifications.filter(n => n.category === category);
  }, [notifications]);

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
        getNotificationsByCategory,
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

// Helper function to play notification sound
function playNotificationSound() {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    gainNode.gain.value = 0.1;

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
  } catch (error) {
    // Silently fail if audio not supported
  }
}

// Helper function to request push notification
async function requestPushNotification(notification: Notification) {
  if (!('Notification' in window)) {
    return;
  }

  try {
    const permission = await Notification.requestPermission();
    
    if (permission === 'granted') {
      new Notification(notification.title, {
        body: notification.message,
        icon: '/vite.svg',
        badge: '/vite.svg',
        tag: notification.id,
        requireInteraction: notification.priority === 'urgent',
        silent: false,
      });
    }
  } catch (error) {
    // Silently fail if notifications not supported
  }
}
