import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { ChevronLeft, Bell, Trash2 } from 'lucide-react';

type NotificationHubPageProps = {
  onBack: () => void;
  onNavigate?: (page: string) => void;
  userType?: 'user' | 'driver';
};

export function NotificationHubPage({ onBack, userType = 'user' }: NotificationHubPageProps) {
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'delivery', message: 'Your delivery has arrived', time: '5 min ago', read: false },
    { id: 2, type: 'offer', message: 'New offer: 20% off on your next order', time: '1 hour ago', read: false },
    { id: 3, type: 'system', message: 'Your account has been updated', time: '2 hours ago', read: true },
  ]);

  const handleDeleteNotification = (id: number) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-950 dark:to-gray-900 p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <Button variant="ghost" onClick={onBack} className="mb-6">
          <ChevronLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="space-y-4">
          <h1 className="text-3xl font-bold">Notifications</h1>
          <p className="text-muted-foreground">Stay updated with your {userType} activity</p>
        </div>

        {notifications.length === 0 ? (
          <Card>
            <CardContent className="pt-12 text-center pb-12">
              <Bell className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">No notifications yet</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {notifications.map((notif) => (
              <Card key={notif.id} className={notif.read ? '' : 'border-blue-500/50 bg-blue-50 dark:bg-blue-950/20'}>
                <CardContent className="p-4 flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium">{notif.message}</h3>
                      {!notif.read && <Badge className="bg-blue-600">New</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground">{notif.time}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteNotification(notif.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}