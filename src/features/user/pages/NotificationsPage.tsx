import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Bell,
  BellOff,
  Check,
  CheckCheck,
  MessageSquare,
  MonitorSmartphone,
  Package,
  Settings,
  Tag,
  Trash2,
  User,
  X
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { AnimatedSection } from '../../../components/common/AnimatedSection';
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
import { Label } from '../../../components/ui/label';
import { Switch } from '../../../components/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { NotificationType, useNotifications } from '../../shared/hooks/useNotifications'; // Ensure this path is correct

type NotificationsPageProps = {
  onBack: () => void;
};

// --- HELPERS (Local to UI) ---
const getTypeColor = (type: NotificationType) => {
  const colors: Record<NotificationType, string> = {
    delivery: 'bg-blue-500/10 text-blue-600',
    promotion: 'bg-green-500/10 text-green-600',
    account: 'bg-purple-500/10 text-purple-600',
    system: 'bg-gray-500/10 text-gray-600',
    driver: 'bg-orange-500/10 text-orange-600',
  };
  return colors[type] || 'bg-gray-100 text-gray-600';
};

const getIcon = (type: NotificationType) => {
  switch (type) {
    case 'delivery': return <Package className="w-5 h-5" />;
    case 'promotion': return <Tag className="w-5 h-5" />;
    case 'account': return <User className="w-5 h-5" />;
    case 'system': return <Settings className="w-5 h-5" />;
    case 'driver': return <MessageSquare className="w-5 h-5" />;
    default: return <Bell className="w-5 h-5" />;
  }
};

