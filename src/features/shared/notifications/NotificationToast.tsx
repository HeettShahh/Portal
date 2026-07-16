import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { X, ChevronRight } from 'lucide-react';
import { useNotifications, Notification } from './NotificationContext';
import { CATEGORY_CONFIG } from './NotificationCenter';
import { useState, useEffect } from 'react';

export function NotificationToast() {
  const { notifications } = useNotifications();
  const [visibleNotifications, setVisibleNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    // Show only the most recent unread notifications
    const unread = notifications
      .filter(n => !n.read)
      .slice(0, 3); // Show max 3 toasts at once

    setVisibleNotifications(unread);

    // Auto-dismiss after 5 seconds
    const timer = setTimeout(() => {
      setVisibleNotifications([]);
    }, 5000);

    return () => clearTimeout(timer);
  }, [notifications]);

  return (
    <div className="fixed top-20 right-4 z-50 space-y-2 max-w-sm">
      <AnimatePresence>
        {visibleNotifications.map((notification, index) => (
          <NotificationToastItem
            key={notification.id}
            notification={notification}
            index={index}
            onDismiss={() => {
              setVisibleNotifications(prev => prev.filter(n => n.id !== notification.id));
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

function NotificationToastItem({
  notification,
  index,
  onDismiss,
}: {
  notification: Notification;
  index: number;
  onDismiss: () => void;
}) {
  const categoryConfig = CATEGORY_CONFIG[notification.category];
  const Icon = categoryConfig?.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: 100, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 100, scale: 0.9 }}
      transition={{ delay: index * 0.1 }}
    >
      <Card className="p-4 shadow-lg border-l-4 border-l-blue-500 bg-white dark:bg-gray-900">
        <div className="flex gap-3">
          {/* Icon */}
          <div className={`w-10 h-10 rounded-full bg-linear-to-br ${
            notification.priority === 'urgent' ? 'from-red-500 to-orange-500' :
            notification.priority === 'high' ? 'from-orange-500 to-yellow-500' :
            'from-blue-500 to-purple-500'
          } flex items-center justify-center shrink-0`}>
            {notification.icon ? (
              <span className="text-xl">{notification.icon}</span>
            ) : Icon ? (
              <Icon className="w-5 h-5 text-white" />
            ) : null}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-sm mb-1">{notification.title}</h4>
            <p className="text-xs text-muted-foreground line-clamp-2">
              {notification.message}
            </p>
            {notification.actionLabel && (
              <Button
                size="sm"
                variant="link"
                className="h-auto p-0 text-xs mt-1"
              >
                {notification.actionLabel}
                <ChevronRight className="w-3 h-3 ml-1" />
              </Button>
            )}
          </div>

          {/* Close Button */}
          <Button
            size="sm"
            variant="ghost"
            onClick={onDismiss}
            className="shrink-0"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}
