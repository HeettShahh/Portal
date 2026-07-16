import { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Separator } from '../../../components/ui/separator';
import { Switch } from '../../../components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { ScrollArea } from '../../../components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../../../components/ui/dialog';
import { useDriverProfile } from '../hooks/useDriverProfile';
import { useDriverDeliveries } from '../hooks/useDriverDeliveries';
import { useMultiServiceDriver } from '../hooks/useMultiServiceDriver';
import { useDriverTiers } from '../hooks/useDriverTiers';
import { useDriverQuests } from '../hooks/useDriverQuests';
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
  Phone,
  MessageSquare,
  User,
  Zap,
  Award,
  Activity,
  Settings,
  Crown,
  Target,
  Car,
  UtensilsCrossed,
  Trophy,
  Loader2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { AnimatedSection } from '../../../components/common/AnimatedSection';
import { toast } from 'sonner';
import { DriverTierDisplay } from '../../driver/components/DriverTierDisplay';
import type { Page } from '../../../types';

type DriverDashboardProps = {
  onBack: () => void;
  onNavigate?: (page: Page) => void;
};

export function DriverDashboard({ onBack, onNavigate }: DriverDashboardProps) {
  const {
    profile,
    stats,
    stats: profileStats,
    loading: profileLoading,
    toggleOnline,
    getStatusColor,
    getStatusLabel,
  } = useDriverProfile();

  const { getTotalDeliveries, getTotalEarnings, isMultiServicePro } = useMultiServiceDriver();
  const { tierInfo, getTierColor, getTierName, getTierBadgeColor } = useDriverTiers(getTotalDeliveries());
  const { quests, getTotalPendingRewards } = useDriverQuests();

  const {
    getAvailableDeliveries,
    getAcceptedDeliveries,
    acceptDelivery,
    rejectDelivery,
    markPickedUp,
    markDelivered,
    getStatusColor: getDeliveryStatusColor,
    getPriorityColor,
    getPriorityLabel,
  } = useDriverDeliveries();

  // 2. Local State
  const [selectedDeliveryId, setSelectedDeliveryId] = useState<string | null>(null);
  const [showDeliveryDialog, setShowDeliveryDialog] = useState(false);

  // 3. Computed Data
  const availableDeliveries = getAvailableDeliveries();
  const activeDeliveries = getAcceptedDeliveries();
  const pendingRewards = getTotalPendingRewards();

  // 4. Loading Guard
  if (profileLoading || !profile || !profileStats) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  // 5. Handlers (Updated to include serviceType)
  const handleStatusToggle = () => {
    toggleOnline();
    const nextStatus = profile.status === 'online' ? 'offline' : 'online';
    toast.success(`You are now ${nextStatus}`);
  };

  // Added serviceType to handlers
  const handleAcceptDelivery = (id: string, serviceType: 'packages' | 'rides') => {
    acceptDelivery(id, serviceType);
    toast.success('Request accepted!');
    setShowDeliveryDialog(false);
  };

  const handleRejectDelivery = (id: string) => {
    rejectDelivery(id);
    toast.info('Delivery declined');
    setShowDeliveryDialog(false);
  };

  const handleMarkPickedUp = (id: string, serviceType: 'packages' | 'rides') => {
    markPickedUp(id, serviceType);
    toast.success(serviceType === 'rides' ? 'Ride started!' : 'Package picked up!');
  };

  const handleMarkDelivered = (id: string, payment: number, serviceType: 'packages' | 'rides') => {
    markDelivered(id, payment, serviceType);
    toast.success('Task completed! 🎉');
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMs / 3600000);
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  };

  const currentDelivery = availableDeliveries.find((d) => d.id === selectedDeliveryId);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.nav
        className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-40"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={onBack}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Exit Driver Mode
              </Button>
              <div className="flex items-center gap-3">
                {profile.photo ? (
                  <img
                    src={profile.photo}
                    alt={profile.name}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-linear-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white">
                    {profile.name.charAt(0)}
                  </div>
                )}
                <div>
                  <h1 className="text-lg">{profile.name}</h1>
                  <div className="flex items-center gap-2">
                    <Star className="w-3 h-3 text-yellow-600 fill-yellow-600" />
                    <span className="text-xs text-muted-foreground">{profile.rating} • {profile.totalDeliveries} deliveries</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Status Toggle */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${getStatusColor(profile.status)}`} />
                <span className="text-sm">{getStatusLabel(profile.status)}</span>
              </div>
              <Switch checked={profile.status === 'online'} onCheckedChange={handleStatusToggle} />
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => onNavigate?.('driver-settings')}
              >
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatedSection>
          {/* Earnings Overview */}
          <div className="grid gap-4 md:grid-cols-4 mb-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="bg-linear-to-br from-green-600 to-emerald-600 text-white border-0">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-100 text-sm mb-1">Today's Earnings</p>
                      <p className="text-3xl">${stats.todayEarnings.toFixed(2)}</p>
                      <p className="text-sm text-green-100 mt-1">{stats.todayDeliveries} deliveries</p>
                    </div>
                    <DollarSign className="w-12 h-12 opacity-50" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">This Week</p>
                      <p className="text-2xl">${(stats as any).weekEarnings.toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground mt-1">{(stats as any).weekDeliveries} deliveries</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">This Month</p>
                      <p className="text-2xl">${(stats as any).monthEarnings.toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground mt-1">{(stats as any).monthDeliveries} deliveries</p>
                    </div>
                    <Calendar className="w-8 h-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Rating</p>
                      <div className="flex items-center gap-2">
                        <p className="text-2xl">{stats.avgRating}</p>
                        <Star className="w-5 h-5 text-yellow-600 fill-yellow-600" />
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{stats.totalRatings} ratings</p>
                    </div>
                    <Award className="w-8 h-8 text-orange-600" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Performance Metrics */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Performance Metrics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Acceptance Rate</span>
                    <span className="text-sm">{stats.acceptanceRate}%</span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full"
                      style={{ width: `${stats.acceptanceRate}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">On-Time Rate</span>
                    <span className="text-sm">{stats.onTimeRate}%</span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${stats.onTimeRate}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Cancellation Rate</span>
                    <span className="text-sm">{stats.cancellationRate}%</span>
                  </div>
                  <div className="w-full bg-secondary rounded-full h-2">
                    <div
                      className="bg-red-600 h-2 rounded-full"
                      style={{ width: `${stats.cancellationRate}%` }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* TIER 3: Quick Access Cards */}
          <div className="grid gap-4 md:grid-cols-3 mb-6">
            {/* Driver Tier Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              onClick={() => onNavigate?.('driver-tiers')}
              className="cursor-pointer"
            >
              <DriverTierDisplay totalDeliveries={getTotalDeliveries()} compact={true} />
            </motion.div>

            {/* Multi-Service Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <Card 
                className={`cursor-pointer hover:shadow-lg transition-all ${
                  isMultiServicePro() ? 'bg-linear-to-br from-purple-600 to-pink-600 text-white border-0' : ''
                }`}
                onClick={() => onNavigate?.('driver-services')}
              >
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Car className="w-5 h-5" />
                        <span className="text-sm opacity-90">Services</span>
                      </div>
                      <h3 className="text-2xl font-bold">
                        {isMultiServicePro() ? 'Multi-Service Pro' : 'Multi-Service'}
                      </h3>
                    </div>
                    <UtensilsCrossed className="w-12 h-12 opacity-30" />
                  </div>
                  {onNavigate && (
                    <Button 
                      variant={isMultiServicePro() ? 'secondary' : 'default'} 
                      size="sm" 
                      className="w-full"
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigate('driver-services');
                      }}
                    >
                      Manage Services
                    </Button>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Quests Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              <Card 
                className="cursor-pointer hover:shadow-lg transition-all bg-linear-to-br from-orange-600 to-red-600 text-white border-0"
                onClick={() => onNavigate?.('driver-quests')}
              >
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Target className="w-5 h-5" />
                        <span className="text-sm opacity-90">Active Quests</span>
                      </div>
                      <h3 className="text-2xl font-bold">${pendingRewards.toFixed(2)}</h3>
                      <p className="text-sm opacity-90">pending rewards</p>
                    </div>
                    <Trophy className="w-12 h-12 opacity-30" />
                  </div>
                  {onNavigate && (
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      className="w-full"
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigate('driver-quests');
                      }}
                    >
                      View Quests
                    </Button>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Deliveries Section */}
          <Tabs defaultValue="available" className="space-y-4">
            <TabsList className="grid w-full md:w-full grid-cols-2">
              <TabsTrigger value="available" className="gap-2">
                <Zap className="w-4 h-4" />
                Available ({availableDeliveries.length})
              </TabsTrigger>
              <TabsTrigger value="active" className="gap-2">
                <Package className="w-4 h-4" />
                Active ({activeDeliveries.length})
              </TabsTrigger>
            </TabsList>

            {/* Available Deliveries */}
            <TabsContent value="available">
              <Card>
                <CardHeader>
                  <CardTitle>Available Deliveries</CardTitle>
                  <CardDescription>
                    {profile.status !== 'online'
                      ? 'Go online to see available deliveries'
                      : 'Accept deliveries to start earning'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {profile.status !== 'online' ? (
                    <div className="text-center py-12">
                      <Activity className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground mb-4">You are currently offline</p>
                      <Button onClick={handleStatusToggle}>
                        <Zap className="w-4 h-4 mr-2" />
                        Go Online
                      </Button>
                    </div>
                  ) : availableDeliveries.length === 0 ? (
                    <div className="text-center py-12">
                      <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">No available deliveries at the moment</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        New deliveries will appear here automatically
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <AnimatePresence>
                        {availableDeliveries.map((delivery, index) => (
                          <motion.div
                            key={delivery.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{ delay: index * 0.05 }}
                          >
                            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                              <CardContent className="p-4">
                                <div className="flex items-start justify-between mb-3">
                                  <div className="flex items-center gap-3">
                                    {delivery.customerPhoto ? (
                                      <img
                                        src={delivery.customerPhoto}
                                        alt={delivery.customerName}
                                        className="w-12 h-12 rounded-full object-cover"
                                      />
                                    ) : (
                                      <div className="w-12 h-12 rounded-full bg-linear-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white">
                                        {delivery.customerName.charAt(0)}
                                      </div>
                                    )}
                                    <div>
                                      <p className="text-sm mb-1">{delivery.customerName}</p>
                                      <Badge className={getPriorityColor(delivery.priority)}>
                                        {getPriorityLabel(delivery.priority)}
                                      </Badge>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-lg text-green-600">${delivery.payment.toFixed(2)}</p>
                                    <p className="text-xs text-muted-foreground">{formatTime(delivery.requestedTime)}</p>
                                  </div>
                                </div>

                                <div className="space-y-2 mb-3">
                                  <div className="flex items-start gap-2">
                                    <MapPin className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                                    <div className="flex-1 min-w-0">
                                      <p className="text-xs text-muted-foreground">Pickup</p>
                                      <p className="text-sm truncate">{delivery.pickupAddress}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-start gap-2">
                                    <Navigation className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />
                                    <div className="flex-1 min-w-0">
                                      <p className="text-xs text-muted-foreground">Dropoff</p>
                                      <p className="text-sm truncate">{delivery.dropoffAddress}</p>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                                  <span className="flex items-center gap-1">
                                    <Navigation className="w-3 h-3" />
                                    {delivery.distance} mi
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    ~{delivery.estimatedTime} min
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Package className="w-3 h-3" />
                                    {delivery.packageSize}
                                  </span>
                                </div>

                                {delivery.customerNotes && (
                                  <div className="bg-muted/50 p-2 rounded text-xs mb-3">
                                    <AlertCircle className="w-3 h-3 inline mr-1" />
                                    {delivery.customerNotes}
                                  </div>
                                )}

                                <div className="flex gap-2">
                                  <Button
                                    onClick={() => handleAcceptDelivery(delivery.id, delivery.serviceType)}
                                    className="flex-1 bg-green-600 hover:bg-green-700"
                                  >
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    Accept
                                  </Button>
                                  <Button
                                    variant="outline"
                                    onClick={() => handleRejectDelivery(delivery.id)}
                                  >
                                    <XCircle className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    variant="outline"
                                    onClick={() => {
                                      setSelectedDeliveryId(delivery.id);
                                      setShowDeliveryDialog(true);
                                    }}
                                  >
                                    Details
                                  </Button>
                                </div>
                              </CardContent>
                            </Card>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Active Deliveries */}
            <TabsContent value="active">
              <Card>
                <CardHeader>
                  <CardTitle>Active Deliveries</CardTitle>
                  <CardDescription>Your current deliveries in progress</CardDescription>
                </CardHeader>
                <CardContent>
                  {activeDeliveries.length === 0 ? (
                    <div className="text-center py-12">
                      <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">No active deliveries</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {activeDeliveries.map((delivery) => (
                        <Card key={delivery.id} className="border-blue-600">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <p className="text-sm mb-1">{delivery.customerName}</p>
                                <Badge className={getDeliveryStatusColor(delivery.status)}>
                                  {delivery.status === 'accepted' ? 'Heading to Pickup' : 'Delivering'}
                                </Badge>
                              </div>
                              <p className="text-lg text-green-600">${delivery.payment.toFixed(2)}</p>
                            </div>

                            <div className="space-y-2 mb-3">
                              <div className="flex items-start gap-2">
                                <MapPin className="w-4 h-4 text-blue-600 mt-0.5" />
                                <div>
                                  <p className="text-xs text-muted-foreground">
                                    {delivery.status === 'accepted' ? 'Pickup' : 'Dropoff'}
                                  </p>
                                  <p className="text-sm">
                                    {delivery.status === 'accepted'
                                      ? delivery.pickupAddress
                                      : delivery.dropoffAddress}
                                  </p>
                                </div>
                              </div>
                            </div>

                            <div className="flex gap-2">
                              {delivery.status === 'accepted' ? (
                                <Button
                                  onClick={() => handleMarkPickedUp(delivery.id, delivery.serviceType)}
                                  className="flex-1"
                                >
                                  <CheckCircle className="w-4 h-4 mr-2" />
                                  Mark Picked Up
                                </Button>
                              ) : (
                                <Button
                                  onClick={() =>handleMarkDelivered(delivery.id, delivery.payment, delivery.serviceType)}
                                  className="flex-1 bg-green-600 hover:bg-green-700"
                                >
                                  <CheckCircle className="w-4 h-4 mr-2" />
                                  Mark Delivered
                                </Button>
                              )}
                              <Button variant="outline" onClick={() => {
                                console.warn('📞 Call feature - Backend integration required');
                                toast.info('Call Feature', {
                                  description: 'Phone call feature requires backend integration',
                                });
                              }}>
                                <Phone className="w-4 h-4" />
                              </Button>
                              <Button variant="outline" onClick={() => {
                                console.warn('💬 Message feature - Backend integration required');
                                toast.info('Message Feature', {
                                  description: 'In-delivery messaging requires backend integration',
                                });
                              }}>
                                <MessageSquare className="w-4 h-4" />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </AnimatedSection>
      </div>

      {/* Delivery Details Dialog */}
      <Dialog open={showDeliveryDialog} onOpenChange={setShowDeliveryDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delivery Details</DialogTitle>
            <DialogDescription>Review delivery information</DialogDescription>
          </DialogHeader>
          {currentDelivery && (
            <div className="space-y-4 py-4">
              <div className="flex items-center gap-3">
                {currentDelivery.customerPhoto && (
                  <img
                    src={currentDelivery.customerPhoto}
                    alt={currentDelivery.customerName}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                )}
                <div>
                  <p className="text-sm">{currentDelivery.customerName}</p>
                  <Badge className={getPriorityColor(currentDelivery.priority)}>
                    {getPriorityLabel(currentDelivery.priority)}
                  </Badge>
                </div>
              </div>
              <Separator />
              <div className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Package</p>
                  <p className="text-sm">{currentDelivery.packageDescription}</p>
                  <p className="text-xs text-muted-foreground">Size: {currentDelivery.packageSize}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Pickup Address</p>
                  <p className="text-sm">{currentDelivery.pickupAddress}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Dropoff Address</p>
                  <p className="text-sm">{currentDelivery.dropoffAddress}</p>
                </div>
                {currentDelivery.customerNotes && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Customer Notes</p>
                    <p className="text-sm bg-muted p-2 rounded">{currentDelivery.customerNotes}</p>
                  </div>
                )}
                <div className="flex gap-4 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">Distance</p>
                    <p>{currentDelivery.distance} mi</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Est. Time</p>
                    <p>{currentDelivery.estimatedTime} min</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Payment</p>
                    <p className="text-green-600">${currentDelivery.payment.toFixed(2)}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeliveryDialog(false)}>
              Close
            </Button>
            {currentDelivery && (
              <Button onClick={() => handleAcceptDelivery(currentDelivery.id, currentDelivery.serviceType)}>
                <CheckCircle className="w-4 h-4 mr-2" />
                Accept Delivery
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}