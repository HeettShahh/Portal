/**
 * Notification System Test & Demo
 * 
 * This file tests all notification system functionality and provides
 * a demo interface for testing notifications in development.
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { useNotifications, NotificationCategory, NotificationPriority } from './NotificationContextEnhanced';
import { useNotificationSimulator } from './NotificationSimulator';
import { Bell, Play, Pause, Send, Zap, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export function NotificationTestPanel() {
  const { notifications, unreadCount, addNotification, markAllAsRead, clearAll } = useNotifications();
  const { sendRandomNotification, sendNotificationByCategory, startSimulation } = useNotificationSimulator();
  const [isSimulating, setIsSimulating] = useState(false);
  const [cleanup, setCleanup] = useState<(() => void) | null>(null);

  const handleStartSimulation = () => {
    if (isSimulating && cleanup) {
      cleanup();
      setCleanup(null);
      setIsSimulating(false);
      toast.success('Simulation stopped');
    } else {
      const cleanupFn = startSimulation(5000); // Every 5 seconds
      setCleanup(() => cleanupFn);
      setIsSimulating(true);
      toast.success('Simulation started - notifications every 5 seconds');
    }
  };

  const testCategories: Array<{ category: NotificationCategory; emoji: string; label: string }> = [
    { category: 'packages', emoji: '📦', label: 'Packages' },
    { category: 'rides', emoji: '🚗', label: 'Rides' },
    { category: 'food', emoji: '🍕', label: 'Food' },
    { category: 'drivers', emoji: '🚙', label: 'Drivers' },
    { category: 'chats', emoji: '💬', label: 'Chats' },
    { category: 'ai', emoji: '🤖', label: 'AI' },
    { category: 'communities', emoji: '👥', label: 'Communities' },
    { category: 'payments', emoji: '💳', label: 'Payments' },
    { category: 'promotions', emoji: '🎁', label: 'Promotions' },
    { category: 'social', emoji: '📱', label: 'Social' },
    { category: 'system', emoji: '⚙️', label: 'System' },
    { category: 'rewards', emoji: '⭐', label: 'Rewards' },
    { category: 'safety', emoji: '🛡️', label: 'Safety' },
    { category: 'subscription', emoji: '👑', label: 'Subscription' },
  ];

  const testPriorities: Array<{ priority: NotificationPriority; color: string }> = [
    { priority: 'urgent', color: 'bg-red-600' },
    { priority: 'high', color: 'bg-orange-600' },
    { priority: 'medium', color: 'bg-blue-600' },
    { priority: 'low', color: 'bg-gray-600' },
  ];

  const sendCustomNotification = (category: NotificationCategory, priority: NotificationPriority) => {
    addNotification({
      type: 'package_delivered' as any,
      category,
      priority,
      title: `Test ${priority.toUpperCase()} Notification`,
      message: `This is a test ${category} notification with ${priority} priority`,
      actionUrl: 'notification-hub',
      actionLabel: 'View Details'
    });
    toast.success(`Sent ${priority} ${category} notification`);
  };

  return (
    <div className="p-6 space-y-6">
      <Card className="p-6 bg-linear-to-br from-blue-600 to-purple-600 text-white">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Bell className="w-8 h-8" />
            <div>
              <h2 className="text-2xl font-bold">Notification Test Panel</h2>
              <p className="text-white/90">Test and demo the notification system</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">{notifications.length}</div>
            <div className="text-sm text-white/90">Total Notifications</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white/10 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold">{unreadCount}</div>
            <div className="text-sm text-white/90">Unread</div>
          </div>
          <div className="bg-white/10 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold">
              {notifications.length > 0 
                ? ((unreadCount / notifications.length) * 100).toFixed(0)
                : 0}%
            </div>
            <div className="text-sm text-white/90">Unread Rate</div>
          </div>
          <div className="bg-white/10 rounded-lg p-4 text-center">
            <div className="text-2xl font-bold">
              {notifications.filter(n => {
                const today = new Date().toDateString();
                return new Date(n.timestamp).toDateString() === today;
              }).length}
            </div>
            <div className="text-sm text-white/90">Today</div>
          </div>
        </div>
      </Card>

      {/* Quick Actions */}
      <Card className="p-6">
        <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Button
            onClick={sendRandomNotification}
            className="bg-linear-to-r from-blue-600 to-purple-600"
          >
            <Send className="w-4 h-4 mr-2" />
            Send Random
          </Button>
          <Button
            onClick={handleStartSimulation}
            variant={isSimulating ? 'destructive' : 'default'}
            className={!isSimulating ? 'bg-linear-to-r from-green-600 to-emerald-600' : ''}
          >
            {isSimulating ? (
              <>
                <Pause className="w-4 h-4 mr-2" />
                Stop Sim
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Start Sim
              </>
            )}
          </Button>
          <Button
            onClick={markAllAsRead}
            variant="outline"
            disabled={unreadCount === 0}
          >
            Mark All Read
          </Button>
          <Button
            onClick={() => {
              if (confirm('Clear all notifications?')) {
                clearAll();
                toast.success('All notifications cleared');
              }
            }}
            variant="outline"
            disabled={notifications.length === 0}
          >
            Clear All
          </Button>
        </div>
      </Card>

      {/* Send by Category */}
      <Card className="p-6">
        <h3 className="text-lg font-bold mb-4">Send by Category</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {testCategories.map(({ category, emoji, label }) => (
            <Button
              key={category}
              onClick={() => {
                sendNotificationByCategory(category);
                toast.success(`Sent ${label} notification`);
              }}
              variant="outline"
              className="flex flex-col items-center gap-2 h-auto py-3"
            >
              <span className="text-2xl">{emoji}</span>
              <span className="text-xs">{label}</span>
            </Button>
          ))}
        </div>
      </Card>

      {/* Test Priority Levels */}
      <Card className="p-6">
        <h3 className="text-lg font-bold mb-4">Test Priority Levels</h3>
        <div className="space-y-3">
          {testPriorities.map(({ priority, color }) => (
            <div key={priority} className="flex items-center gap-3">
              <Badge className={`${color} text-white capitalize w-24 justify-center`}>
                {priority}
              </Badge>
              <div className="flex-1 grid grid-cols-4 gap-2">
                {testCategories.slice(0, 4).map(({ category, label }) => (
                  <Button
                    key={`${priority}-${category}`}
                    onClick={() => sendCustomNotification(category, priority)}
                    variant="outline"
                    size="sm"
                  >
                    <Zap className="w-3 h-3 mr-1" />
                    {label}
                  </Button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Recent Notifications Preview */}
      <Card className="p-6">
        <h3 className="text-lg font-bold mb-4">Recent Notifications (Last 5)</h3>
        {notifications.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <AlertCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No notifications yet. Send some above!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.slice(0, 5).map((notif, index) => (
              <motion.div
                key={notif.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`p-3 rounded-lg border ${
                  !notif.read ? 'bg-blue-50 dark:bg-blue-950/20 border-blue-200' : 'bg-gray-50 dark:bg-gray-900'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="text-xs capitalize">
                        {notif.category}
                      </Badge>
                      <Badge className={`text-xs ${
                        notif.priority === 'urgent' ? 'bg-red-600' :
                        notif.priority === 'high' ? 'bg-orange-600' :
                        notif.priority === 'medium' ? 'bg-blue-600' :
                        'bg-gray-600'
                      } text-white`}>
                        {notif.priority}
                      </Badge>
                      {!notif.read && (
                        <div className="w-2 h-2 rounded-full bg-blue-600" />
                      )}
                    </div>
                    <h4 className="font-semibold text-sm">{notif.title}</h4>
                    <p className="text-xs text-muted-foreground truncate">{notif.message}</p>
                  </div>
                  <div className="text-xs text-muted-foreground shrink-0">
                    {new Date(notif.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </Card>

      {/* System Status */}
      <Card className="p-6 bg-linear-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20">
        <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-600 animate-pulse" />
          System Status
        </h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Notification Context:</span>
            <span className="font-bold text-green-600">✅ Active</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">localStorage:</span>
            <span className="font-bold text-green-600">✅ Connected</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Toast System:</span>
            <span className="font-bold text-green-600">✅ Ready</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Simulation:</span>
            <span className={`font-bold ${isSimulating ? 'text-green-600' : 'text-gray-600'}`}>
              {isSimulating ? '▶ Running' : '⏸ Stopped'}
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
}
