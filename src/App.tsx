import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { Route, BrowserRouter as Router, Routes, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Toaster } from './components/ui/sonner';
import { auth, db } from './firebaseConfig';
import { ArrowLeft, Split } from 'lucide-react'; // Added Icon
import { Button } from './components/ui/button'; // Added Button

// --- UI Components ---
import Cursor from './components/common/Cursor';
import { ThemeProvider } from './components/common/ThemeProvider';
import { Footer } from './components/layout/Footer';
import { SettingsModal } from './features/shared/components/SettingsModal';
import { StatusNotification } from './features/shared/components/StatusNotification';
import { useAutomaticScheduler } from './features/shared/hooks/useAutomaticsScheduler';
import { WalletProvider } from './features/user/hooks/useWallet';
import { MapThemeProvider } from './hooks/useMapTheme';

// --- Core User Pages ---
import { DriverSignup } from './features/driver/components/DriverSignup';
import { DeliveryConfirmation } from './features/user/components/DeliveryConfirmation';
import { DriverMatching } from './features/user/components/DriverMatching';
import { OffersDeals } from './features/user/components/OffersDeals';
import { PackageRequestForm } from './features/user/components/PackageRequestForm';
import { TrackingPage } from './features/user/components/TrackingMap';
import { LandingPage } from './pages/LandingPage';

// --- Driver Pages ---
import { DriverLandingPage } from './features/driver/components/DriverLandingPage';
import { DriverRequestProvider } from './features/driver/components/DriverRequestContext';
import { DriverActiveDeliveries } from './features/driver/pages/DriverActiveDeliveries';
import { DriverEarningsPage } from './features/driver/pages/DriverEarningsPage';
import { DriverJobsPage } from './features/driver/pages/DriverJobsPage';
import { DriverMessagingPage } from './features/driver/pages/DriverMessagingPage';
import { DriverNotificationsPage } from './features/driver/pages/DriverNotificationsPage';
import { DriverProfilePage } from './features/driver/pages/DriverProfilePage';
import { DriverSchedulePage } from './features/driver/pages/DriverSchedulePage';
import { DriverSettingsPage } from './features/driver/pages/DriverSettingsPage';
import { DriverStatsPage } from './features/driver/pages/DriverStatsPage';
import { DriverVehiclePage } from './features/driver/pages/DriverVehiclePage';

// --- Static Info Pages ---
import { AboutPage } from './pages/public/AboutPage';
import { CareersPage } from './pages/public/CareersPage';
import { ContactPage } from './pages/public/ContactPage';
import { HelpPage } from './pages/public/HelpPage';
import { InsurancePage } from './pages/public/InsurancePage';
import { PressPage } from './pages/public/PressPage';
import { PrivacyPage } from './pages/public/PrivacyPage';
import { SafetyPage } from './pages/public/SafetyPage';
import { TermsPage } from './pages/public/TermsPage';

// --- New Pages ---------- TOTAL NEW ----------

import { FamilyAccountsHub } from './features/user/components/FamilyAccountsHub';
import { QuestsDashboard } from './features/driver/components/QuestsDashboard';
import { BusinessNetworkPage } from './features/driver/pages/BusinessNetworkPage';
import { DriverQuestsPage } from './features/driver/pages/DriverQuestsPage';
import { DriverServicesPage } from './features/driver/pages/DriverServicesPage';
import { DriverSmartFeaturesPage } from './features/driver/pages/DriverSmartFeaturesPage';
import { DriverTiersPage } from './features/driver/pages/DriverTiersPage';

import { AIInsights } from './features/shared/components/AIInsights';

