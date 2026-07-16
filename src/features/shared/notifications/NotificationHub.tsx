import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { Input } from '../../../components/ui/input';
import { 
  Bell, BellOff, Package, Car, UtensilsCrossed, MessageCircle,
  Brain, Users, CreditCard, Gift, TrendingUp, Shield, Crown,
  Check, X, Trash2, Settings, Filter, Search, CheckCheck,
  Clock, AlertCircle, ChevronRight
} from 'lucide-react';
import { useNotifications, NotificationCategory, Notification } from '../notifications/NotificationContextEnhanced';
import { useSubscription } from '../context/SubscriptionContext';
import { UpgradePrompt } from '../components/subscription/UpgradePrompt';
import { toast } from 'sonner';
import { AppMode } from '../../../types';

interface NotificationHubPageProps {
  onBack: () => void;
  onNavigate: (page: string) => void;
  // Added to handle feature checking correctly
  userType?: AppMode; 
}

export function NotificationHubPage({ onBack, onNavigate, userType = 'user' }: NotificationHubPageProps) {
  const {
    notifications,
    unreadCount,
    preferences,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    updatePreferences,
    filterByCategory,
    filterByRead
  } = useNotifications();

  // FIX: Use hasFeature from context
  const { hasFeature } = useSubscription();
  
  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'read'>('all');
  const [selectedCategory, setSelectedCategory] = useState<NotificationCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [showUpgradePrompt, setShowUpgradePrompt] = useState(false);

  const categoryConfig: Record<NotificationCategory, { icon: any; label: string; color: string }> = {
    packages: { icon: Package, label: 'Packages', color: 'text-blue-600' },
    rides: { icon: Car, label: 'Rides', color: 'text-green-600' },
    food: { icon: UtensilsCrossed, label: 'Food', color: 'text-orange-600' },
    drivers: { icon: Car, label: 'Drivers', color: 'text-purple-600' },
    chats: { icon: MessageCircle, label: 'Chats', color: 'text-pink-600' },
    ai: { icon: Brain, label: 'AI', color: 'text-cyan-600' },
    communities: { icon: Users, label: 'Communities', color: 'text-indigo-600' },
    payments: { icon: CreditCard, label: 'Payments', color: 'text-emerald-600' },
    promotions: { icon: Gift, label: 'Promotions', color: 'text-yellow-600' },
    social: { icon: TrendingUp, label: 'Social', color: 'text-rose-600' },
    system: { icon: AlertCircle, label: 'System', color: 'text-gray-600' },
    rewards: { icon: TrendingUp, label: 'Rewards', color: 'text-amber-600' },
    safety: { icon: Shield, label: 'Safety', color: 'text-red-600' },
    subscription: { icon: Crown, label: 'Subscription', color: 'text-purple-600' }
  };

  const priorityConfig = {
    urgent: { color: 'bg-red-500', label: 'Urgent' },
    high: { color: 'bg-orange-500', label: 'High' },
    medium: { color: 'bg-blue-500', label: 'Medium' },
    low: { color: 'bg-gray-500', label: 'Low' }
  };

  // Helper to check for advanced analytics feature access
  const canAccessAdvanced = hasFeature(userType, 'advanced_analytics');

  // Filter notifications
  const getFilteredNotifications = () => {
    let filtered = notifications;

    // Filter by read status
    if (activeTab === 'unread') {
      filtered = filterByRead(false);
    } else if (activeTab === 'read') {
      filtered = filterByRead(true);
    }

    // Filter by category
    filtered = filterByCategory(selectedCategory);

    // Filter by search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        n =>
          n.title.toLowerCase().includes(query) ||
          n.message.toLowerCase().includes(query)
      );
    }

    return filtered;
  };

  const filteredNotifications = getFilteredNotifications();

  const handleNotificationClick = (notification: Notification) => {
    markAsRead(notification.id);
    if (notification.actionUrl) {
      onNavigate(notification.actionUrl);
    }
  };

  const handleTogglePreference = (category: string, channel: 'inApp' | 'push' | 'email' | 'sms') => {
    // Check if advanced notification settings require subscription
    if ((channel === 'email' || channel === 'sms') && !canAccessAdvanced) {
      setShowUpgradePrompt(true);
      return;
    }

    const newPreferences = {
      ...preferences,
      // @ts-ignore - Dynamic key access
      [category]: {
        // @ts-ignore
        ...preferences[category],
        // @ts-ignore
        [channel]: !preferences[category]?.[channel]
      }
    };
    updatePreferences(newPreferences);
    toast.success('Notification preferences updated');
  };

  const getCategoryCount = (category: NotificationCategory | 'all') => {
    return filterByCategory(category).filter(n => !n.read).length;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-linear-to-r from-blue-600 via-purple-600 to-pink-600 text-white p-6 sticky top-0 z-10 shadow-md"
      >
        <div className="max-w-7xl mx-auto">
          <Button
            onClick={onBack}
            variant="ghost"
            className="text-white hover:bg-white/20 mb-4 pl-0 hover:pl-2 transition-all"
          >
            ← Back
          </Button>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Bell className="w-8 h-8" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white" />
                )}
              </div>
              <div>
                <h1 className="text-3xl font-bold">Notifications</h1>
                <p className="text-white/90">
                  {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {unreadCount > 0 && (
                <Button
                  onClick={markAllAsRead}
                  variant="ghost"
                  className="text-white hover:bg-white/20"
                >
                  <CheckCheck className="w-4 h-4 mr-2" />
                  Mark All Read
                </Button>
              )}
              <Button
                onClick={() => setShowSettings(!showSettings)}
                variant="ghost"
                className={`text-white hover:bg-white/20 ${showSettings ? 'bg-white/20' : ''}`}
              >
                <Settings className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto p-4 md:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar - Categories */}
          <div className="lg:col-span-1 space-y-4">
            <Card className="p-4">
              <h2 className="font-bold text-lg mb-4">Categories</h2>
              <div className="space-y-1">
                <Button
                  variant={selectedCategory === 'all' ? 'default' : 'ghost'}
                  className="w-full justify-between"
                  onClick={() => setSelectedCategory('all')}
                >
                  <span className="flex items-center gap-2">
                    <Filter className="w-4 h-4" />
                    All
                  </span>
                  {getCategoryCount('all') > 0 && (
                    <Badge variant="secondary">{getCategoryCount('all')}</Badge>
                  )}
                </Button>
                {Object.entries(categoryConfig).map(([key, config]) => {
                  const Icon = config.icon;
                  const count = getCategoryCount(key as NotificationCategory);
                  return (
                    <Button
                      key={key}
                      variant={selectedCategory === key ? 'default' : 'ghost'}
                      className="w-full justify-between"
                      onClick={() => setSelectedCategory(key as NotificationCategory)}
                    >
                      <span className="flex items-center gap-2">
                        <Icon className={`w-4 h-4 ${config.color}`} />
                        {config.label}
                      </span>
                      {count > 0 && (
                        <Badge variant="secondary">{count}</Badge>
                      )}
                    </Button>
                  );
                })}
              </div>
            </Card>

            {/* Quick Stats */}
            <Card className="p-4 hidden lg:block">
              <h3 className="font-semibold mb-3">Quick Stats</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total</span>
                  <span className="font-bold">{notifications.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Unread</span>
                  <span className="font-bold text-blue-600">{unreadCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Today</span>
                  <span className="font-bold">
                    {notifications.filter(n => {
                      const today = new Date().toDateString();
                      return new Date(n.timestamp).toDateString() === today;
                    }).length}
                  </span>
                </div>
              </div>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Settings Panel */}
            <AnimatePresence>
              {showSettings && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-6 overflow-hidden"
                >
                  <Card className="p-6 border-blue-200 dark:border-blue-900 shadow-lg relative">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl font-bold flex items-center gap-2">
                        <Settings className="w-5 h-5" />
                        Notification Preferences
                      </h2>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowSettings(false)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left p-3">Category</th>
                            <th className="text-center p-3">In-App</th>
                            <th className="text-center p-3">Push</th>
                            <th className="text-center p-3">
                              <span className="flex items-center justify-center gap-1">
                                Email
                                {!canAccessAdvanced && (
                                  <Crown className="w-3 h-3 text-yellow-600" />
                                )}
                              </span>
                            </th>
                            <th className="text-center p-3">
                              <span className="flex items-center justify-center gap-1">
                                SMS
                                {!canAccessAdvanced && (
                                  <Crown className="w-3 h-3 text-yellow-600" />
                                )}
                              </span>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {Object.entries(categoryConfig).map(([key, config]) => {
                            const Icon = config.icon;
                            // @ts-ignore
                            const pref = preferences[key];
                            return (
                              <tr key={key} className="border-b hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors">
                                <td className="p-3">
                                  <div className="flex items-center gap-2">
                                    <Icon className={`w-4 h-4 ${config.color}`} />
                                    <span className="font-medium text-sm">{config.label}</span>
                                  </div>
                                </td>
                                <td className="text-center p-3">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleTogglePreference(key, 'inApp')}
                                    className="h-8 w-8 p-0"
                                  >
                                    {pref?.inApp ? (
                                      <Check className="w-4 h-4 text-green-600" />
                                    ) : (
                                      <X className="w-4 h-4 text-gray-400" />
                                    )}
                                  </Button>
                                </td>
                                <td className="text-center p-3">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleTogglePreference(key, 'push')}
                                    className="h-8 w-8 p-0"
                                  >
                                    {pref?.push ? (
                                      <Check className="w-4 h-4 text-green-600" />
                                    ) : (
                                      <X className="w-4 h-4 text-gray-400" />
                                    )}
                                  </Button>
                                </td>
                                <td className="text-center p-3">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleTogglePreference(key, 'email')}
                                    className="h-8 w-8 p-0"
                                  >
                                    {pref?.email ? (
                                      <Check className="w-4 h-4 text-green-600" />
                                    ) : (
                                      <X className="w-4 h-4 text-gray-400" />
                                    )}
                                  </Button>
                                </td>
                                <td className="text-center p-3">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleTogglePreference(key, 'sms')}
                                    className="h-8 w-8 p-0"
                                  >
                                    {pref?.sms ? (
                                      <Check className="w-4 h-4 text-green-600" />
                                    ) : (
                                      <X className="w-4 h-4 text-gray-400" />
                                    )}
                                  </Button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {!canAccessAdvanced && (
                      <div className="mt-4 p-4 bg-linear-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 rounded-lg border border-purple-100 dark:border-purple-900">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-full">
                            <Crown className="w-5 h-5 text-purple-600" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-purple-900 dark:text-purple-100">Upgrade for Email & SMS Notifications</h4>
                            <p className="text-sm text-purple-700 dark:text-purple-300">
                              Never miss an update with multi-channel alerts available in Portal Plus.
                            </p>
                          </div>
                          <Button
                            onClick={() => setShowUpgradePrompt(true)}
                            className="bg-linear-to-r from-purple-600 to-pink-600 text-white shadow-md hover:shadow-lg transition-all"
                          >
                            Upgrade Now
                          </Button>
                        </div>
                      </div>
                    )}
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Search & Filters */}
            <Card className="p-4 mb-6 sticky top-[88px] z-10 shadow-sm">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="flex-1 w-full relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search notifications..."
                    value={searchQuery}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2"
                    >
                      <X className="w-4 h-4 text-muted-foreground hover:text-foreground" />
                    </button>
                  )}
                </div>
                <Tabs value={activeTab} onValueChange={(v: string) => setActiveTab(v as any)} className="w-full sm:w-auto">
                  <TabsList className="w-full sm:w-auto grid grid-cols-3">
                    <TabsTrigger value="all">
                      All ({notifications.length})
                    </TabsTrigger>
                    <TabsTrigger value="unread">
                      Unread ({unreadCount})
                    </TabsTrigger>
                    <TabsTrigger value="read">
                      Read
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </Card>

            {/* Notifications List */}
            <div className="space-y-3 pb-20">
              <AnimatePresence mode="popLayout">
                {filteredNotifications.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                  >
                    <Card className="p-12 text-center border-dashed">
                      <BellOff className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
                      <h3 className="text-xl font-bold mb-2">No Notifications</h3>
                      <p className="text-muted-foreground">
                        {searchQuery
                          ? 'No notifications match your search'
                          : activeTab === 'unread'
                          ? "You're all caught up! 🎉"
                          : 'No notifications yet'}
                      </p>
                      {searchQuery && (
                        <Button variant="link" onClick={() => setSearchQuery('')} className="mt-2">
                          Clear Search
                        </Button>
                      )}
                    </Card>
                  </motion.div>
                ) : (
                  filteredNotifications.map((notification, index) => {
                    const config = categoryConfig[notification.category] || categoryConfig.system;
                    const Icon = config.icon;
                    const priority = priorityConfig[notification.priority];

                    return (
                      <motion.div
                        key={notification.id}
                        layout
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -100 }}
                        transition={{ delay: index * 0.03 }}
                      >
                        <Card
                          className={`p-4 cursor-pointer transition-all hover:shadow-md group relative overflow-hidden ${
                            !notification.read 
                              ? 'bg-linear-to-r from-blue-50/50 to-transparent dark:from-blue-900/10 border-l-4 border-l-blue-500' 
                              : 'hover:bg-muted/50'
                          }`}
                          onClick={() => handleNotificationClick(notification)}
                        >
                          <div className="flex items-start gap-4">
                            {/* Icon */}
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
                              notification.read 
                                ? 'bg-gray-100 dark:bg-gray-800 text-gray-500' 
                                : `bg-linear-to-br from-${config.color.split('-')[1]}-100 to-${config.color.split('-')[1]}-200 text-${config.color.split('-')[1]}-600 dark:from-${config.color.split('-')[1]}-900 dark:to-${config.color.split('-')[1]}-800`
                            }`}>
                              <Icon className="w-5 h-5" />
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2 mb-1">
                                <h3 className={`text-sm ${!notification.read ? 'font-bold' : 'font-medium'}`}>
                                  {notification.title}
                                </h3>
                                <div className="flex items-center gap-2 shrink-0">
                                  {!notification.read && (
                                    <span className="flex h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
                                  )}
                                  <Badge className={`${priority.color} text-white text-xs h-5 px-1.5`}>
                                    {priority.label}
                                  </Badge>
                                </div>
                              </div>
                              
                              <p className={`text-sm mb-3 ${!notification.read ? 'text-foreground' : 'text-muted-foreground'}`}>
                                {notification.message}
                              </p>

                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                  <span className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {new Date(notification.timestamp).toLocaleString()}
                                  </span>
                                  <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-700" />
                                  <span className="flex items-center gap-1">
                                    {config.label}
                                  </span>
                                </div>

                                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                  {notification.actionLabel && (
                                    <Button 
                                      size="sm" 
                                      variant="outline" 
                                      className="h-7 text-xs"
                                      onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                                        e.stopPropagation();
                                        if (notification.actionUrl) onNavigate(notification.actionUrl);
                                      }}
                                    >
                                      {notification.actionLabel}
                                      <ChevronRight className="w-3 h-3 ml-1" />
                                    </Button>
                                  )}
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-7 w-7 p-0 text-muted-foreground hover:text-red-500"
                                    onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                                      e.stopPropagation();
                                      deleteNotification(notification.id);
                                      toast.success('Notification removed');
                                    }}
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </Card>
                      </motion.div>
                    );
                  })
                )}
              </AnimatePresence>
            </div>

            {/* Clear All Button */}
            {notifications.length > 0 && (
              <div className="mt-8 text-center pb-8">
                <Button
                  variant="outline"
                  onClick={() => {
                    if (confirm('Are you sure you want to delete all notifications? This cannot be undone.')) {
                      clearAll();
                      toast.success('All notifications cleared');
                    }
                  }}
                  className="text-muted-foreground hover:text-red-500 hover:border-red-200"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear All Notifications
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Upgrade Prompt Modal */}
      <AnimatePresence>
        {showUpgradePrompt && (
          <UpgradePrompt
            featureName="Advanced Notification Channels"
            requiredTier="plus"
            description="Unlock email and SMS notifications to stay updated wherever you are, even when the app is closed."
            onUpgrade={() => {
              setShowUpgradePrompt(false);
              onNavigate('subscription');
            }}
            onClose={() => setShowUpgradePrompt(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}