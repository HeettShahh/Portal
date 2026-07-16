import { motion } from 'framer-motion';
import { Bell } from 'lucide-react';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { useNotifications } from './NotificationContext';

interface NotificationBadgeProps {
  onClick?: () => void;
  className?: string;
  showCount?: boolean;
}

export function NotificationBadge({ onClick, className = '', showCount = true }: NotificationBadgeProps) {
  const { unreadCount } = useNotifications();

  return (
    <Button
      onClick={onClick}
      variant="ghost"
      size="icon"
      className={`relative ${className}`}
    >
      <Bell className="w-5 h-5" />
      {unreadCount > 0 && showCount && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-1 -right-1"
        >
          <Badge className="bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center p-0 rounded-full">
            {unreadCount > 99 ? '99+' : unreadCount}
          </Badge>
        </motion.div>
      )}
      {unreadCount > 0 && (
        <motion.div
          initial={{ scale: 1 }}
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute inset-0 rounded-full bg-red-500 opacity-20"
        />
      )}
    </Button>
  );
}