import { MultiStopHub } from './features/user/components/MultiStopHub';
import { DriverForumsPage } from './features/driver/pages/DriverForumsPage';
import { CommunitiesPage } from './features/shared/pages/CommunitiesPage';
import { CommunityDetailPage } from './features/shared/pages/CommunityDetailPage';
import { SocialSharingPage } from './features/user/pages/SocialSharingPage';
import { SocialHubPage } from './features/user/pages/SocialHubPage';
import { SmartFeaturesPage } from './features/user/pages/SmartFeaturesPage';
import { SustainabilityPage } from './features/user/pages/SustainabilityPage';
import { ReferralCompetitionPage } from './features/user/pages/ReferralCompetitionPage';
import { PriceComparisonPage } from './features/user/pages/PriceComparisonPage';
import { PersonalizationPage } from './features/user/pages/PersonalizationPage';
import { GroupRidesPage } from './features/user/pages/GroupRidesPage';
import { CollaborativeDeliveryPage } from './features/user/pages/CollaborativeDeliveryPage';
import { CharityHubPage } from './features/user/pages/CharityHubPage';
import { CarpoolMatchingPage } from './features/user/pages/CarpoolMatchingPage';
import { SubscriptionsPage } from './features/shared/pages/SubscriptionsPage';
import { SubscriptionPage } from './features/shared/pages/SubscriptionPage';
import { AnalyticsDashboard } from './features/shared/components/AnalyticsDashboard';
import { HeatMap } from './features/shared/components/HeatMap';
import { LeaderboardPage } from './features/shared/pages/LeaderboardPage';

import { RestaurantBrowser } from './features/user/components/eats/RestaurantBrowser';
import { RestaurantMenuPage } from './features/user/components/eats/RestaurantMenuPage';

import { RideRequestForm } from './features/user/components/rides/RideRequestForm';
import { RideDriverMatching } from './features/user/components/rides/RideDriverMatching';
import { RideTrackingPage } from './features/user/components/rides/RideTrackingPage';

import { 
  LiveChatPage,
  VoiceCommandsPage,
  PhotoVerificationPage,
  SplitPaymentPage,
  RoundUpDonationsPage,
  FoodRescuePage,
  MedicalDeliveryPage,
  DisasterReliefPage,
} from './features/shared/pages/MissingFeaturePages';
// ----------------------------------------------------------

// --- Protected User Pages ---
import { MessagingPage } from './features/user/pages/MessagingPage';
import { MyDeliveries } from './features/user/pages/MyDeliveries';
import { NotificationsPage } from './features/user/pages/NotificationsPage';
import { OrderHistoryPage } from './features/user/pages/OrderHistoryPage';
import { PaymentMethodsPage } from './features/user/pages/PaymentMethodsPage';
import { ProfilePage } from './features/user/pages/ProfilePage';
import { ReferralPage } from './features/user/pages/ReferralPage';
import { SavedAddressesPage } from './features/user/pages/SavedAddressesPage';
import { ScheduledDeliveriesPage } from './features/user/pages/ScheduledDeliveriesPage';
import { SettingsPage } from './features/user/pages/SettingsPage';
import { WalletPage } from './features/user/pages/WalletPage';
import { GamificationDashboard } from './features/shared/components/GamificationDashboard';
import { RideSummaryPage } from './features/user/components/rides/RideSummaryPage';

// --- Type Definitions ---
export type User = {
  email: string;
  name: string;
  uid: string;
  phone?: string;
  accountType: 'user' | 'driver'; 
} | null;

export type DeliveryRequest = {
  id?: string;
  [key: string]: any;
  userId?: string;
  status?: string;
  driverId?: string;
  driverName?: string;
  driverPhone?: string;
  driverVehicle?: string;
  driverLocation?: { lat: number; lng: number };
  eta?: string;
  pickupAddress: string;
  pickupName: string;
  pickupPhone: string;
  dropoffAddress: string;
  dropoffName: string;
  dropoffPhone: string;
  packageDescription: string;
  packageWeight: string;
  packageSize: string;
  packageValue: string;
  transportMode: 'bike' | 'small-car' | 'car' | 'suv' | 'van' | 'mini-truck' | 'truck' | 'other' | '';
  estimatedPrice: number;
  distance: number;
};

