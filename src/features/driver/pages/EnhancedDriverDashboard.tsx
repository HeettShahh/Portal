import { useState, useEffect } from 'react';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Switch } from '../../../components/ui/switch';
import { Progress } from '../../../components/ui/progress';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  ArrowLeft,
  DollarSign,
  Package,
  TrendingUp,
  Star,
  Clock,
  MapPin,
  Navigation,
  CheckCircle,
  XCircle,
  Award,
  Activity,
  Settings,
  Car,
  UtensilsCrossed,
  Trophy,
  Zap,
  Bell,
  BarChart3,
  Flame,
  Calendar,
  Timer,
  AlertCircle,
  Radio,
} from 'lucide-react';

type EnhancedDriverDashboardProps = {
  onBack: () => void;
  onNavigate?: (page: string) => void;
};

// Mock driver request interface
interface DriverRequest {
  id: string;
  type: 'package' | 'ride' | 'food';
  customerName: string;
  customerRating: number;
  pickup: { address: string; lat: number; lng: number };
  dropoff: { address: string; lat: number; lng: number };
  distance: number;
  estimatedTime: number;
  payout: number;
  surge?: number;
  tip?: number;
  priority: 'standard' | 'express' | 'scheduled';
  timestamp: Date;
  acceptanceDeadline: number;
}

