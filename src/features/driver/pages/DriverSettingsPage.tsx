import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Bell,
  Car,
  ChevronRight,
  Clock,
  DollarSign,
  Loader2,
  LogOut,
  MapPin,
  Moon,
  Navigation,
  Shield,
  Smartphone,
  Sun,
  TrendingUp,
  User as UserIcon,
  Volume2,
  Zap
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { AnimatedCard } from '../../../components/common/AnimatedSection';
import { useTheme } from '../../../components/common/ThemeProvider';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Switch } from '../../../components/ui/switch';
import { auth, db } from '../../../firebaseConfig';

type DriverSettingsPageProps = {
  onBack: () => void;
  // user prop is kept for compatibility but data is fetched live
  user?: { email: string; name: string; accountType: 'user' | 'driver' } | null;
  onLogout: () => void;
};

export function DriverSettingsPage({ onBack, user, onLogout }: DriverSettingsPageProps) {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const [loading, setLoading] = useState(true);
  
  // Real-time Data State mirroring Firestore structure
  const [data, setData] = useState<any>({
    personalInfo: {},
    vehicleInfo: {},
    settings: {
      autoAccept: false,
      jobNotifications: true,
      earningsAlerts: true,
      peakHourAlerts: true,
      navigationVoice: true,
      preferredZones: ['Downtown', 'Midtown']
    }
  });

  const [showBankModal, setShowBankModal] = useState(false); // Placeholder for modal logic
  const [showPayoutModal, setShowPayoutModal] = useState(false); // Placeholder
  const [showInsuranceModal, setShowInsuranceModal] = useState(false); // Placeholder

  // 1. Listen to Real-Time Data (The "Root" Connection)
  useEffect(() => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    // Connects to the Single Source of Truth
    const unsub = onSnapshot(doc(db, 'drivers', currentUser.uid), (docSnap) => {
      if (docSnap.exists()) {
        const docData = docSnap.data();
        setData({
          personalInfo: docData.personalInfo || {},
          vehicleInfo: docData.vehicleInfo || {},
          // Merge settings to keep defaults if DB is partial
          settings: { ...data.settings, ...docData.settings }
        });
      }
      setLoading(false);
    });

    return () => unsub();
  }, []);

  // 2. Helper to Toggle Settings Live
  const toggleSetting = async (key: string) => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    const newValue = !data.settings[key];
    
    // Optimistic UI Update (Instant feel)
    setData((prev: any) => ({
      ...prev,
      settings: { ...prev.settings, [key]: newValue }
    }));

    try {
      await setDoc(doc(db, 'drivers', currentUser.uid), {
        settings: { [key]: newValue }
      }, { merge: true });
    } catch (e) {
      toast.error("Failed to save setting");
      // Revert if failed
      setData((prev: any) => ({
        ...prev,
        settings: { ...prev.settings, [key]: !newValue }
      }));
    }
  };

  // Helper for Zones
  const toggleZone = async (zone: string) => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    const currentZones = data.settings.preferredZones || [];
    const newZones = currentZones.includes(zone)
      ? currentZones.filter((z: string) => z !== zone)
      : [...currentZones, zone];

    setData((prev: any) => ({
      ...prev,
      settings: { ...prev.settings, preferredZones: newZones }
    }));

    try {
      await setDoc(doc(db, 'drivers', currentUser.uid), {
        settings: { preferredZones: newZones }
      }, { merge: true });
    } catch (e) {
        toast.error("Failed to save zone preference");
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <motion.div 
        className="bg-gradient-to-r bg-blue-600 text-white p-6 sticky top-0 z-40 shadow-md"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="max-w-4xl mx-auto">
          <Button variant="ghost" onClick={onBack} className="text-white hover:bg-white/20 mb-4 pl-0">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
          </Button>
          <h1 className="text-3xl font-bold mb-1">Driver Settings</h1>
          <p className="text-blue-100 opacity-90">Manage your preferences and account</p>
        </div>
      </motion.div>

      <div className="max-w-4xl mx-auto p-4 space-y-6 mt-4">
        
        {/* Account Info (Links to Profile Page) */}
        <AnimatedCard delay={0.1}>
          {/* ✅ FIX: Path changed from /driver/profile to /driver-profile to match App.tsx */}
          <Card className="hover:border-blue-500 transition-colors cursor-pointer" onClick={() => navigate('/driver-profile')}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="space-y-1">
                <CardTitle>Account Information</CardTitle>
                <CardDescription>Personal details and contact info</CardDescription>
              </div>
              <ChevronRight className="text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xl">
                  {data.personalInfo.firstName?.[0] || <UserIcon className="w-6 h-6" />}
                </div>
                <div>
                  <p className="font-bold text-lg">{data.personalInfo.firstName || 'Driver'} {data.personalInfo.lastName}</p>
                  <p className="text-sm text-muted-foreground">{data.personalInfo.email || auth.currentUser?.email}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </AnimatedCard>

        {/* Vehicle Info (Links to Vehicle Page) */}
        <AnimatedCard delay={0.2}>
          {/* ✅ FIX: Path changed from /driver/vehicle to /driver-vehicle to match App.tsx */}
          <Card className="hover:border-blue-500 transition-colors cursor-pointer" onClick={() => navigate('/driver-vehicle')}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2"><Car className="w-5 h-5 text-blue-600" /> Vehicle Information</CardTitle>
                <CardDescription>Manage your vehicle and documents</CardDescription>
              </div>
              <ChevronRight className="text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {data.vehicleInfo.vehicleModel ? (
                <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
                  <div>
                    <p className="font-bold">{data.vehicleInfo.vehicleYear} {data.vehicleInfo.vehicleMake} {data.vehicleInfo.vehicleModel}</p>
                    <p className="text-sm text-muted-foreground uppercase tracking-wider font-mono">{data.vehicleInfo.licensePlate}</p>
                  </div>
                  <Badge>Active</Badge>
                </div>
              ) : (
                <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm border border-red-100">
                  ⚠️ No vehicle registered. Click to add.
                </div>
              )}
            </CardContent>
          </Card>
        </AnimatedCard>

        {/* Payouts (Links to Earnings Page) */}
        <AnimatedCard delay={0.3}>
          {/* ✅ FIX: Path changed from /driver/earnings to /driver-earnings to match App.tsx */}
          <Card className="hover:border-green-500 transition-colors cursor-pointer" onClick={() => navigate('/driver-earnings')}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2"><DollarSign className="w-5 h-5 text-green-600" /> Payout Settings</CardTitle>
                <CardDescription>Manage bank accounts and cash out</CardDescription>
              </div>
              <ChevronRight className="text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center p-3 bg-muted rounded-lg border border-border">
                <div className="flex items-center gap-3">
                    <div className="bg-green-100 p-2 rounded-full"><DollarSign className="w-4 h-4 text-green-600" /></div>
                    <div>
                        <p className="font-medium">Direct Deposit</p>
                        <p className="text-xs text-muted-foreground">Manage payment methods</p>
                    </div>
                </div>
                <Button variant="outline" size="sm">Manage</Button>
              </div>
            </CardContent>
          </Card>
        </AnimatedCard>

        {/* Order History (Links to Stats Page) */}
        <AnimatedCard delay={0.4}>
          {/* ✅ FIX: Path changed from /driver/stats to /driver-stats to match App.tsx */}
          <Card className="hover:border-indigo-500 transition-colors cursor-pointer" onClick={() => navigate('/driver-stats')}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2"><TrendingUp className="w-5 h-5 text-indigo-600" /> Performance & History</CardTitle>
                <CardDescription>View past orders and stats</CardDescription>
              </div>
              <ChevronRight className="text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground">Check your acceptance rate, total deliveries, and order history.</p>
            </CardContent>
          </Card>
        </AnimatedCard>

        {/* Toggles Section */}
        <div className="grid gap-6 md:grid-cols-2">
            
            {/* Auto Accept */}
            <AnimatedCard delay={0.3}>
              <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-yellow-500" />
                    Auto-Accept Deliveries
                    </CardTitle>
                    <CardDescription>Automatically accept jobs matching your criteria</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                    <div>
                        <p className="font-medium">Enable Auto-Accept</p>
                        <p className="text-sm text-muted-foreground">Auto-accept jobs in your preferred zones</p>
                    </div>
                    <Switch
                        checked={data.settings.autoAccept}
                        onCheckedChange={() => toggleSetting('autoAccept')}
                    />
                    </div>
                    {data.settings.autoAccept && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="pl-4 border-l-2 border-blue-600 space-y-2"
                    >
                        <p className="text-sm text-muted-foreground">Minimum payout: $8.00</p>
                        <p className="text-sm text-muted-foreground">Maximum distance: 15 miles</p>
                        <p className="text-sm text-muted-foreground">Preferred zones: {data.settings.preferredZones?.join(', ') || 'None selected'}</p>
                    </motion.div>
                    )}
                </CardContent>
              </Card>
            </AnimatedCard>

             {/* Appearance */}
            <AnimatedCard delay={0.2}>
              <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                    {theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                    Appearance
                    </CardTitle>
                    <CardDescription>Choose your preferred theme</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between">
                    <div>
                        <p className="font-medium">Dark Mode</p>
                        <p className="text-sm text-muted-foreground">Easier on the eyes during night driving</p>
                    </div>
                    <Switch
                        checked={theme === 'dark'}
                        onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                    />
                    </div>
                </CardContent>
              </Card>
            </AnimatedCard>
        </div>

        {/* Preferred Zones */}
        <AnimatedCard delay={0.4}>
          <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-blue-600" />
                Preferred Delivery Zones
                </CardTitle>
                <CardDescription>Areas where you prefer to work</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex flex-wrap gap-2">
                {['Downtown', 'Midtown', 'Uptown', 'Suburbs', 'Airport Area'].map((zone) => (
                    <Badge
                    key={zone}
                    variant={data.settings.preferredZones?.includes(zone) ? 'default' : 'outline'}
                    className={`cursor-pointer ${data.settings.preferredZones?.includes(zone) ? 'bg-blue-600' : ''}`}
                    onClick={() => toggleZone(zone)}
                    >
                    {zone}
                    </Badge>
                ))}
                </div>
            </CardContent>
          </Card>
        </AnimatedCard>

        {/* Notifications */}
        <AnimatedCard delay={0.5}>
          <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Notification Preferences
                </CardTitle>
                <CardDescription>Manage your driver alerts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Smartphone className="w-5 h-5 text-blue-600" />
                    <div>
                    <p className="font-medium">New Job Alerts</p>
                    <p className="text-sm text-muted-foreground">Get notified of new delivery opportunities</p>
                    </div>
                </div>
                <Switch
                    checked={data.settings.jobNotifications}
                    onCheckedChange={() => toggleSetting('jobNotifications')}
                />
                </div>

                <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <DollarSign className="w-5 h-5 text-green-600" />
                    <div>
                    <p className="font-medium">Earnings Milestones</p>
                    <p className="text-sm text-muted-foreground">Daily and weekly earning alerts</p>
                    </div>
                </div>
                <Switch
                    checked={data.settings.earningsAlerts}
                    onCheckedChange={() => toggleSetting('earningsAlerts')}
                />
                </div>

                <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-orange-600" />
                    <div>
                    <p className="font-medium">Peak Hour Alerts</p>
                    <p className="text-sm text-muted-foreground">High-demand time notifications</p>
                    </div>
                </div>
                <Switch
                    checked={data.settings.peakHourAlerts}
                    onCheckedChange={() => toggleSetting('peakHourAlerts')}
                />
                </div>
            </CardContent>
          </Card>
        </AnimatedCard>

        {/* Navigation Settings */}
        <AnimatedCard delay={0.6}>
          <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                <Navigation className="w-5 h-5 text-blue-600" />
                Navigation & Audio
                </CardTitle>
                <CardDescription>In-app navigation preferences</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Volume2 className="w-5 h-5 text-purple-600" />
                    <div>
                    <p className="font-medium">Voice Navigation</p>
                    <p className="text-sm text-muted-foreground">Turn-by-turn audio directions</p>
                    </div>
                </div>
                <Switch
                    checked={data.settings.navigationVoice}
                    onCheckedChange={() => toggleSetting('navigationVoice')}
                />
                </div>
            </CardContent>
          </Card>
        </AnimatedCard>

        {/* Safety */}
        <AnimatedCard delay={0.9}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Shield className="w-5 h-5 text-blue-600" /> Safety</CardTitle>
              <CardDescription>Insurance status: Active</CardDescription>
            </CardHeader>
            <CardContent>
               {/* ✅ FIX: Path changed from /driver/vehicle to /driver-vehicle */}
               <Button variant="outline" className="w-full" onClick={() => navigate('/driver-vehicle')}>View Insurance Documents</Button>
            </CardContent>
          </Card>
        </AnimatedCard>

        {/* Logout */}
        <Button variant="destructive" className="w-full h-12 text-lg" onClick={onLogout}>
            <LogOut className="w-5 h-5 mr-2" /> Logout
        </Button>
      </div>
    </div>
  );
}