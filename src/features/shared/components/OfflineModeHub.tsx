import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Wifi, WifiOff, Download, Smartphone, Clock, MapPin, Package, CheckCircle, AlertCircle } from 'lucide-react';
import { Badge } from '../../../components/ui/badge';
import { Progress } from '../../../components/ui/progress';
import { Switch } from '../../../components/ui/switch';
import { Label } from '../../../components/ui/label';
import { toast } from 'sonner';

export function OfflineModeHub({ onBack }: { onBack: () => void }) {
  const [isOnline, setIsOnline] = useState(true);
  const [offlineMode, setOfflineMode] = useState(false);
  const [cachedData, setCachedData] = useState({
    deliveries: 12,
    routes: 8,
    size: 45.6 // MB
  });

  const queuedRequests = [
    { id: '1', type: 'package', action: 'Create delivery', status: 'queued' },
    { id: '2', type: 'ride', action: 'Book ride', status: 'queued' }
  ];

  return (
    <div className="min-h-screen bg-background">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-linear-to-r from-cyan-600 via-blue-600 to-indigo-600 text-white p-6"
      >
        <div className="max-w-7xl mx-auto">
          <Button onClick={onBack} variant="ghost" className="text-white hover:bg-white/20 mb-4">← Back</Button>
          <div className="flex items-center gap-3 mb-2">
            <Wifi className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Offline Mode & PWA</h1>
          </div>
          <p className="text-white/90">Work seamlessly even without internet connection</p>
        </div>
      </motion.div>

      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <Card className={`p-6 ${isOnline ? 'bg-linear-to-br from-green-50 to-emerald-50 dark:from-green-950/20' : 'bg-linear-to-br from-red-50 to-orange-50 dark:from-red-950/20'}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isOnline ? <Wifi className="w-8 h-8 text-green-600" /> : <WifiOff className="w-8 h-8 text-red-600" />}
              <div>
                <h3 className="text-lg font-bold">{isOnline ? 'Online' : 'Offline Mode Active'}</h3>
                <p className="text-sm text-muted-foreground">
                  {isOnline ? 'All features available' : 'Using cached data'}
                </p>
              </div>
            </div>
            <Badge className={isOnline ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
              {isOnline ? 'Connected' : 'Offline'}
            </Badge>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-xl font-bold mb-4">Offline Capabilities</h3>
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-4 border rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600 mt-1" />
              <div>
                <h4 className="font-semibold">View Recent Deliveries</h4>
                <p className="text-sm text-muted-foreground">Access your last {cachedData.deliveries} deliveries</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 border rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600 mt-1" />
              <div>
                <h4 className="font-semibold">Offline Maps</h4>
                <p className="text-sm text-muted-foreground">View cached routes and locations</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 border rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600 mt-1" />
              <div>
                <h4 className="font-semibold">Queue Requests</h4>
                <p className="text-sm text-muted-foreground">Create orders that sync when back online</p>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-xl font-bold mb-4">Cached Data</h3>
          <div className="space-y-3 mb-4">
            <div className="flex items-center justify-between">
              <span className="text-sm">Storage Used</span>
              <span className="font-semibold">{cachedData.size} MB</span>
            </div>
            <Progress value={65} />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{cachedData.deliveries} deliveries, {cachedData.routes} routes</span>
              <span>65% of 70 MB limit</span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => toast.success('Cache updated!')}>
              <Download className="w-4 h-4 mr-2" />
              Update Cache
            </Button>
            <Button variant="outline" onClick={() => toast.success('Cache cleared!')}>
              Clear Cache
            </Button>
          </div>
        </Card>

        {queuedRequests.length > 0 && (
          <Card className="p-6 bg-yellow-50 dark:bg-yellow-950/20">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Clock className="w-6 h-6 text-yellow-600" />
              Queued Requests
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              These requests will be sent when you're back online
            </p>
            <div className="space-y-2">
              {queuedRequests.map(req => (
                <div key={req.id} className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Package className="w-5 h-5" />
                    <span className="font-semibold">{req.action}</span>
                  </div>
                  <Badge className="bg-yellow-100 text-yellow-700">Queued</Badge>
                </div>
              ))}
            </div>
          </Card>
        )}

        <Card className="p-6">
          <h3 className="text-xl font-bold mb-4">Install as App (PWA)</h3>
          <div className="flex items-start gap-4 mb-4">
            <Smartphone className="w-12 h-12 text-blue-600" />
            <div>
              <h4 className="font-semibold mb-2">Install Portal on Your Device</h4>
              <p className="text-sm text-muted-foreground">
                Get a native app experience with offline capabilities, push notifications, and faster loading
              </p>
            </div>
          </div>
          <Button className="w-full" onClick={() => toast.success('Check your browser for install prompt!')}>
            <Download className="w-4 h-4 mr-2" />
            Install Portal App
          </Button>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <Label className="text-base">Enable Offline Mode</Label>
              <p className="text-sm text-muted-foreground">Automatically cache data for offline use</p>
            </div>
            <Switch 
              checked={offlineMode} 
              onCheckedChange={(checked) => {
                setOfflineMode(checked);
                toast.success(checked ? 'Offline mode enabled' : 'Offline mode disabled');
              }} 
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