const formatTimestamp = (isoString: string) => {
  if (!isoString) return '';
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export function NotificationsPage({ onBack }: NotificationsPageProps) {
  // 1. Get Real Data & Actions
  const {
    notifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    getUnreadCount,
    requestPushPermission, // Real function to ask OS
    permissionStatus
  } = useNotifications();

  // 2. Local Filter State
  const [selectedType, setSelectedType] = useState<NotificationType | 'all'>('all');
  const [showSettings, setShowSettings] = useState(false);
  
  // Settings State (You might want to save this to Firestore user profile later)
  const [notificationSettings, setNotificationSettings] = useState({
    push: permissionStatus === 'granted',
    email: true,
    sms: false
  });

  // 3. Computed Lists
  const filteredNotifications = selectedType === 'all' 
    ? notifications 
    : notifications.filter(n => n.type === selectedType);

  const getUnreadByType = (type: NotificationType) => 
    notifications.filter(n => n.type === type && !n.read).length;

  // --- HANDLERS ---

  const handleDelete = (id: string) => {
    deleteNotification(id);
    toast.success('Notification deleted');
  };

  const handleTogglePush = async (checked: boolean) => {
    setNotificationSettings(prev => ({ ...prev, push: checked }));
    if (checked && permissionStatus !== 'granted') {
      await requestPushPermission();
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      
      {/* Header */}
      <motion.nav
        className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-40 shadow-sm"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={onBack} size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold">Notifications</h1>
                {getUnreadCount() > 0 && (
                  <Badge variant="destructive" className="rounded-full px-2">
                    {getUnreadCount()}
                  </Badge>
                )}
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => setShowSettings(true)}>
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>
      </motion.nav>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatedSection>
          
          {/* Action Toolbar */}
          <motion.div
            className="flex flex-wrap gap-2 mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Button
              variant="outline"
              size="sm"
              onClick={() => markAllAsRead()}
              disabled={getUnreadCount() === 0}
            >
              <CheckCheck className="w-4 h-4 mr-2" />
              Mark All Read
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => clearAll()}
              disabled={notifications.length === 0}
              className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
            >
              <X className="w-4 h-4 mr-2" />
              Clear All
            </Button>
          </motion.div>

          {/* Filter Tabs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Tabs
              defaultValue="all"
              value={selectedType}
              onValueChange={(value) => setSelectedType(value as NotificationType | 'all')}
              className="mb-6"
            >
              <TabsList className="w-full grid grid-cols-3 md:grid-cols-6 h-auto p-1 bg-muted/50">
                <TabsTrigger value="all" className="relative py-2">
                  All
                  {getUnreadCount() > 0 && (
                    <span className="ml-2 bg-red-500 text-white text-[10px] px-1.5 rounded-full">
                      {getUnreadCount()}
                    </span>
                  )}
                </TabsTrigger>
                
                {['delivery', 'promotion', 'account', 'system', 'driver'].map((type) => (
                  <TabsTrigger key={type} value={type} className="relative py-2 capitalize">
                    <span className="hidden md:inline">{type}</span>
                    <span className="md:hidden">{type.slice(0, 3)}</span>
                    {getUnreadByType(type as NotificationType) > 0 && (
                      <span className="ml-1.5 bg-red-500 w-2 h-2 rounded-full inline-block" />
                    )}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </motion.div>

          {/* Notifications List */}
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {filteredNotifications.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <Card className="border-dashed border-2 bg-muted/30 shadow-none">
                    <CardContent className="py-12 text-center">
                      {selectedType === 'all' ? (
                        <>
                          <Bell className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
                          <p className="text-muted-foreground font-medium">No notifications yet</p>
                          <p className="text-sm text-muted-foreground mt-1">
                            Updates about your deliveries will appear here.
                          </p>
                        </>
                      ) : (
                        <>
                          <BellOff className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
                          <p className="text-muted-foreground">No {selectedType} notifications</p>
                        </>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ) : (
                filteredNotifications.map((notification, index) => (
                  <motion.div
                    key={notification.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ delay: index * 0.05 }}
                    layout
                  >
                    <Card
                      onClick={() => !notification.read && markAsRead(notification.id)}
                      className={`hover:shadow-md transition-all cursor-pointer border-l-4 ${
                        !notification.read 
                          ? 'border-l-blue-500 bg-card shadow-sm' 
                          : 'border-l-transparent bg-muted/20 opacity-80'
                      }`}
                    >
                      <CardContent className="p-4">
                        <div className="flex gap-4">
                          {/* Icon Circle */}
                          <div
                            className={`${getTypeColor(
                              notification.type
                            )} p-2.5 rounded-full flex-shrink-0 h-fit self-start mt-1`}
                          >
                            {getIcon(notification.type)}
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2 mb-1">
                              <h3 className={`text-sm font-semibold ${notification.read ? 'text-muted-foreground' : 'text-foreground'}`}>
                                {notification.title}
                              </h3>
                              <span className="text-xs text-muted-foreground whitespace-nowrap flex-shrink-0">
                                {formatTimestamp(notification.timestamp)}
                              </span>
                            </div>
                            
                            <p className={`text-sm leading-relaxed ${notification.read ? 'text-muted-foreground' : 'text-foreground/80'}`}>
                              {notification.message}
                            </p>
                            
                            {/* Action Footer */}
                            <div className="flex items-center justify-end gap-2 mt-3 pt-2 border-t border-border/40">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 text-xs text-muted-foreground hover:text-foreground"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(notification.id);
                                }}
                              >
                                <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                                Delete
                              </Button>
                              
                              {!notification.read && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-8 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    markAsRead(notification.id);
                                  }}
                                >
                                  <Check className="w-3.5 h-3.5 mr-1.5" />
                                  Mark Read
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </AnimatedSection>
      </div>

      {/* Settings Modal */}
      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Notification Preferences</DialogTitle>
            <DialogDescription>
              Control how you receive updates.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                    <MonitorSmartphone className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="space-y-0.5">
                    <Label className="text-base">Push Notifications</Label>
                    <p className="text-xs text-muted-foreground">Receive real-time alerts on this device</p>
                  </div>
                </div>
                <Switch
                  checked={notificationSettings.push}
                  onCheckedChange={handleTogglePush}
                />
              </div>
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