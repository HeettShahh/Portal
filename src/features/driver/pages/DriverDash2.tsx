import { useState, useEffect } from 'react';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Switch } from '../../../components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { Progress } from '../../../components/ui/progress';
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
  AlertCircle,
  Calendar,
  Award,
  Activity,
  Settings,
  Target,
  Car,
  UtensilsCrossed,
  Trophy,
  Zap,
  Bell,
  TrendingDown,
  Radio,
  PlayCircle,
  PauseCircle,
  BarChart3,
  Flame,
  Shield,
  Gift,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { DriverRequestPopup } from '../components/DriverRequestPopup';
import { useDriverRequests } from '../hooks/useDriverRequests';

type DriverDashboardProps = {
  onBack: () => void;
  onNavigate?: (page: string) => void;
};

export function DriverDashboard({ onBack, onNavigate }: DriverDashboardProps) {
  const {
    currentRequest,
    isOnline,
    acceptedRequests,
    requestHistory,
    stats,
    goOnline,
    goOffline,
    acceptRequest,
    declineRequest,
    closeRequest,
    completeRequest,
    triggerTestRequest
  } = useDriverRequests();

  // Mock driver profile data
  const [profile] = useState({
    name: 'Alex Johnson',
    photo: null,
    rating: 4.92,
    totalDeliveries: 1247,
    status: 'online' as 'online' | 'offline',
    tier: 'Platinum',
    streak: 15
  });

  const [dailyStats] = useState({
    todayEarnings: 187.50,
    todayDeliveries: 12,
    weekEarnings: 1245.30,
    weekDeliveries: 87,
    monthEarnings: 4890.75,
    monthDeliveries: 342,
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

  const handleStatusToggle = () => {
    if (isOnline) {
      goOffline();
    } else {
      goOnline();
    }
  };

  // Calculate real-time earnings
  const totalActiveEarnings = acceptedRequests.reduce((sum, req) => {
    return sum + req.payout + (req.tip || 0) + (req.surge || 0);
  }, 0);

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-950 via-gray-900 to-black text-white">
      {/* Driver Request Popup */}
      <DriverRequestPopup
        request={currentRequest}
        onAccept={acceptRequest}
        onDecline={declineRequest}
        onClose={closeRequest}
      />

      {/* Header */}
      <motion.nav
        className="border-b border-white/10 bg-black/50 backdrop-blur-xl sticky top-0 z-40"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                onClick={onBack}
                className="hover:bg-white/10 text-gray-300 hover:text-white"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Exit Driver Mode
              </Button>
              <div className="flex items-center gap-4">
                {profile.photo ? (
                  <img
                    src={profile.photo}
                    alt={profile.name}
                    className="w-12 h-12 rounded-full object-cover border-2 border-blue-500"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-linear-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                    {profile.name.charAt(0)}
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-lg font-bold">{profile.name}</h1>
                    <Badge className="bg-linear-to-r from-yellow-500 to-orange-500 text-white border-0">
                      <Trophy className="w-3 h-3 mr-1" />
                      {profile.tier}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                      <span className="text-xs text-gray-400">{profile.rating}</span>
                    </div>
                    <span className="text-xs text-gray-500">•</span>
                    <span className="text-xs text-gray-400">{profile.totalDeliveries} deliveries</span>
                    <span className="text-xs text-gray-500">•</span>
                    <div className="flex items-center gap-1">
                      <Flame className="w-3 h-3 text-orange-500" />
                      <span className="text-xs text-gray-400">{profile.streak} day streak</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Status Toggle */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <motion.div
                  animate={isOnline ? { scale: [1, 1.2, 1] } : {}}
                  transition={{ repeat: isOnline ? Infinity : 0, duration: 2 }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full ${
                    isOnline 
                      ? 'bg-green-500/20 border border-green-500/50' 
                      : 'bg-gray-700/50 border border-gray-600'
                  }`}
                >
                  <div className={`w-2.5 h-2.5 rounded-full ${isOnline ? 'bg-green-500' : 'bg-gray-500'}`} />
                  <span className="text-sm font-medium">{isOnline ? 'Online' : 'Offline'}</span>
                </motion.div>
                <Switch 
                  checked={isOnline} 
                  onCheckedChange={handleStatusToggle}
                  className="data-[state=checked]:bg-green-500"
                />
              </div>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => onNavigate?.('driver-notifications')}
                className="relative hover:bg-white/10"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => onNavigate?.('driver-settings')}
                className="hover:bg-white/10"
              >
                <Settings className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Status Banner */}
        <AnimatePresence>
          {isOnline && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-6 p-4 rounded-xl bg-linear-to-r from-green-600 to-emerald-600 border border-green-500/30 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
                >
                  <Radio className="w-6 h-6" />
                </motion.div>
                <div>
                  <h3 className="font-semibold">You're online and ready!</h3>
                  <p className="text-sm text-green-100">New requests will appear automatically</p>
                </div>
              </div>
              <Button 
                variant="secondary" 
                onClick={triggerTestRequest}
                className="gap-2"
              >
                <Zap className="w-4 h-4" />
                Simulate Request (Test)
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Earnings Overview - Enhanced */}
        <div className="grid gap-4 md:grid-cols-4 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="bg-linear-to-br from-green-600 to-emerald-700 text-white border-0 overflow-hidden relative">
              <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
              <CardContent className="pt-6 relative">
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
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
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
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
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
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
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
          </motion.div>
        </div>

        {/* Performance Metrics - Enhanced */}
        <Card className="mb-6 bg-linear-to-br from-gray-800 to-gray-900 border-white/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-white">
              <Activity className="w-5 h-5 text-blue-500" />
              Performance Metrics
              <Badge className="ml-auto bg-green-500/20 text-green-300 border-green-500/30">
                Excellent
              </Badge>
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

        {/* Surge Zones & Quick Stats */}
        <div className="grid gap-4 md:grid-cols-2 mb-6">
          {/* Surge Zones */}
          <Card className="bg-linear-to-br from-gray-800 to-gray-900 border-white/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Zap className="w-5 h-5 text-yellow-500" />
                Surge Zones
              </CardTitle>
              <CardDescription className="text-gray-400">High demand areas right now</CardDescription>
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

          {/* Request Stats */}
          <Card className="bg-linear-to-br from-gray-800 to-gray-900 border-white/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <BarChart3 className="w-5 h-5 text-green-500" />
                Request Stats
              </CardTitle>
              <CardDescription className="text-gray-400">Your request activity</CardDescription>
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
                <div className="flex items-center justify-between p-3 rounded-lg bg-gray-500/10 border border-gray-500/20">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-gray-500" />
                    <span className="text-gray-300">Expired</span>
                  </div>
                  <span className="text-2xl font-bold text-white">{stats.expired}</span>
                </div>
                <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 text-center">
                  <p className="text-sm text-gray-400 mb-1">Acceptance Rate</p>
                  <p className="text-3xl font-bold text-white">{stats.acceptanceRate}%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Active Requests */}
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
                        <Badge className="mt-1 bg-white/20 text-white border-white/30">
                          {request.type.toUpperCase()}
                        </Badge>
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
                    <Button
                      onClick={() => completeRequest(request.id)}
                      variant="secondary"
                      className="w-full"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Complete Delivery
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Navigation */}
        <div className="grid gap-4 md:grid-cols-4">
          <Button
            onClick={() => onNavigate?.('driver-jobs')}
            className="h-24 flex-col gap-2 bg-linear-to-br from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 border border-white/10"
            variant="outline"
          >
            <Package className="w-6 h-6 text-blue-500" />
            <span>Available Jobs</span>
          </Button>
          <Button
            onClick={() => onNavigate?.('driver-earnings')}
            className="h-24 flex-col gap-2 bg-linear-to-br from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 border border-white/10"
            variant="outline"
          >
            <DollarSign className="w-6 h-6 text-green-500" />
            <span>Earnings</span>
          </Button>
          <Button
            onClick={() => onNavigate?.('driver-stats')}
            className="h-24 flex-col gap-2 bg-linear-to-br from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 border border-white/10"
            variant="outline"
          >
            <BarChart3 className="w-6 h-6 text-purple-500" />
            <span>Statistics</span>
          </Button>
          <Button
            onClick={() => onNavigate?.('driver-schedule')}
            className="h-24 flex-col gap-2 bg-linear-to-br from-gray-800 to-gray-900 hover:from-gray-700 hover:to-gray-800 border border-white/10"
            variant="outline"
          >
            <Calendar className="w-6 h-6 text-orange-500" />
            <span>Schedule</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
