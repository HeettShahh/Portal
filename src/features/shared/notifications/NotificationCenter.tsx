import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { Input } from '../../../components/ui/input';
import { 
  Bell, BellOff, Check, Trash2, Settings, Search, Filter,
  Package, Car, UtensilsCrossed, MessageCircle, Sparkles,
  Users, CreditCard, Gift, Shield, Trophy, X, ChevronRight,
  Clock, Eye, EyeOff, Volume2, VolumeX, Smartphone
} from 'lucide-react';
import { useNotifications, NotificationCategory, Notification, NotificationPriority } from './NotificationContext';
import { toast } from 'sonner';

export const CATEGORY_CONFIG: Record<NotificationCategory, { icon: any; label: string; color: string }> = {
  package: { icon: Package, label: 'Packages', color: 'text-blue-600' },
  ride: { icon: Car, label: 'Rides', color: 'text-green-600' },
  food: { icon: UtensilsCrossed, label: 'Food', color: 'text-orange-600' },
  driver: { icon: Car, label: 'Driver', color: 'text-purple-600' },
  chat: { icon: MessageCircle, label: 'Messages', color: 'text-cyan-600' },
  ai: { icon: Sparkles, label: 'AI Insights', color: 'text-pink-600' },
  community: { icon: Users, label: 'Community', color: 'text-indigo-600' },
  payment: { icon: CreditCard, label: 'Payments', color: 'text-emerald-600' },
  promotion: { icon: Gift, label: 'Promotions', color: 'text-yellow-600' },
  system: { icon: Bell, label: 'System', color: 'text-gray-600' },
  social: { icon: Users, label: 'Social', color: 'text-rose-600' },
  security: { icon: Shield, label: 'Security', color: 'text-red-600' },
  achievement: { icon: Trophy, label: 'Achievements', color: 'text-amber-600' },
};

const PRIORITY_CONFIG: Record<NotificationPriority, { color: string; label: string }> = {
  low: { color: 'bg-gray-500', label: 'Low' },
  normal: { color: 'bg-blue-500', label: 'Normal' },
  high: { color: 'bg-orange-500', label: 'High' },
  urgent: { color: 'bg-red-500', label: 'Urgent' },
};

interface NotificationCenterProps {
  onBack: () => void;
  onNavigate: (page: string) => void;
}

