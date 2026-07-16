import { motion } from 'framer-motion';
import {
  Activity,
  ArrowLeftRight,
  Bell,
  Calendar,
  ChevronRight,
  DollarSign,
  LogOut,
  MessageSquare,
  Navigation,
  Package,
  Settings,
  Star,
  TrendingUp,
  Truck,
  User as UserIcon,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { User } from '../../../App';
import { AnimatedCard, AnimatedSection } from '../../../components/common/AnimatedSection';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../../../components/ui/dropdown-menu';
import { Switch } from '../../../components/ui/switch';
import { AuthModal, AuthUser } from '../../auth/components/AuthModal';
import { useDriverDeliveries } from '../hooks/useDriverDeliveries';
import { useDriverProfile } from '../hooks/useDriverProfile';
import { useDriverStats } from '../hooks/useDriverStats';
import { useDriverRequest } from './DriverRequestContext';
import { useNotificationSound } from '../../shared/hooks/useNotificationSound';

type DriverLandingPageProps = {
    onNavigate: (page: string) => void;
    onAuthSuccess: (user: User) => void; 
    onLogout: () => void;
    onSwitchToUser: () => void;
    user: User; 
    showAuthModal: boolean;
    onCloseAuthModal: () => void;
};

export function DriverLandingPage({ 
  onNavigate, 
  onAuthSuccess, 
  onLogout, 
  onSwitchToUser,
  user, // We still use this for the initial Auth check, but NOT for display data
  showAuthModal, 
  onCloseAuthModal 
}: DriverLandingPageProps) {

  // 1. Get REAL-TIME Profile Data
  // This hook listens to 'drivers/{uid}', ensuring name/status/stats are always fresh
  const { profile, stats, loading, toggleOnline } = useDriverProfile();

  const { 
    getAvailableDeliveries, 
    getAcceptedDeliveries 
  } = useDriverDeliveries();

  // 3. REAL-TIME STATS (The Fix)
  // We fetch 'all' for totals, and 'day' for today's dashboard card
  const { stats: allTimeStats } = useDriverStats('all');
  const { stats: todayStats } = useDriverStats('day');

  const [authDefaultTab, setAuthDefaultTab] = useState<'login' | 'signup'>('login');
  const [localShowAuthModal, setLocalShowAuthModal] = useState(false);
  const isAuthModalOpen = showAuthModal || localShowAuthModal;
  const { unlockAudio } = useNotificationSound('/notification.mp3');
  const handleCloseAuthModal = () => {
    setLocalShowAuthModal(false);
    onCloseAuthModal();
  };

  const handleAuthModalSuccess = (authUser: AuthUser) => {
    onAuthSuccess(authUser);
  };

  const isOnline = profile?.status === 'online';

  // 2. CRITICAL FIX: Guard clause to prevent accessing stats/profile while loading
  if (loading || !profile || !stats) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="text-slate-500 animate-pulse">Synchronizing driver profile...</p>
        </div>
      </div>
    );
  }

  // --- DYNAMIC STATS ---
  const availableCount = getAvailableDeliveries().length;
  const activeCount = getAcceptedDeliveries().length;

  // ✅ FIX: Use name from Firestore Profile if available, fallback to Auth User
  // This ensures if they edit their name in Settings, it updates here immediately.
  const displayName = profile?.personalInfo?.firstName 
    ? `${profile.personalInfo.firstName} ${profile.personalInfo.lastName}`
    : (user?.name || 'Driver');

  const displayEmail = profile?.personalInfo?.email || user?.email;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950">
      
      {/* Navigation - Driver Theme (Blue) */}
      <motion.nav 
        className="border-b bg-gradient-to-r bg-blue-600 text-white sticky top-0 z-40 shadow-lg"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <motion.div 
              className="flex items-center gap-2 cursor-pointer"
              whileHover={{ scale: 1.05 }}
              transition={{ type: 'spring', stiffness: 400, damping: 17 }}
              onClick={() => onNavigate('driver-home')}
            >
              <Truck className="w-8 h-8 text-white" />
              <span className="text-xl font-bold tracking-tight">Portal Driver</span>
            </motion.div>
            
            <div className="flex items-center gap-4">
              {user ? (
                <>
                  {/* Online/Offline Toggle */}
                  <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-lg">
                    <span className="text-sm">{isOnline ? 'Online' : 'Offline'}</span>
                    <Switch 
                      checked={isOnline} 
                      onCheckedChange={() => toggleOnline()}
                    />
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="gap-2 text-white hover:bg-white/10">
                        <UserIcon className="w-4 h-4" />
                        {/* ✅ FIX: Use real-time name here */}
                        {displayName}
                        <Badge className="bg-blue-700 text-white border-0">
                          Driver
                        </Badge>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <div className="px-2 py-2">
                        {/* ✅ FIX: Use real-time name/email here */}
                        <p className="text-sm font-bold">{displayName}</p>
                        <p className="text-xs text-muted-foreground">{displayEmail}</p>
                        <Badge className="mt-1 text-xs bg-blue-600">
                          Driver Mode
                        </Badge>
                      </div>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={onSwitchToUser}>
                        <ArrowLeftRight className="w-4 h-4 mr-2" />
                        Switch to User Mode
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuLabel>Driver Features</DropdownMenuLabel>
                      <DropdownMenuItem onClick={() => onNavigate('driver-jobs')}>
                        <Package className="w-4 h-4 mr-2" />
                        Available Deliveries
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onNavigate('driver-active-deliveries')}>
                        <Navigation className="w-4 h-4 mr-2" />
                        Active Deliveries
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onNavigate('driver-earnings')}>
                        <DollarSign className="w-4 h-4 mr-2" />
                        Earnings
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onNavigate('driver-schedule')}>
                        <Calendar className="w-4 h-4 mr-2" />
                        My Schedule
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onNavigate('driver-stats')}>
                        <Activity className="w-4 h-4 mr-2" />
                        Performance Stats
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onNavigate('driver-vehicle')}>
                        <Truck className="w-4 h-4 mr-2" />
                        Vehicle Info
                      </DropdownMenuItem>
                      
                      <DropdownMenuSeparator />
                      <DropdownMenuLabel>Account</DropdownMenuLabel>
                      <DropdownMenuItem onClick={() => onNavigate('driver-profile')}>
                        <UserIcon className="w-4 h-4 mr-2" />
                        Driver Profile
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onNavigate('driver-messages')}>
                        <MessageSquare className="w-4 h-4 mr-2" />
                        Messages
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onNavigate('driver-notifications')}>
                        <Bell className="w-4 h-4 mr-2" />
                        Notifications
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => onNavigate('driver-settings')}>
                        <Settings className="w-4 h-4 mr-2" />
                        Settings
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={onLogout} className="text-red-600">
                        <LogOut className="w-4 h-4 mr-2" />
                        Logout
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <Button 
                  onClick={() => {
                    setAuthDefaultTab('login');
                    setLocalShowAuthModal(true);
                  }}
                  className="bg-white text-blue-600 hover:bg-blue-50"
                >
                  Driver Login
                </Button>
              )}
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <AnimatedSection className="pt-16 pb-12 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className={`inline-flex items-center gap-2 mb-6 px-4 py-1.5 rounded-full border shadow-sm backdrop-blur-md ${
                isOnline 
                ? 'bg-green-600 border-green-600/30 text-green-700 dark:text-green-300' 
                : 'bg-gray-300 dark:bg-white/10 border-gray-300 dark:border-gray text-gray-600 dark:text-gray-600'
            }`}>
               <div className={`w-2.5 h-2.5 rounded-full ${isOnline ? 'bg-green-500 animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.5)]' : 'bg-slate-400'}`} />
               <span className="text-l font-bold uppercase tracking-wider">{isOnline ? 'ONLINE & ACTIVE' : 'CURRENTLY OFFLINE'}</span>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-black mb-6 tracking-tight drop-shadow-md text-slate-900 dark:text-white">
              {isOnline ? `Let's make money, ${profile?.personalInfo?.firstName || 'Driver'}` : 'Ready to start earning?'}
            </h1>
            
            <p className="text-xl md:text-2xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto mb-12 font-medium leading-relaxed opacity-90">
              {isOnline ? 'Scanning for nearby delivery requests in real-time...' : 'Go online now to start receiving delivery requests nearby.'}
            </p>
          </motion.div>

          {!isOnline && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <Button 
                size="lg" 
                className="bg-blue-600 hover:bg-blue-700 text-white hover:scale-105 font-bold text-lg px-10 py-7 shadow-xl shadow-blue-600/20 rounded-full transition-all duration-200"
                onClick={() => {
                  unlockAudio();
                  toggleOnline();
                }}
              >
                <Zap className="w-6 h-6 mr-2 fill-current" />
                GO ONLINE NOW
              </Button>
            </motion.div>
          )}
        </div>
      </AnimatedSection>

      {/* Dashboard Quick Actions - 1 Column Layout */}
      <AnimatedSection className="px-4 pt-6 pb-12">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white px-1">Dashboard</h2>
          <div className="grid gap-6 grid-cols-1">
            
            <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
              <Card 
                className="cursor-pointer bg-white/90 dark:bg-slate-900 border-blue-200 dark:border-blue-900 shadow-lg hover:shadow-xl hover:border-blue-500 dark:hover:border-blue-500 transition-all duration-300"
                onClick={() => onNavigate('driver-jobs')}
              >
                <div className="flex flex-col sm:flex-row items-center p-6 gap-6">
                    <div className="w-16 h-16 rounded-2xl dark:bg-blue-900/30 flex items-center justify-center shrink-0 text-blue-600 dark:text-blue-600">
                        <Package className="w-8 h-8" />
                    </div>
                    <div className="flex-1 text-center sm:text-left">
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Find Jobs</h3>
                        <p className="text-slate-600 dark:text-slate-300">Browse new requests on the live feed.</p>
                    </div>
                    <div className="shrink-0">
                        <Badge variant="secondary" className="text-lg py-2 px-4 bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-200 border-0 font-bold">
                            {availableCount} Available
                        </Badge>
                    </div>
                    <ChevronRight className="w-6 h-6 text-slate-300 dark:text-slate-600 hidden sm:block" />
                </div>
              </Card>
            </motion.div>

            <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
              <Card 
                className="cursor-pointer bg-white/90 dark:bg-slate-900 border-blue-200 dark:border-blue-900 shadow-lg hover:shadow-xl hover:border-blue-500 dark:hover:border-blue-500 transition-all duration-300"
                onClick={() => onNavigate('driver-active-deliveries')}
              >
                <div className="flex flex-col sm:flex-row items-center p-6 gap-6">
                    <div className="w-16 h-16 rounded-2xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center shrink-0 text-indigo-600 dark:text-indigo-400">
                        <Navigation className="w-8 h-8" />
                    </div>
                    <div className="flex-1 text-center sm:text-left">
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Current Tasks</h3>
                        <p className="text-slate-600 dark:text-slate-300">Manage active deliveries and routes.</p>
                    </div>
                    <div className="shrink-0">
                        <Badge variant="secondary" className="text-lg py-2 px-4 bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-200 border-0 font-bold">
                            {activeCount} Active
                        </Badge>
                    </div>
                    <ChevronRight className="w-6 h-6 text-slate-300 dark:text-slate-600 hidden sm:block" />
                </div>
              </Card>
            </motion.div>

            <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
              <Card 
                className="cursor-pointer bg-white/90 dark:bg-slate-900 border-blue-200 dark:border-blue-900 shadow-lg hover:shadow-xl hover:border-blue-500 dark:hover:border-blue-500 transition-all duration-300"
                onClick={() => onNavigate('driver-earnings')}
              >
                <div className="flex flex-col sm:flex-row items-center p-6 gap-6">
                    <div className="w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shrink-0 text-emerald-600 dark:text-emerald-400">
                        <DollarSign className="w-8 h-8" />
                    </div>
                    <div className="flex-1 text-center sm:text-left">
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Earnings</h3>
                        <p className="text-slate-600 dark:text-slate-300">View payouts and wallet balance.</p>
                    </div>
                    <div className="shrink-0">
                        <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 text-right">${stats.totalEarnings.toFixed(2)}</p>
                    </div>
                    <ChevronRight className="w-6 h-6 text-slate-300 dark:text-slate-600 hidden sm:block" />
                </div>
              </Card>
            </motion.div>
          </div>
        </div>
      </AnimatedSection>

      {/* Stats Grid - 4 Columns */}
      <AnimatedSection className="px-4 pt-6 pb-32">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6 px-1">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Performance Overview</h2>
            <Button 
                variant="outline" 
                size="sm" 
                onClick={() => onNavigate('driver-stats')} 
                className="text-blue-600 border-blue-200 hover:bg-blue-50 dark:text-blue-300 dark:border-blue-800 dark:hover:bg-blue-900/30"
            >
                View Full Stats <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            
            {/* 1. TODAY'S EARNINGS (Uses 'todayStats') */}
            <AnimatedCard delay={0.1}>
              <Card className="border-blue-200 dark:border-blue-600 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm shadow-md h-full">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-muted-foreground flex items-center gap-2 font-medium">
                    <DollarSign className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    Today's Earnings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-blue-900 dark:text-blue-100">
                    ${todayStats.earnings.toFixed(2)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {todayStats.deliveries} deliveries today
                  </p>
                </CardContent>
              </Card>
            </AnimatedCard>

            {/* 2. TOTAL EARNINGS (Uses 'allTimeStats') */}
            <AnimatedCard delay={0.2}>
              <Card className="border-blue-200 dark:border-blue-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm shadow-md h-full">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-muted-foreground flex items-center gap-2 font-medium">
                    <TrendingUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    Total Earnings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-indigo-900 dark:text-indigo-100">
                    ${allTimeStats.earnings.toFixed(2)}
                  </p>
                  <p className="text-xs text-indigo-600 dark:text-indigo-300 font-medium">
                    Lifetime Trips
                  </p>
                </CardContent>
              </Card>
            </AnimatedCard>

            {/* 3. RATING (Uses 'allTimeStats') */}
            <AnimatedCard delay={0.3}>
              <Card className="border-blue-200 dark:border-blue-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm shadow-md h-full">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-muted-foreground flex items-center gap-2 font-medium">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    Rating
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                    {allTimeStats.rating.toFixed(1)}
                  </p>
                  <div className="flex gap-0.5 mt-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-3 h-3 ${i < Math.round(allTimeStats.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300 dark:text-gray-600'}`} />
                    ))}
                  </div>
                </CardContent>
              </Card>
            </AnimatedCard>

            {/* 4. MARKETPLACE (Uses 'availableCount') */}
            <AnimatedCard delay={0.4}>
              <Card className="border-blue-200 dark:border-blue-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm shadow-md h-full">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-muted-foreground flex items-center gap-2 font-medium">
                    <Package className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    Marketplace
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                    {availableCount}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Jobs waiting nearby
                  </p>
                </CardContent>
              </Card>
            </AnimatedCard>
          </div>
        </div>
      </AnimatedSection>

      {/* Auth Modal */}
      <AuthModal 
        isOpen={isAuthModalOpen}
        onClose={handleCloseAuthModal}
        defaultTab={authDefaultTab}
        onAuthSuccess={handleAuthModalSuccess}
        suggestedAccountType="driver"
      />
    </div>
  );
}