// --- Helper Wrapper for Delivery Confirmation ---
function DeliveryConfirmationWrapper() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [request, setRequest] = useState<DeliveryRequest | null>(null);

  useEffect(() => {
    if (!id) return;
    const fetch = async () => {
      try {
        const snap = await getDoc(doc(db, "packageRequests", id));
        if (snap.exists()) setRequest({ id: snap.id, ...snap.data() } as DeliveryRequest);
      } catch(e) { console.error(e); }
    };
    fetch();
  }, [id]);

  if (!request) return <div className="h-screen flex items-center justify-center">Loading...</div>;

  return <DeliveryConfirmation request={request} onStartNew={() => navigate('/')} />;
}

// --- App Component ---
function App() {
  const [user, setUser] = useState<User>(null);
  useAutomaticScheduler();
  const [showSettings, setShowSettings] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [authLoading, setAuthLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState('dashboard');

  // --- Auth Listener ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        // 1. Recover account type
        const storedType = localStorage.getItem('portal_account_type');
        const accountType = (storedType === 'driver') ? 'driver' : 'user';

        setUser({
          email: firebaseUser.email!,
          name: firebaseUser.displayName || firebaseUser.email || 'User',
          uid: firebaseUser.uid,
          accountType: accountType,
        });

        // 2. Redirect Logic
        // Only redirect if explicitly landing on root and authenticated as driver
        if (accountType === 'driver' && location.pathname === '/') {
          navigate('/driver-home');
        }
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });

    document.documentElement.classList.add('dark');
    return () => unsubscribe();
  }, []); // Run only once on mount
  
  if (authLoading) {
    return <div className="h-screen flex items-center justify-center">Loading App...</div>;
  }

  const handleLogout = () => {
    signOut(auth);
    localStorage.removeItem('portal_account_type'); 
    toast.success('Logged out successfully.');
    navigate('/');
  };

  const handleAuthSuccess = (loggedInUser: any) => {
    if (!loggedInUser) return;
    const type = (loggedInUser.accountType === 'driver') ? 'driver' : 'user';
    localStorage.setItem('portal_account_type', type);

    setUser({
      email: loggedInUser.email,
      name: loggedInUser.name,
      uid: loggedInUser.uid,
      accountType: type
    });

    toast.success(`Welcome, ${loggedInUser.name}!`);

    if (type === 'driver') {
      navigate('/driver-home'); // Direct to home, signup flow handled there if needed
    } else {
      navigate('/'); 
    }
  };

  const handleSwitchToUser = () => {
    if (user) {
      const updatedUser = { ...user, accountType: 'user' as const };
      setUser(updatedUser);
      localStorage.setItem('portal_account_type', 'user');
      navigate('/');
      toast.success("Switched to User Mode");
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  // --- Footer Visibility Logic ---
  const footerPaths = [
    '/',
    '/driver-home',
    '/driver-signup',
    '/about',
    '/careers',
    '/press',
    '/help',
    '/safety',
    '/contact',
    '/terms',
    '/privacy',
    '/insurance'
  ];

  const shouldShowFooter = footerPaths.includes(location.pathname);

  return (
    <ThemeProvider>
      <StatusNotification />
      <WalletProvider>
        <MapThemeProvider>
          <DriverRequestProvider>
            <div className="min-h-screen bg-background text-foreground transition-colors font-sans antialiased">
              <Cursor />
              <Toaster position="top-right" duration={2000} closeButton={true} />
              <SettingsModal open={showSettings} onOpenChange={setShowSettings} />

              <main className="flex-grow">
                <Routes>
            {/* === PUBLIC & USER ROUTES === */}
            <Route path="/" element={<LandingPage user={user} onAuthSuccess={handleAuthSuccess} onLogout={handleLogout} />} />
            <Route path="/request" element={<PackageRequestForm />} />
            <Route path="/driver-signup" element={<DriverSignup />} />
            <Route path="/offers" element={<OffersDeals />} />

            {/* === DRIVER ROUTES === */}
            <Route 
              path="/driver-home" 
              element={
                <DriverLandingPage 
                  user={user} 
                  onNavigate={(page) => navigate(`/${page}`)} 
                  onAuthSuccess={handleAuthSuccess} 
                  onLogout={handleLogout} 
                  onSwitchToUser={handleSwitchToUser} 
                  showAuthModal={false} 
                  onCloseAuthModal={() => {}} 
                />
              } 
            />
            <Route path="/driver-jobs" element={<DriverJobsPage onBack={() => navigate('/driver-home')} onNavigate={(page) => navigate(`/${page}`)} />} />
            <Route path="/driver-active-deliveries" element={<DriverActiveDeliveries onBack={() => navigate('/driver-home')} />} />
            <Route path="/driver-earnings" element={<DriverEarningsPage onBack={() => navigate('/driver-home')} />} />
            <Route path="/driver-schedule" element={<DriverSchedulePage onBack={() => navigate('/driver-home')} />} />
            <Route path="/driver-stats" element={<DriverStatsPage onBack={() => navigate('/driver-home')} />} />
            <Route path="/driver-vehicle" element={<DriverVehiclePage onBack={() => navigate('/driver-home')} />} />
            <Route path="/driver-profile" element={<DriverProfilePage onBack={() => navigate('/driver-home')} />} />
            <Route path="/driver-messages" element={<DriverMessagingPage onBack={() => navigate('/driver-home')} />} />
            <Route path="/driver-notifications" element={<DriverNotificationsPage onBack={() => navigate('/driver-home')} />} />
            {/* Note: Removed 'user' prop as DriverSettingsPage fetches its own data */}
            <Route path="/driver-settings" element={<DriverSettingsPage onBack={() => navigate('/driver-home')} onLogout={handleLogout} />} />

            {/* === DYNAMIC DELIVERY FLOW (User) === */}
            <Route path="/find-driver/:id" element={<DriverMatching />} />
            <Route path="/tracking/:id" element={<TrackingPage />} />
            <Route path="/delivery-confirmation/:id" element={<DeliveryConfirmationWrapper />} />

            {/* === STATIC & PROTECTED PAGES === */}
                {/* This layout handles the Back button logic correctly */}
                <Route path="/about" element={<AboutPage />} />
                <Route path="/careers" element={<CareersPage />} />
                <Route path="/press" element={<PressPage />} />
                <Route path="/help" element={<HelpPage />} />
                <Route path="/safety" element={<SafetyPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                <Route path="/insurance" element={<InsurancePage />} />

            <Route path="/settings" element={<SettingsPage user={user} onLogout={handleLogout} onBack={handleBack} onNavigate={(path: string) => navigate(path)} />} />
            <Route path="/my-deliveries" element={<MyDeliveries userId={user?.uid || ''} />} />
            <Route path="/saved-addresses" element={<SavedAddressesPage userId={user?.uid || ''} onBack={handleBack} />} />
            <Route path="/payment-methods" element={<PaymentMethodsPage userId={user?.uid || ''} onBack={handleBack} />} />
            <Route path="/profile" element={<ProfilePage onBack={handleBack} />} />
            <Route path="/order-history" element={<OrderHistoryPage onBack={handleBack} userId={user?.uid || ''} />} />
            <Route path="/scheduled-deliveries" element={<ScheduledDeliveriesPage onBack={handleBack} />} />
            <Route path="/wallet" element={<WalletPage/>} />
            <Route path="/messages" element={<MessagingPage onBack={handleBack} />} />
            <Route path="/notifications" element={<NotificationsPage onBack={handleBack} />} />
            <Route path="/referrals" element={<ReferralPage onBack={handleBack} />} />
            
            {/* Down here goes all new routes now -- in the whole project */}
            <Route path="/subscriptions" element={<SubscriptionsPage onBack={() => navigate('/')} />} />
            <Route path="/subscription" element={<SubscriptionPage onBack={() => navigate('/')} />} />
            <Route path="/communities" element={<CommunitiesPage onBack={() => navigate('/')} onNavigate={(path) => navigate(path)} />} />
            <Route path="/community-detail" element={<CommunityDetailPage onBack={() => navigate('/')}  onNavigate={(path) => navigate(path)}/>} />
            <Route path="/driver-forums" element={<DriverForumsPage onBack={handleBack} onNavigate={(path) => navigate(path)}/>} /> 
            <Route path="/carpool-matching" element={<CarpoolMatchingPage onBack={handleBack} onNavigate={(path) => navigate(path)}/>} /> 
            <Route path="/business-network" element={<BusinessNetworkPage onBack={handleBack} onNavigate={(path) => navigate(path)}/>} /> 
            <Route path="/social-sharing" element={<SocialSharingPage onBack={handleBack} onNavigate={(path) => navigate(path)}/>} /> 
            <Route path="/live-chat" element={<LiveChatPage onBack={handleBack}/>} /> 
            <Route path="/group-rides" element={<GroupRidesPage onBack={handleBack} onNavigate={(path) => navigate(path)}/>} /> 
            <Route path="/collaborative-delivery" element={<CollaborativeDeliveryPage onBack={handleBack} onNavigate={(path) => navigate(path)}/>} /> 
            <Route path="/charity-hub" element={<CharityHubPage onBack={handleBack} onNavigate={(path) => navigate(path)}/>} /> 
            <Route path="/ai-insights" element={<AIInsights onBack={handleBack} userType="driver" />} /> 
            <Route path="/analytics-dashboard" element={<AnalyticsDashboard onBack={handleBack} userType="driver"/>} /> 
            <Route path="/heat-map" element={<HeatMap onBack={handleBack}/>} /> 
            <Route path="/gamification" element={<GamificationDashboard onBack={handleBack} userType="driver"/>} />
            <Route path="/referral-competition" element={<ReferralCompetitionPage onBack={handleBack} onNavigate={(path) => navigate(path)}/>} />
            <Route path="/smart-features" element={<SmartFeaturesPage onBack={handleBack}/>} />

            <Route path="/food-rescue" element={<FoodRescuePage onBack={handleBack}/>} /> 
            <Route path="/live-chat" element={<LiveChatPage onBack={handleBack}/>} /> 
            <Route path="/medical-delivery" element={<MedicalDeliveryPage onBack={handleBack}/>} /> 
            <Route path="/disaster-relief" element={<DisasterReliefPage onBack={handleBack}/>} /> 
            <Route path="/voice-commands" element={<VoiceCommandsPage onBack={handleBack}/>} /> 
            <Route path="/split-payment" element={<SplitPaymentPage onBack={handleBack}/>} /> 
            <Route path="/round-up-donations" element={<RoundUpDonationsPage onBack={handleBack}/>} /> 

             <Route path="/eats-restaurant/:id" element={<RestaurantMenuPage/>} />
             {/* Restaurant Browser - No props needed */}
            <Route path="/eats-browse" element={<RestaurantBrowser />} />
            <Route path="/food-order" element={<RestaurantBrowser />} /> 

            <Route path="/photo-verification" element={<PhotoVerificationPage onBack={handleBack}/>} /> 

            <Route path="/ride-request" element={<RideRequestForm onBack={() => navigate('/')} />} />
            <Route path="/find-ride-driver/:id" element={<RideDriverMatching/>} />
            <Route path="/ride-tracking/:id" element={<RideTrackingPage/>} />
            <Route path="/ride-summary/:id" element={<RideSummaryPage/>} />

          </Routes>
        </main>
          {/* Conditional Footer Rendering */}
          {shouldShowFooter && <Footer />}
      </div>
      </DriverRequestProvider>
      </MapThemeProvider>
      </WalletProvider>
    </ThemeProvider>
  );
}

// Wrap the whole app in Router
export default function WrappedApp() {
  return (
    <Router>
      <App />
    </Router>
  );
}