export function NotificationCenter({ onBack, onNavigate }: NotificationCenterProps) {
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    getNotificationsByCategory,
  } = useNotifications();

  const [filter, setFilter] = useState<'all' | 'unread' | NotificationCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  // Filter notifications
  const filteredNotifications = notifications.filter(notification => {
    // Filter by category/read status
    if (filter === 'unread' && notification.read) return false;
    if (filter !== 'all' && filter !== 'unread' && notification.category !== filter) return false;

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        notification.title.toLowerCase().includes(query) ||
        notification.message.toLowerCase().includes(query)
      );
    }

    return true;
  });

  // Group notifications by date
  const groupedNotifications = filteredNotifications.reduce((groups, notification) => {
    const date = new Date(notification.timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let group = 'Older';
    if (date.toDateString() === today.toDateString()) {
      group = 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      group = 'Yesterday';
    }

    if (!groups[group]) {
      groups[group] = [];
    }
    groups[group].push(notification);
    return groups;
  }, {} as Record<string, Notification[]>);

  const handleNotificationClick = (notification: Notification) => {
    markAsRead(notification.id);
    if (notification.actionUrl) {
      onNavigate(notification.actionUrl);
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    return date.toLocaleDateString();
  };

  if (showSettings) {
    return <NotificationSettings onBack={() => setShowSettings(false)} />;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-linear-to-r from-blue-600 via-purple-600 to-pink-600 text-white p-6"
      >
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <Button
              onClick={onBack}
              variant="ghost"
              className="text-white hover:bg-white/20"
            >
              ← Back
            </Button>
            <Button
              onClick={() => setShowSettings(true)}
              variant="ghost"
              className="text-white hover:bg-white/20"
            >
              <Settings className="w-5 h-5" />
            </Button>
          </div>
          <div className="flex items-center gap-3 mb-2">
            <Bell className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Notifications</h1>
            {unreadCount > 0 && (
              <Badge className="bg-red-500 text-white">
                {unreadCount}
              </Badge>
            )}
          </div>
          <p className="text-white/90">
            Stay updated with all your Portal activities
          </p>
        </div>
      </motion.div>

      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {/* Controls */}
        <Card className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                placeholder="Search notifications..."
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              {unreadCount > 0 && (
                <Button
                  onClick={() => {
                    markAllAsRead();
                    toast.success('All notifications marked as read');
                  }}
                  variant="outline"
                  size="sm"
                >
                  <Check className="w-4 h-4 mr-2" />
                  Mark All Read
                </Button>
              )}
              {notifications.length > 0 && (
                <Button
                  onClick={() => {
                    clearAll();
                    toast.success('All notifications cleared');
                  }}
                  variant="outline"
                  size="sm"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear All
                </Button>
              )}
            </div>
          </div>
        </Card>

        {/* Filters */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          <Button
            variant={filter === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('all')}
          >
            All
          </Button>
          <Button
            variant={filter === 'unread' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter('unread')}
          >
            Unread {unreadCount > 0 && `(${unreadCount})`}
          </Button>
          {Object.entries(CATEGORY_CONFIG).map(([category, config]) => {
            const count = getNotificationsByCategory(category as NotificationCategory).length;
            if (count === 0) return null;

            const Icon = config.icon;
            return (
              <Button
                key={category}
                variant={filter === category ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter(category as NotificationCategory)}
              >
                <Icon className="w-4 h-4 mr-2" />
                {config.label} ({count})
              </Button>
            );
          })}
        </div>

        {/* Notifications List */}
        {filteredNotifications.length === 0 ? (
          <Card className="p-12 text-center">
            <Bell className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-bold mb-2">No Notifications</h3>
            <p className="text-muted-foreground">
              {searchQuery
                ? 'No notifications match your search'
                : filter === 'unread'
                ? "You're all caught up!"
                : 'You have no notifications yet'}
            </p>
          </Card>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedNotifications).map(([group, groupNotifications]) => (
              <div key={group}>
                <h3 className="text-sm font-semibold text-muted-foreground mb-3 px-2">
                  {group}
                </h3>
                <div className="space-y-2">
                  <AnimatePresence>
                    {groupNotifications.map((notification) => (
                      <NotificationItem
                        key={notification.id}
                        notification={notification}
                        onClick={() => handleNotificationClick(notification)}
                        onDelete={() => {
                          deleteNotification(notification.id);
                          toast.success('Notification deleted');
                        }}
                        onMarkRead={() => markAsRead(notification.id)}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function NotificationItem({
  notification,
  onClick,
  onDelete,
  onMarkRead,
}: {
  notification: Notification;
  onClick: () => void;
  onDelete: () => void;
  onMarkRead: () => void;
}) {
  const categoryConfig = CATEGORY_CONFIG[notification.category];
  const priorityConfig = PRIORITY_CONFIG[notification.priority];
  const Icon = categoryConfig.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      layout
    >
      <Card
        className={`p-4 cursor-pointer transition-all hover:shadow-md ${
          !notification.read ? 'border-l-4 border-l-blue-500 bg-blue-50 dark:bg-blue-950/20' : ''
        }`}
        onClick={onClick}
      >
        <div className="flex gap-4">
          {/* Icon */}
          <div className={`w-10 h-10 rounded-full bg-linear-to-br ${
            notification.priority === 'urgent' ? 'from-red-500 to-orange-500' :
            notification.priority === 'high' ? 'from-orange-500 to-yellow-500' :
            'from-blue-500 to-purple-500'
          } flex items-center justify-center shrink-0`}>
            {notification.icon ? (
              <span className="text-xl">{notification.icon}</span>
            ) : (
              <Icon className="w-5 h-5 text-white" />
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h4 className="font-semibold">{notification.title}</h4>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs text-muted-foreground">
                  {formatTime(notification.timestamp)}
                </span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mb-2">
              {notification.message}
            </p>
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="outline" className="text-xs">
                <Icon className="w-3 h-3 mr-1" />
                {categoryConfig.label}
              </Badge>
              {notification.priority !== 'normal' && (
                <Badge className={`${priorityConfig.color} text-white text-xs`}>
                  {priorityConfig.label}
                </Badge>
              )}
              {notification.actionLabel && (
                <Button
                  size="sm"
                  variant="link"
                  className="h-auto p-0 text-xs"
                  onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                    e.stopPropagation();
                    onClick();
                  }}
                >
                  {notification.actionLabel}
                  <ChevronRight className="w-3 h-3 ml-1" />
                </Button>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2 shrink-0">
            {!notification.read && (
              <Button
                size="sm"
                variant="ghost"
                onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                  e.stopPropagation();
                  onMarkRead();
                }}
                title="Mark as read"
              >
                <Check className="w-4 h-4" />
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                e.stopPropagation();
                onDelete();
              }}
              title="Delete"
            >
              <Trash2 className="w-4 h-4 text-red-600" />
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

function NotificationSettings({ onBack }: { onBack: () => void }) {
  const { preferences, updatePreferences } = useNotifications();
  const [localPrefs, setLocalPrefs] = useState(preferences);

  const handleSave = () => {
    updatePreferences(localPrefs);
    toast.success('Notification preferences saved');
    onBack();
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-linear-to-r from-purple-600 to-pink-600 text-white p-6"
      >
        <div className="max-w-4xl mx-auto">
          <Button
            onClick={onBack}
            variant="ghost"
            className="text-white hover:bg-white/20 mb-4"
          >
            ← Back
          </Button>
          <div className="flex items-center gap-3">
            <Settings className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Notification Settings</h1>
          </div>
          <p className="text-white/90">Customize how you receive notifications</p>
        </div>
      </motion.div>

      <div className="max-w-4xl mx-auto p-6 space-y-6">
        {/* General Settings */}
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">General Settings</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                {localPrefs.soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                <div>
                  <div className="font-semibold">Sound</div>
                  <div className="text-sm text-muted-foreground">Play sound for notifications</div>
                </div>
              </div>
              <Button
                variant={localPrefs.soundEnabled ? 'default' : 'outline'}
                onClick={() => setLocalPrefs({ ...localPrefs, soundEnabled: !localPrefs.soundEnabled })}
              >
                {localPrefs.soundEnabled ? 'Enabled' : 'Disabled'}
              </Button>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <Smartphone className="w-5 h-5" />
                <div>
                  <div className="font-semibold">Vibration</div>
                  <div className="text-sm text-muted-foreground">Vibrate device for notifications</div>
                </div>
              </div>
              <Button
                variant={localPrefs.vibrationEnabled ? 'default' : 'outline'}
                onClick={() => setLocalPrefs({ ...localPrefs, vibrationEnabled: !localPrefs.vibrationEnabled })}
              >
                {localPrefs.vibrationEnabled ? 'Enabled' : 'Disabled'}
              </Button>
            </div>
          </div>
        </Card>

        {/* Do Not Disturb */}
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">Do Not Disturb</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                {localPrefs.doNotDisturb.enabled ? <BellOff className="w-5 h-5" /> : <Bell className="w-5 h-5" />}
                <div>
                  <div className="font-semibold">Enable Do Not Disturb</div>
                  <div className="text-sm text-muted-foreground">
                    Only urgent notifications during DND hours
                  </div>
                </div>
              </div>
              <Button
                variant={localPrefs.doNotDisturb.enabled ? 'default' : 'outline'}
                onClick={() => setLocalPrefs({
                  ...localPrefs,
                  doNotDisturb: { ...localPrefs.doNotDisturb, enabled: !localPrefs.doNotDisturb.enabled }
                })}
              >
                {localPrefs.doNotDisturb.enabled ? 'Enabled' : 'Disabled'}
              </Button>
            </div>

            {localPrefs.doNotDisturb.enabled && (
              <div className="p-4 border rounded-lg space-y-3">
                <div>
                  <label className="text-sm font-medium mb-2 block">Start Time</label>
                  <Input
                    type="time"
                    value={localPrefs.doNotDisturb.start}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLocalPrefs({
                      ...localPrefs,
                      doNotDisturb: { ...localPrefs.doNotDisturb, start: e.target.value }
                    })}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">End Time</label>
                  <Input
                    type="time"
                    value={localPrefs.doNotDisturb.end}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLocalPrefs({
                      ...localPrefs,
                      doNotDisturb: { ...localPrefs.doNotDisturb, end: e.target.value }
                    })}
                  />
                </div>
              </div>
            )}
          </div>
        </Card>

        {/* Category Preferences */}
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">Notification Categories</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Choose how you want to receive notifications for each category
          </p>
          <div className="space-y-3">
            {Object.entries(CATEGORY_CONFIG).map(([category, config]) => {
              const Icon = config.icon;
              const prefs = localPrefs.categories[category as NotificationCategory];

              return (
                <div key={category} className="p-4 border rounded-lg">
                  <div className="flex items-center gap-3 mb-3">
                    <Icon className={`w-5 h-5 ${config.color}`} />
                    <span className="font-semibold">{config.label}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <Button
                      size="sm"
                      variant={prefs.inApp ? 'default' : 'outline'}
                      onClick={() => setLocalPrefs({
                        ...localPrefs,
                        categories: {
                          ...localPrefs.categories,
                          [category]: { ...prefs, inApp: !prefs.inApp }
                        }
                      })}
                    >
                      In-App
                    </Button>
                    <Button
                      size="sm"
                      variant={prefs.push ? 'default' : 'outline'}
                      onClick={() => setLocalPrefs({
                        ...localPrefs,
                        categories: {
                          ...localPrefs.categories,
                          [category]: { ...prefs, push: !prefs.push }
                        }
                      })}
                    >
                      Push
                    </Button>
                    <Button
                      size="sm"
                      variant={prefs.email ? 'default' : 'outline'}
                      onClick={() => setLocalPrefs({
                        ...localPrefs,
                        categories: {
                          ...localPrefs.categories,
                          [category]: { ...prefs, email: !prefs.email }
                        }
                      })}
                    >
                      Email
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Save Button */}
        <div className="flex gap-3">
          <Button onClick={handleSave} className="flex-1" size="lg">
            <Check className="w-5 h-5 mr-2" />
            Save Preferences
          </Button>
          <Button onClick={onBack} variant="outline" size="lg">
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}

function formatTime(timestamp: string) {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
  return date.toLocaleDateString();
}