// Simple request popup component (inline)
function RequestPopup({ 
  request, 
  onAccept, 
  onDecline, 
  onClose 
}: { 
  request: DriverRequest | null;
  onAccept: (id: string) => void;
  onDecline: (id: string) => void;
  onClose: () => void;
}) {
  const [timeLeft, setTimeLeft] = useState(request?.acceptanceDeadline || 15);

  useEffect(() => {
    if (!request) return;
    setTimeLeft(request.acceptanceDeadline);
    
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          onDecline(request.id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [request, onDecline]);

  if (!request) return null;

  const totalEarnings = request.payout + (request.tip || 0) + (request.surge || 0);
  const serviceColor = request.type === 'package' ? 'from-blue-500 to-cyan-500' : 
                       request.type === 'ride' ? 'from-purple-500 to-pink-500' : 
                       'from-orange-500 to-red-500';

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[9999] flex items-center justify-center p-4" onClick={onClose}>
      <motion.div
        initial={{ scale: 0.8, opacity: 0, y: 50 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.8, opacity: 0, y: 50 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl"
      >
        <Card className="border-2 border-white/10 bg-linear-to-br from-gray-900 via-gray-800 to-gray-900">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gray-800">
            <div 
              className={`h-full bg-linear-to-r ${serviceColor}`}
              style={{ width: `${(timeLeft / request.acceptanceDeadline) * 100}%` }}
            />
          </div>
          
          <button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full bg-gray-800/50 hover:bg-gray-700/50">
            <XCircle className="w-5 h-5 text-gray-400" />
          </button>

          <div className="p-6 pt-8 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`p-4 rounded-2xl bg-linear-to-br ${serviceColor}`}>
                  {request.type === 'package' ? <Package className="w-8 h-8 text-white" /> :
                   request.type === 'ride' ? <Car className="w-8 h-8 text-white" /> :
                   <UtensilsCrossed className="w-8 h-8 text-white" />}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">New {request.type} Request</h2>
                  <Badge className="mt-1">{request.priority.toUpperCase()}</Badge>
                </div>
              </div>
              <div className="text-center">
                <div className={`text-4xl font-bold ${timeLeft <= 5 ? 'text-red-400' : 'text-green-400'}`}>
                  {timeLeft}s
                </div>
                <div className="text-sm text-gray-400 flex items-center gap-1">
                  <Timer className="w-3 h-3" />
                  Time to accept
                </div>
              </div>
            </div>

            <div className={`p-4 rounded-xl bg-linear-to-br ${serviceColor}`}>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-white/80">Total Earnings</div>
                  <div className="text-3xl font-bold text-white">${totalEarnings.toFixed(2)}</div>
                </div>
                <div className="text-right text-sm text-white/80">
                  <div>Base: ${request.payout.toFixed(2)}</div>
                  {request.tip && <div>Tip: +${request.tip.toFixed(2)}</div>}
                  {request.surge && <div>Surge: +${request.surge.toFixed(2)}</div>}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-gray-800/50">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-linear-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                  {request.customerName.charAt(0)}
                </div>
                <div>
                  <div className="font-semibold text-white">{request.customerName}</div>
                  <div className="flex items-center gap-1 text-sm text-gray-400">
                    <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                    <span>{request.customerRating.toFixed(1)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="p-3 rounded-lg bg-gray-800/50 text-center">
                <Navigation className="w-5 h-5 text-blue-400 mx-auto mb-2" />
                <div className="text-xl font-bold text-white">{request.distance.toFixed(1)} mi</div>
                <div className="text-xs text-gray-400">Distance</div>
              </div>
              <div className="p-3 rounded-lg bg-gray-800/50 text-center">
                <Clock className="w-5 h-5 text-green-400 mx-auto mb-2" />
                <div className="text-xl font-bold text-white">{request.estimatedTime} min</div>
                <div className="text-xs text-gray-400">Est. Time</div>
              </div>
              <div className="p-3 rounded-lg bg-gray-800/50 text-center">
                <Award className="w-5 h-5 text-yellow-400 mx-auto mb-2" />
                <div className="text-xl font-bold text-white">${(totalEarnings / request.estimatedTime).toFixed(2)}</div>
                <div className="text-xs text-gray-400">Per Minute</div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-gray-800/50 border border-green-500/20">
                <div className="text-xs text-green-400 mb-1">PICKUP</div>
                <div className="text-sm text-white font-medium">{request.pickup.address}</div>
              </div>
              <div className="p-3 rounded-lg bg-gray-800/50 border border-red-500/20">
                <div className="text-xs text-red-400 mb-1">DROPOFF</div>
                <div className="text-sm text-white font-medium">{request.dropoff.address}</div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                onClick={() => onDecline(request.id)}
                variant="outline"
                className="flex-1 h-14 text-base border-red-500/30 hover:bg-red-500/10 text-red-300"
              >
                <XCircle className="w-5 h-5 mr-2" />
                Decline
              </Button>
              <Button
                onClick={() => onAccept(request.id)}
                className={`flex-1 h-14 text-base bg-linear-to-r ${serviceColor} hover:opacity-90 text-white`}
              >
                <CheckCircle className="w-5 h-5 mr-2" />
                Accept Request
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}

export function EnhancedDriverDashboard({ onBack, onNavigate }: EnhancedDriverDashboardProps) {
  const [isOnline, setIsOnline] = useState(false);
  const [currentRequest, setCurrentRequest] = useState<DriverRequest | null>(null);
  const [acceptedRequests, setAcceptedRequests] = useState<DriverRequest[]>([]);
  const [stats, setStats] = useState({ accepted: 0, declined: 0, expired: 0, acceptanceRate: '0.0' });

  const [profile] = useState({
    name: 'Alex Johnson',
    rating: 4.92,
    totalDeliveries: 1247,
    tier: 'Platinum',
    streak: 15
  });

  const [dailyStats] = useState({
    todayEarnings: 187.50,
    todayDeliveries: 12,
    weekEarnings: 1245.30,
    weekDeliveries: 87,
    avgRating: 4.92,
    totalRatings: 1128,
    acceptanceRate: 94,
    onTimeRate: 97,
    completionRate: 99,
    hourlyRate: 28.50,
    streakBonus: 45.00
  });

  const [surgeZones] = useState([
    { area: 'Downtown', multiplier: 1.8, color: 'from-red-500 to-orange-500' },
    { area: 'Financial District', multiplier: 1.5, color: 'from-orange-500 to-yellow-500' },
    { area: 'Harbor Area', multiplier: 1.3, color: 'from-yellow-500 to-green-500' }
  ]);

  const generateMockRequest = (): DriverRequest => {
    const types: Array<'package' | 'ride' | 'food'> = ['package', 'ride', 'food'];
    const type = types[Math.floor(Math.random() * types.length)];
    const distance = Math.random() * 10 + 2;
    const time = Math.ceil(distance * 3 + Math.random() * 10);
    const payout = 5 + distance * 1.5;
    
    return {
      id: `REQ-${Date.now()}`,
      type,
      customerName: ['Sarah Johnson', 'Michael Chen', 'Emily Davis'][Math.floor(Math.random() * 3)],
      customerRating: 4 + Math.random(),
      pickup: { address: '123 Main Street, Downtown', lat: 40.7128, lng: -74.0060 },
      dropoff: { address: '555 Broadway, Theater District', lat: 40.7590, lng: -73.9845 },
      distance: parseFloat(distance.toFixed(1)),
      estimatedTime: time,
      payout: parseFloat(payout.toFixed(2)),
      surge: Math.random() > 0.8 ? parseFloat((Math.random() * 10).toFixed(2)) : undefined,
      tip: Math.random() > 0.5 ? parseFloat((Math.random() * 8 + 2).toFixed(2)) : undefined,
      priority: ['standard', 'express', 'scheduled'][Math.floor(Math.random() * 3)] as 'standard' | 'express' | 'scheduled',
      timestamp: new Date(),
      acceptanceDeadline: 15
    };
  };

  const triggerTestRequest = () => {
    if (!isOnline) {
      toast.error('Go online first to receive requests');
      return;
    }
    const request = generateMockRequest();
    setCurrentRequest(request);
    toast.info(`New ${request.type} request!`);
  };

  const acceptRequest = (id: string) => {
    if (currentRequest && currentRequest.id === id) {
      setAcceptedRequests(prev => [...prev, currentRequest]);
      setStats(prev => ({
        ...prev,
        accepted: prev.accepted + 1,
        acceptanceRate: (((prev.accepted + 1) / (prev.accepted + prev.declined + prev.expired + 1)) * 100).toFixed(1)
      }));
      toast.success(`Request accepted! Navigate to ${currentRequest.pickup.address}`);
      setCurrentRequest(null);
    }
  };

  const declineRequest = (id: string) => {
    if (currentRequest && currentRequest.id === id) {
      setStats(prev => ({
        ...prev,
        declined: prev.declined + 1,
        acceptanceRate: ((prev.accepted / (prev.accepted + prev.declined + prev.expired + 1)) * 100).toFixed(1)
      }));
      setCurrentRequest(null);
    }
  };

  const completeRequest = (id: string) => {
    setAcceptedRequests(prev => prev.filter(req => req.id !== id));
    toast.success('Delivery completed! Great job!');
  };

  const handleStatusToggle = () => {
    const newStatus = !isOnline;
    setIsOnline(newStatus);
    toast.success(`You are now ${newStatus ? 'online' : 'offline'}`);
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-950 via-gray-900 to-black text-white">
      <RequestPopup
        request={currentRequest}
        onAccept={acceptRequest}
        onDecline={declineRequest}
        onClose={() => setCurrentRequest(null)}
      />

      <motion.nav
        className="border-b border-white/10 bg-black/50 backdrop-blur-xl sticky top-0 z-40"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={onBack} className="hover:bg-white/10 text-gray-300">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Exit Driver Mode
              </Button>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-linear-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                  {profile.name.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-lg font-bold">{profile.name}</h1>
                    <Badge className="bg-linear-to-r from-yellow-500 to-orange-500 text-white border-0">
                      <Trophy className="w-3 h-3 mr-1" />
                      {profile.tier}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-400">
                    <div className="flex items-center gap-1">
                      <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                      {profile.rating}
                    </div>
                    <span>•</span>
                    <span>{profile.totalDeliveries} deliveries</span>
                    <span>•</span>
                    <div className="flex items-center gap-1">
                      <Flame className="w-3 h-3 text-orange-500" />
                      {profile.streak} day streak
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <motion.div
                animate={isOnline ? { scale: [1, 1.2, 1] } : {}}
                transition={{ repeat: isOnline ? Infinity : 0, duration: 2 }}
                className={`flex items-center gap-2 px-4 py-2 rounded-full ${
                  isOnline ? 'bg-green-500/20 border border-green-500/50' : 'bg-gray-700/50 border border-gray-600'
                }`}
              >
                <div className={`w-2.5 h-2.5 rounded-full ${isOnline ? 'bg-green-500' : 'bg-gray-500'}`} />
                <span className="text-sm font-medium">{isOnline ? 'Online' : 'Offline'}</span>
              </motion.div>
              <Switch checked={isOnline} onCheckedChange={handleStatusToggle} />
              <Button variant="ghost" size="icon" className="hover:bg-white/10">
                <Bell className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => onNavigate?.('driver-settings')} className="hover:bg-white/10">
                <Settings className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </motion.nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isOnline && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-xl bg-linear-to-r from-green-600 to-emerald-600 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <Radio className="w-6 h-6" />
              <div>
                <h3 className="font-semibold">You're online and ready!</h3>
                <p className="text-sm text-green-100">New requests will appear automatically</p>
              </div>
            </div>
            <Button variant="secondary" onClick={triggerTestRequest}>
              <Zap className="w-4 h-4 mr-2" />
              Simulate Request (Test)
            </Button>
          </motion.div>
        )}

        <div className="grid gap-4 md:grid-cols-4 mb-6">
          <Card className="bg-linear-to-br from-green-600 to-emerald-700 text-white border-0">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm mb-1 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    Today's Earnings
                  </p>
                  <p className="text-4xl font-bold mb-1">${dailyStats.todayEarnings.toFixed(2)}</p>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-green-100">{dailyStats.todayDeliveries} deliveries</span>
                    {dailyStats.streakBonus > 0 && (
                      <>
                        <span>•</span>
                        <span className="text-yellow-300 flex items-center gap-1">
                          <Flame className="w-3 h-3" />
                          +${dailyStats.streakBonus}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <DollarSign className="w-16 h-16 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-linear-to-br from-gray-800 to-gray-900 border-white/10">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400 mb-1">This Week</p>
                  <p className="text-3xl font-bold mb-1">${dailyStats.weekEarnings.toFixed(2)}</p>
                  <p className="text-sm text-gray-400">{dailyStats.weekDeliveries} deliveries</p>
                </div>
                <BarChart3 className="w-10 h-10 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-linear-to-br from-gray-800 to-gray-900 border-white/10">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400 mb-1">Hourly Rate</p>
                  <p className="text-3xl font-bold mb-1">${dailyStats.hourlyRate.toFixed(2)}</p>
                  <p className="text-sm text-green-400 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    +12% vs last week
                  </p>
                </div>
                <Clock className="w-10 h-10 text-purple-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-linear-to-br from-yellow-600 to-orange-600 text-white border-0">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-yellow-100 mb-1">Rating</p>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-3xl font-bold">{dailyStats.avgRating}</p>
                    <Star className="w-6 h-6 fill-yellow-300 text-yellow-300" />
                  </div>
                  <p className="text-sm text-yellow-100">{dailyStats.totalRatings} ratings</p>
                </div>
                <Award className="w-10 h-10 opacity-20" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-6 bg-linear-to-br from-gray-800 to-gray-900 border-white/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Activity className="w-5 h-5 text-blue-500" />
              Performance Metrics
              <Badge className="ml-auto bg-green-500/20 text-green-300 border-green-500/30">Excellent</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-3">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-400">Acceptance Rate</span>
                  <span className="text-lg font-bold text-white">{dailyStats.acceptanceRate}%</span>
                </div>
                <Progress value={dailyStats.acceptanceRate} className="h-2 bg-gray-700" />
                <p className="text-xs text-gray-500 mt-1">Target: 85%+</p>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-400">On-Time Rate</span>
                  <span className="text-lg font-bold text-white">{dailyStats.onTimeRate}%</span>
                </div>
                <Progress value={dailyStats.onTimeRate} className="h-2 bg-gray-700" />
                <p className="text-xs text-gray-500 mt-1">Target: 90%+</p>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-400">Completion Rate</span>
                  <span className="text-lg font-bold text-white">{dailyStats.completionRate}%</span>
                </div>
                <Progress value={dailyStats.completionRate} className="h-2 bg-gray-700" />
                <p className="text-xs text-gray-500 mt-1">Target: 95%+</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2 mb-6">
          <Card className="bg-linear-to-br from-gray-800 to-gray-900 border-white/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Zap className="w-5 h-5 text-yellow-500" />
                Surge Zones
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {surgeZones.map((zone, index) => (
                  <motion.div
                    key={zone.area}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full bg-linear-to-r ${zone.color}`} />
                      <span className="text-white font-medium">{zone.area}</span>
                    </div>
                    <Badge className={`bg-linear-to-r ${zone.color} text-white border-0 font-bold`}>
                      {zone.multiplier}x
                    </Badge>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-linear-to-br from-gray-800 to-gray-900 border-white/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <BarChart3 className="w-5 h-5 text-green-500" />
                Request Stats
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-gray-300">Accepted</span>
                  </div>
                  <span className="text-2xl font-bold text-white">{stats.accepted}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                  <div className="flex items-center gap-2">
                    <XCircle className="w-5 h-5 text-red-500" />
                    <span className="text-gray-300">Declined</span>
                  </div>
                  <span className="text-2xl font-bold text-white">{stats.declined}</span>
                </div>
                <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 text-center">
                  <p className="text-sm text-gray-400 mb-1">Acceptance Rate</p>
                  <p className="text-3xl font-bold text-white">{stats.acceptanceRate}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {acceptedRequests.length > 0 && (
          <Card className="mb-6 bg-linear-to-br from-blue-600 to-cyan-600 border-0">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Package className="w-5 h-5" />
                Active Requests ({acceptedRequests.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {acceptedRequests.map((request) => (
                  <div key={request.id} className="p-4 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-semibold text-white">{request.customerName}</p>
                        <Badge className="mt-1 bg-white/20 text-white">{request.type.toUpperCase()}</Badge>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-white">
                          ${(request.payout + (request.tip || 0) + (request.surge || 0)).toFixed(2)}
                        </p>
                        <p className="text-xs text-white/70">{request.distance.toFixed(1)} mi • {request.estimatedTime} min</p>
                      </div>
                    </div>
                    <div className="space-y-2 mb-3">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-white" />
                        <span className="text-sm text-white/90">{request.pickup.address}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Navigation className="w-4 h-4 text-white" />
                        <span className="text-sm text-white/90">{request.dropoff.address}</span>
                      </div>
                    </div>
                    <Button onClick={() => completeRequest(request.id)} variant="secondary" className="w-full">
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Complete Delivery
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4 md:grid-cols-4">
          <Button onClick={() => onNavigate?.('driver-jobs')} className="h-24 flex-col gap-2 bg-linear-to-br from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 border border-white/10" variant="outline">
            <Package className="w-6 h-6 text-blue-500" />
            <span>Available Jobs</span>
          </Button>
          <Button onClick={() => onNavigate?.('driver-earnings')} className="h-24 flex-col gap-2 bg-linear-to-br from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 border border-white/10" variant="outline">
            <DollarSign className="w-6 h-6 text-green-500" />
            <span>Earnings</span>
          </Button>
          <Button onClick={() => onNavigate?.('driver-stats')} className="h-24 flex-col gap-2 bg-linear-to-br from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 border border-white/10" variant="outline">
            <BarChart3 className="w-6 h-6 text-purple-500" />
            <span>Statistics</span>
          </Button>
          <Button onClick={() => onNavigate?.('driver-schedule')} className="h-24 flex-col gap-2 bg-linear-to-br from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 border border-white/10" variant="outline">
            <Calendar className="w-6 h-6 text-orange-500" />
            <span>Schedule</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
