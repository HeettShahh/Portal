import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Bell,
  Calendar,
  CheckCircle, Clock,
  DollarSign,
  MessageSquare,
  MonitorSmartphone,
  Package,
  Star,
  Trash2,
  Zap
} from 'lucide-react';
import { useState } from 'react';
import { AnimatedCard } from '../../../components/common/AnimatedSection';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent } from '../../../components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../../../components/ui/dialog';
import { Label } from '../../../components/ui/label'; // Added
import { Switch } from '../../../components/ui/switch'; // Added
import { useNotifications } from '../../shared/hooks/useNotifications';

type DriverNotificationsPageProps = {
  onBack: () => void;
};

// --- HELPER: Map Notification Types to Driver Icons ---
const getDriverIcon = (type: string) => {
  switch (type) {
    case 'job': return Package;
    case 'earnings': return DollarSign;
    case 'rating': return Star;
    case 'achievement': return Award;
    case 'alert': return AlertCircle;
    case 'message': return MessageSquare;
    case 'schedule': return Calendar;
    default: return Bell;
  }
};

// --- HELPER: Map Notification Types to Colors ---
const getDriverColor = (type: string) => {
  switch (type) {
    case 'job': return 'blue';
    case 'earnings': return 'green';
    case 'rating': return 'yellow';
    case 'achievement': return 'purple';
    case 'alert': return 'red';
    case 'message': return 'blue';
    default: return 'gray';
  }
};

// --- HELPER: Tailwind Classes for Colors ---
const getColorClass = (color: string, type: 'bg' | 'text') => {
  const colors = {
    blue: type === 'bg' ? 'bg-blue-100 dark:bg-blue-950' : 'text-blue-600',
    green: type === 'bg' ? 'bg-green-100 dark:bg-green-950' : 'text-green-600',
    yellow: type === 'bg' ? 'bg-yellow-100 dark:bg-yellow-950' : 'text-yellow-600',
    purple: type === 'bg' ? 'bg-purple-100 dark:bg-purple-950' : 'text-purple-600',
    orange: type === 'bg' ? 'bg-orange-100 dark:bg-orange-950' : 'text-orange-600',
    red: type === 'bg' ? 'bg-red-100 dark:bg-red-950' : 'text-red-600',
    gray: type === 'bg' ? 'bg-gray-100 dark:bg-gray-800' : 'text-gray-500',
  };
  return colors[color as keyof typeof colors] || colors.blue;
};

