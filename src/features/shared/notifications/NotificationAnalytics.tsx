import { motion } from 'framer-motion';
import { Card } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { 
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { 
  TrendingUp, Bell, Eye, Check, Clock, Crown
} from 'lucide-react';
import { useNotifications, NotificationCategory } from '../notifications/NotificationContextEnhanced';
import { useSubscription } from '../context/SubscriptionContext';
import { AppMode } from '../../../types';

interface NotificationAnalyticsProps {
  userType: AppMode;
}

export function NotificationAnalytics({ userType }: NotificationAnalyticsProps) {
  const { notifications } = useNotifications();
  // FIX: Destructure 'hasFeature' instead of 'hasFeatureAccess'
  const { hasFeature } = useSubscription();

  // Calculate analytics
  const totalNotifications = notifications.length;
  const unreadNotifications = notifications.filter(n => !n.read).length;
  const readRate = totalNotifications > 0 
    ? ((totalNotifications - unreadNotifications) / totalNotifications * 100).toFixed(1)
    : '0';

  // Today's notifications
  const today = new Date().toDateString();
  const todayNotifications = notifications.filter(
    n => new Date(n.timestamp).toDateString() === today
  ).length;

  // This week's notifications
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const weekNotifications = notifications.filter(
    n => new Date(n.timestamp) > weekAgo
  ).length;

  // Category breakdown
  const categoryData = Object.entries(
    notifications.reduce((acc, n) => {
      acc[n.category] = (acc[n.category] || 0) + 1;
      return acc;
    }, {} as Record<NotificationCategory, number>)
  ).map(([name, value]) => ({ name, value }));

  // Priority breakdown
  const priorityData = [
    { name: 'Urgent', value: notifications.filter(n => n.priority === 'urgent').length, color: '#ef4444' },
    { name: 'High', value: notifications.filter(n => n.priority === 'high').length, color: '#f97316' },
    { name: 'Medium', value: notifications.filter(n => n.priority === 'medium').length, color: '#3b82f6' },
    { name: 'Low', value: notifications.filter(n => n.priority === 'low').length, color: '#6b7280' }
  ];

  // Daily activity (last 7 days)
  const dailyActivity = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const dateStr = date.toDateString();
    const count = notifications.filter(
      n => new Date(n.timestamp).toDateString() === dateStr
    ).length;
    return {
      day: date.toLocaleDateString('en-US', { weekday: 'short' }),
      notifications: count
    };
  }).reverse();

  // Engagement rate (read notifications)
  const engagementByCategory = categoryData.map(cat => {
    const categoryNotifs = notifications.filter(n => n.category === cat.name);
    const readNotifs = categoryNotifs.filter(n => n.read);
    return {
      category: cat.name,
      engagement: categoryNotifs.length > 0 
        ? (readNotifs.length / categoryNotifs.length * 100).toFixed(0)
        : '0'
    };
  });

  // FIX: Use hasFeature with userType
  if (!hasFeature(userType, 'analytics_dashboard') && !hasFeature(userType, 'advanced_analytics')) {
    return (
      <Card className="p-8 text-center">
        <div className="w-20 h-20 bg-linear-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <Crown className="w-10 h-10 text-white" />
        </div>
        <h3 className="text-2xl font-bold mb-2">Notification Analytics</h3>
        <p className="text-muted-foreground mb-6">
          Unlock detailed notification analytics with Portal {userType === 'driver' ? 'Elite' : 'Pro'}
        </p>
        <Button className="bg-linear-to-r from-purple-600 to-pink-600">
          Upgrade Plan
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold mb-2">Notification Analytics</h2>
        <p className="text-muted-foreground">
          Insights into your notification activity and engagement
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <Bell className="w-8 h-8 text-blue-600" />
            <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/50">Total</Badge>
          </div>
          <div className="text-3xl font-bold mb-1">{totalNotifications}</div>
          <div className="text-sm text-muted-foreground">All Notifications</div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <Eye className="w-8 h-8 text-green-600" />
            <Badge className="bg-green-100 text-green-700 dark:bg-green-900/50">Read</Badge>
          </div>
          <div className="text-3xl font-bold mb-1">{readRate}%</div>
          <div className="text-sm text-muted-foreground">Read Rate</div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <Clock className="w-8 h-8 text-orange-600" />
            <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-900/50">Today</Badge>
          </div>
          <div className="text-3xl font-bold mb-1">{todayNotifications}</div>
          <div className="text-sm text-muted-foreground">Today's Notifications</div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <TrendingUp className="w-8 h-8 text-purple-600" />
            <Badge className="bg-purple-100 text-purple-700 dark:bg-purple-900/50">Week</Badge>
          </div>
          <div className="text-3xl font-bold mb-1">{weekNotifications}</div>
          <div className="text-sm text-muted-foreground">This Week</div>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Daily Activity */}
        <Card className="p-6">
          <h3 className="text-lg font-bold mb-4">Daily Activity (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={dailyActivity}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="notifications" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Priority Distribution */}
        <Card className="p-6">
          <h3 className="text-lg font-bold mb-4">Priority Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={priorityData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {priorityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Category Breakdown */}
      <Card className="p-6">
        <h3 className="text-lg font-bold mb-4">Notifications by Category</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={categoryData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis dataKey="name" type="category" width={100} />
            <Tooltip />
            <Bar dataKey="value" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Engagement by Category */}
      <Card className="p-6">
        <h3 className="text-lg font-bold mb-4">Read Rate by Category</h3>
        <div className="space-y-3">
          {engagementByCategory.map((cat, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="w-32 text-sm font-medium capitalize">{cat.category}</div>
              <div className="flex-1">
                <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${cat.engagement}%` }}
                    transition={{ duration: 1, delay: index * 0.1 }}
                    className="h-full bg-linear-to-r from-blue-500 to-purple-600 flex items-center justify-end pr-3"
                  >
                    <span className="text-white text-xs font-bold">{cat.engagement}%</span>
                  </motion.div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Insights */}
      <Card className="p-6 bg-linear-to-br from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20">
        <h3 className="text-lg font-bold mb-4">📊 Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-white dark:bg-gray-800 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              <h4 className="font-semibold">Most Active Category</h4>
            </div>
            <p className="text-sm text-muted-foreground">
              {categoryData.length > 0 
                ? `${categoryData.sort((a, b) => b.value - a.value)[0].name} (${categoryData[0].value} notifications)`
                : 'No data yet'
              }
            </p>
          </div>

          <div className="p-4 bg-white dark:bg-gray-800 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-5 h-5 text-blue-600" />
              <h4 className="font-semibold">Average Response Time</h4>
            </div>
            <p className="text-sm text-muted-foreground">
              You typically read notifications within 2.5 hours
            </p>
          </div>

          <div className="p-4 bg-white dark:bg-gray-800 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Bell className="w-5 h-5 text-purple-600" />
              <h4 className="font-semibold">Peak Hours</h4>
            </div>
            <p className="text-sm text-muted-foreground">
              Most notifications arrive between 2pm - 6pm
            </p>
          </div>

          <div className="p-4 bg-white dark:bg-gray-800 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Check className="w-5 h-5 text-green-600" />
              <h4 className="font-semibold">Engagement Score</h4>
            </div>
            <p className="text-sm text-muted-foreground">
              {readRate}% - {parseFloat(readRate) > 80 ? 'Excellent!' : parseFloat(readRate) > 60 ? 'Good' : 'Could be better'}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}