// --- HELPER: Date Formatter ---
const formatTimeAgo = (isoString: string) => {
  if (!isoString) return '';
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hr ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export function DriverNotificationsPage({ onBack }: DriverNotificationsPageProps) {
  // 1. Get Real Data from Hook
  const { 
    notifications, 
    markAsRead, 
    markAllAsRead, 
    pushEnabled,
    requestPushPermission,
    enablePushNotifications, 
    disablePushNotifications,
    permissionStatus,
    deleteNotification
  } = useNotifications();

  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const [showSettings, setShowSettings] = useState(false); // ✅ Added missing state
  const [settings, setSettings] = useState({
    push: permissionStatus === 'granted',
    sms: true,
    email: true
  });
  // 2. Filter Logic
  const filteredNotifications = filter === 'all' 
    ? notifications 
    : notifications.filter(n => !n.read);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleTogglePush = (checked: boolean) => {
    if (checked) requestPushPermission();
    else disablePushNotifications();
  };

  return (
    <div className="min-h-screen bg-background">
      
      {/* Header */}
      <motion.div 
        className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white p-6 sticky top-0 z-30 shadow-md"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="max-w-4xl mx-auto flex justify-between items-center">
            <div>
                <Button 
                    variant="ghost" 
                    onClick={onBack}
                    className="text-white hover:bg-white/20 mb-2 pl-0 hover:pl-2 transition-all"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Dashboard
                </Button>
                <div className="flex items-center gap-3">
                    <h1 className="text-2xl font-bold">Driver Updates</h1>
                    {unreadCount > 0 && (
                        <Badge className="bg-red-500 text-white border-none">{unreadCount} New</Badge>
                    )}
                </div>
            </div>
            <Button variant="secondary" size="sm" onClick={() => setShowSettings(true)}>
                <Zap className="w-4 h-4 mr-2" /> Alerts
            </Button>
        </div>
      </motion.div>

      <div className="max-w-4xl mx-auto p-6 space-y-6">
        
        {/* Permission Banner (If blocked/default) */}
        {permissionStatus === 'default' && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }} 
            animate={{ opacity: 1, height: 'auto' }}
            className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-4 rounded-xl flex items-center justify-between shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-800 rounded-full">
                <Zap className="w-5 h-5 text-blue-600 dark:text-blue-300" />
              </div>
              <div>
                <h4 className="font-bold text-blue-900 dark:text-blue-100">Enable Push Notifications</h4>
                <p className="text-sm text-blue-700 dark:text-blue-300">Get instant alerts for high-paying jobs.</p>
              </div>
            </div>
            <Button size="sm" onClick={() => setShowSettings(true)} className="bg-blue-600 hover:bg-blue-700 text-white">
              Enable Now
            </Button>
          </motion.div>
        )}

        {/* Filters & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-2">
            <Button
              variant={filter === 'all' ? 'default' : 'outline'}
              onClick={() => setFilter('all')}
              className={filter === 'all' ? 'bg-blue-600 text-white' : ''}
              size="sm"
            >
              All
            </Button>
            <Button
              variant={filter === 'unread' ? 'default' : 'outline'}
              onClick={() => setFilter('unread')}
              className={filter === 'unread' ? 'bg-blue-600 text-white' : ''}
              size="sm"
            >
              Unread ({unreadCount})
            </Button>
          </div>
          
          {unreadCount > 0 && (
            <Button 
              variant="ghost" 
              onClick={() => markAllAsRead()} 
              size="sm"
              className="text-muted-foreground hover:text-blue-600"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Mark all read
            </Button>
          )}
        </div>

        {/* Notifications List */}
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filteredNotifications.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <Card className="border-dashed border-2 bg-muted/30">
                  <CardContent className="p-12 text-center">
                    <Bell className="w-16 h-16 mx-auto mb-4 text-muted-foreground/20" />
                    <p className="text-muted-foreground text-lg font-medium">No notifications found</p>
                    <p className="text-sm text-muted-foreground">We'll let you know when something happens.</p>
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              filteredNotifications.map((notification, index) => {
                // Map the generic 'type' string to specific icons/colors
                // If backend sends 'info', we default to Bell/Gray
                const Icon = getDriverIcon(notification.type); 
                const color = getDriverColor(notification.type);

                return (
                  <AnimatedCard key={notification.id} delay={index * 0.05}>
                    <CardContent 
                      className={`p-4 cursor-pointer transition-all hover:bg-muted/50 ${
                        !notification.read 
                          ? 'bg-blue-50/50 dark:bg-blue-950/20 border-l-4 border-l-blue-600 shadow-sm' 
                          : 'bg-card border-l-4 border-l-transparent opacity-80'
                      }`}
                      onClick={() => !notification.read && markAsRead(notification.id)}
                    >
                      <div className="flex items-start gap-4">
                        {/* Icon Box */}
                        <div className={`p-3 rounded-xl shadow-sm ${getColorClass(color, 'bg')}`}>
                          <Icon className={`w-6 h-6 ${getColorClass(color, 'text')}`} />
                        </div>
                        
                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-1">
                            <h3 className={`font-semibold truncate pr-2 ${!notification.read ? 'text-foreground' : 'text-muted-foreground'}`}>
                              {notification.title}
                            </h3>
                            {!notification.read && (
                              <Badge className="bg-blue-600 hover:bg-blue-700 h-5 px-1.5 text-[10px]">New</Badge>
                            )}
                          </div>
                          
                          <p className={`text-sm mb-2 line-clamp-2 ${!notification.read ? 'text-foreground/80' : 'text-muted-foreground'}`}>
                            {notification.message}
                          </p>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Clock className="w-3 h-3" />
                              {formatTimeAgo(notification.timestamp)}
                            </div>
                            
                            {/* Delete Button (Only shows on hover group in CSS, or always here) */}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 text-muted-foreground hover:text-red-500 -mr-2"
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteNotification(notification.id);
                              }}
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </AnimatedCard>
                );
              })
            )}
          </AnimatePresence>
        </div>

        {/* Footer Preferences */}
        <Card className="mt-8 border-none bg-muted/30">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold mb-1">Notification Preferences</h3>
                <p className="text-sm text-muted-foreground">
                  Manage email, SMS, and push settings
                </p>
              </div>
              <Button variant="outline" onClick={() => setShowSettings(true)}>
                Manage Settings
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* --- ADDED: SETTINGS MODAL --- */}
      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Notification Settings</DialogTitle>
            <DialogDescription>
              Control how you receive job alerts.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <div className="flex items-center justify-between p-4 bg-muted/30 rounded-xl border">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                  <MonitorSmartphone className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <Label className="text-base font-semibold">Push Notifications</Label>
                  <p className="text-xs text-muted-foreground">Wake screen for new job offers</p>
                </div>
              </div>
              <Switch checked={pushEnabled} onCheckedChange={handleTogglePush} />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowSettings(false)}>
              Done
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}