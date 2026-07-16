import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { AnimatePresence, motion, useAnimation } from 'framer-motion';
import {
  ArrowLeftRight,
  ArrowRight,
  Bell,
  Calendar,
  Car,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  DollarSign,
  Heart,
  History,
  Loader2,
  LogOut,
  MapPin,
  MessageCircle,
  MessageSquare,
  Navigation,
  Package,
  Settings,
  Shield,
  Star,
  Tag,
  Truck,
  User as UserIcon,
  Users,
  UtensilsCrossed,
  Wallet,
  Zap,
} from 'lucide-react';
import { useEffect, useState, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { User } from '../App';
import {
  AnimatedCard,
  AnimatedSection,
  StaggeredContainer,
  StaggeredItem,
} from '../components/common/AnimatedSection';
import { useTheme } from '../components/common/ThemeProvider';
import { ImageWithFallback } from '../components/Image/ImageWithFallback';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import { AuthModal } from '../features/auth/components/AuthModal';
import { useAuth } from '../hooks/useAuth';

import { ServiceSwitcher, MobileServiceSwitcher } from '../components/common/ServiceSwitcher';
import { useServices } from '../features/shared/hooks/useServices';
import { ServiceType } from '../types/services';
// Firestore Imports
import { collection, limit, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import { db } from '../firebaseConfig';

const SERVICE_ORDER: ServiceType[] = ['packages', 'rides', 'eats'];
const SWIPE_THRESHOLD = 80;
// --- 1. THEME & CONTENT CONFIGURATION ---
const SERVICE_UI_CONFIG = {
  packages: {
    index: 0, // Added index for direction calculation
    label: 'Packages',
    icon: Package,
    heroImage: "/images/packages.jpg",
    theme: {
      gradient: "from-blue-600 to-indigo-800",
      text: "text-blue-600",
      bgLight: "bg-blue-50 dark:bg-blue-950/30",
      border: "border-blue-200 dark:border-blue-800",
      button: "bg-blue-600 hover:bg-blue-700",
      iconBg: "bg-blue-100 dark:bg-blue-900/50",
      divider: "bg-blue-600"
    },
    hero: {
      title: "Send Anything. Anywhere.",
      subtitle: "Whether it's urgent documents, fragile gifts, or bulky furniture, our verified drivers ensure secure, real-time tracked delivery from your doorstep to theirs—instantly.",
      cta: "Send Package"
    },
    howItWorks: [
      { icon: MapPin, title: 'Set Locations', desc: 'Enter pickup & dropoff points.' },
      { icon: Truck, title: 'Choose Vehicle', desc: 'Bike, Car, Van, or Truck.' },
      { icon: Zap, title: 'Instant Match', desc: 'Nearest driver assigned in seconds.' },
      { icon: Package, title: 'Track Live', desc: 'Real-time updates to your door.' },
    ],
    features: [
      { icon: Clock, title: 'Lightning Fast', desc: 'Same-day delivery city-wide.' },
      { icon: Shield, title: 'Secure Handling', desc: 'Verified drivers & insurance.' },
      { icon: DollarSign, title: 'Fair Pricing', desc: 'Pay only for distance & weight.' },
    ]
  },
  rides: {
    index: 1,
    label: 'Rides',
    icon: Car,
    heroImage: "/images/rides.jpeg",
    theme: {
      gradient: "from-emerald-500 to-teal-700",
      text: "text-emerald-600",
      bgLight: "bg-emerald-50 dark:bg-emerald-950/30",
      border: "border-emerald-200 dark:border-emerald-800",
      button: "bg-emerald-600 hover:bg-emerald-700",
      iconBg: "bg-emerald-100 dark:bg-emerald-900/50",
      divider: "bg-emerald-600"
    },
    hero: {
      title: "Your Ride, Your Way.",
      subtitle: "Experience safe, reliable transportation tailored to your specific needs. From cost-effective Economy rides for daily commutes to spacious Luxury XL vehicles for group outings, get where you need to go in comfort.",
      cta: "Request Ride"
    },
    howItWorks: [
      { icon: MapPin, title: 'Enter Destination', desc: 'Where are you headed today?' },
      { icon: Car, title: 'Select Ride', desc: 'Economy, Comfort, or Premium.' },
      { icon: UserIcon, title: 'Meet Driver', desc: 'Top-rated drivers nearby.' },
      { icon: Star, title: 'Arrive Safely', desc: 'Share trip status with loved ones.' },
    ],
    features: [
      { icon: Zap, title: 'Quick Pickup', desc: 'Average wait under 5 mins.' },
      { icon: Shield, title: 'Safety First', desc: '24/7 support & GPS tracking.' },
      { icon: Star, title: 'Top Rated', desc: 'Clean cars & professional drivers.' },
    ]
  },
  eats: {
    index: 2,
    label: 'Eats',
    icon: UtensilsCrossed,
    heroImage: "/images/eats.jpg",
    theme: {
      gradient: "from-orange-500 to-amber-600",
      text: "text-orange-600",
      bgLight: "bg-orange-50 dark:bg-orange-950/30",
      border: "border-orange-200 dark:border-orange-800",
      button: "bg-orange-600 hover:bg-orange-700",
      iconBg: "bg-orange-100 dark:bg-orange-900/50",
      divider: "bg-orange-600"
    },
    hero: {
      title: "Craving Something?",
      subtitle: "Satisfy any craving with access to thousands of top-rated local restaurants. Enjoy customized orders, transparent live tracking, and lightning-fast delivery that brings your favorite meals to your door, hot and ready to eat.",
      cta: "Order Food"
    },
    howItWorks: [
      { icon: UtensilsCrossed, title: 'Browse Menu', desc: 'Thousands of restaurants.' },
      { icon: Tag, title: 'Customize', desc: 'Add toppings & special instructions.' },
      { icon: Clock, title: 'Prepare', desc: 'Kitchen starts cooking instantly.' },
      { icon: MapPin, title: 'Deliver', desc: 'Track your food to your door.' },
    ],
    features: [
      { icon: UtensilsCrossed, title: 'Hot & Fresh', desc: 'Insulated delivery bags.' },
      { icon: Clock, title: 'Live Updates', desc: 'See every step of the process.' },
      { icon: Tag, title: 'No Minimums', desc: 'Order as little as you like.' },
    ]
  }
};

// // --- MINI MAP COMPONENT (MapLibre) ---
// function MiniMap({ center }: { center: { lat: number; lng: number } }) {
//   const mapContainer = useRef<HTMLDivElement>(null);
//   const map = useRef<maplibregl.Map | null>(null);
//   const marker = useRef<maplibregl.Marker | null>(null);

//   useEffect(() => {
//     if (map.current) return; // Initialize only once
//     if (!mapContainer.current) return;

//     // Initialize Map
//     map.current = new maplibregl.Map({
//       container: mapContainer.current,
//       style: 'https://tiles.openfreemap.org/styles/liberty', // Free, reliable tiles
//       center: [center.lng, center.lat],
//       zoom: 13,
//       interactive: false, // Keep it static for preview
//       attributionControl: false,
//     });

//     // Initialize Marker
//     marker.current = new maplibregl.Marker({ color: '#2563eb' })
//       .setLngLat([center.lng, center.lat])
//       .addTo(map.current);

//     return () => {
//       map.current?.remove();
//       map.current = null;
//     };
//   }, []);

//   // Update Marker & Center when props change
//   useEffect(() => {
//     if (!map.current || !marker.current) return;
    
//     map.current.flyTo({
//         center: [center.lng, center.lat],
//         zoom: 13,
//         speed: 1.5
//     });
    
//     marker.current.setLngLat([center.lng, center.lat]);
//   }, [center.lat, center.lng]);

//   return <div ref={mapContainer} className="w-full h-full" />;
// }

// // --- MINI TRACKING CARD ---
// function MiniTrackingCard({ order, onTrack }: { order: any, onTrack: () => void }) {
//   const [expanded, setExpanded] = useState(false);
  
//   // Use driver location if available, otherwise pickup
//   const location = order.driverLocation || order.pickupLocation || { lat: 40.7128, lng: -74.0060 };

//   return (
//     <Card className="border-blue-500/50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-2xl border-l-4 overflow-hidden w-[320px] pointer-events-auto">
//         <CardContent className="p-0">
//             {/* Header Row - Clickable */}
//             <div 
//                 className="p-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors" 
//                 onClick={(e) => {
//                     e.stopPropagation(); 
//                     setExpanded(!expanded);
//                 }}
//             >
//                 <div className="flex items-center gap-3">
//                     <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-full animate-pulse shrink-0">
//                         <Navigation className="w-5 h-5 text-blue-600 dark:text-blue-400" />
//                     </div>
//                     <div className="overflow-hidden">
//                         <h3 className="font-bold text-sm text-gray-900 dark:text-gray-100 leading-none truncate">
//                             {order.status === 'pending' ? 'Matching Driver...' : 'Delivery Active'}
//                         </h3>
//                         <p className="text-xs text-blue-600 dark:text-blue-400 font-medium mt-1">
//                             Order #{order.id.slice(0,6).toUpperCase()}
//                         </p>
//                     </div>
//                 </div>
//                 <Button 
//                     variant="ghost" 
//                     size="icon" 
//                     className="h-6 w-6 shrink-0 text-gray-500 hover:text-blue-600"
//                 >
//                     {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
//                 </Button>
//             </div>

//             {/* Expandable Map Area (MapLibre) */}
//             <AnimatePresence>
//                 {expanded && (
//                     <motion.div
//                         initial={{ height: 0, opacity: 0 }}
//                         animate={{ height: 180, opacity: 1 }}
//                         exit={{ height: 0, opacity: 0 }}
//                         className="relative w-full bg-slate-100 border-t border-gray-100 dark:border-slate-800"
//                     >
//                         <MiniMap center={location} />
//                         {/* Overlay Gradient for readability */}
//                         <div className="absolute inset-0 pointer-events-none shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)]" />
//                     </motion.div>
//                 )}
//             </AnimatePresence>

//             {/* Footer Action */}
//             <div className="p-2 bg-gray-50 dark:bg-slate-950/50 border-t border-gray-100 dark:border-slate-800">
//                 <Button 
//                     size="sm" 
//                     onClick={(e) => { 
//                         e.stopPropagation(); 
//                         onTrack(); 
//                     }}
//                     className="w-full bg-blue-600 hover:bg-blue-700 h-8 text-xs font-bold shadow-sm"
//                 >
//                     Full Tracking <ArrowRight className="w-3 h-3 ml-1" />
//                 </Button>
//             </div>
//         </CardContent>
//     </Card>
//   );
// }

// --- ANIMATION VARIANTS FOR SLIDING ---
const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 300 : -300,
    opacity: 0,
    position: 'absolute', // Important for smooth overlap
    width: '100%',
  }),
  center: {
    zIndex: 1,
    x: 0,
    opacity: 1,
    position: 'relative',
    width: '100%',
  },
  exit: (direction: number) => ({
    zIndex: 0,
    x: direction < 0 ? -300 : 300,
    opacity: 0,
    position: 'absolute',
    width: '100%',
  }),
};

interface LandingPageProps {
  onAuthSuccess: (user: User) => void;
  onLogout: () => void;
  user: User;
}

export function LandingPage({
  onAuthSuccess,
  onLogout,
  user,
}: LandingPageProps) {
  const { theme } = useTheme();
  const navigate = useNavigate();

  // Auth hook for role switching
  const { canSwitchRole } = useAuth();
  
  // Service State from your hook
  const { activeService, currentService, setActiveService } = useServices();
  const uiConfig = SERVICE_UI_CONFIG[activeService as keyof typeof SERVICE_UI_CONFIG] || SERVICE_UI_CONFIG.packages;

  const handleSwipe = (offsetX: number) => {
    const currentIndex = SERVICE_ORDER.indexOf(activeService);
    if (currentIndex === -1) return;

    // Swipe left → next service
    if (offsetX < -SWIPE_THRESHOLD && currentIndex < SERVICE_ORDER.length - 1) {
      setActiveService(SERVICE_ORDER[currentIndex + 1]);
    }

    // Swipe right → previous service
    if (offsetX > SWIPE_THRESHOLD && currentIndex > 0) {
      setActiveService(SERVICE_ORDER[currentIndex - 1]);
    }
  };


  const ActiveIcon = uiConfig.icon;

  // Track previous index to determine slide direction
  const [prevIndex, setPrevIndex] = useState(0);
  const direction = useMemo(() => {
  return uiConfig.index > prevIndex ? 1 : -1;
  }, [uiConfig.index, prevIndex]);

  // Update previous index when service changes
  useEffect(() => {
    setPrevIndex(uiConfig.index);
  }, [uiConfig.index]);

  // Internal state for modal
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authDefaultTab, setAuthDefaultTab] = useState<'login' | 'signup'>('login');

  // State to track if user clicked "Become a Driver" while logged out
  const [pendingDriverIntent, setPendingDriverIntent] = useState(false);

  // Nav animation controls
  const controls = useAnimation();
  const [lastScrollY, setLastScrollY] = useState(0);
  const [isScrollingDown, setIsScrollingDown] = useState(false);

  // ACTIVE ORDER STATE
  const [activeOrder, setActiveOrder] = useState<any>(null);
  const [loadingOrder, setLoadingOrder] = useState(false);

  // EFFECT: Check for Active Orders (The Resume Logic)
  // ROBUST ACTIVE ORDER CHECK
  useEffect(() => {
    if (!user) {
        setActiveOrder(null);
        return;
    }

    setLoadingOrder(true);

    // We use a composite query to find any non-completed, non-cancelled order
    // Since Firestore 'in' queries are limited, we fetch recent and filter client-side for absolute reliability
    const q = query(
      collection(db, 'packageRequests'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(5) // Fetch last 5 to ensure we don't miss an active one if a cancelled one is newer
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const active = snapshot.docs.find(doc => {
          const s = doc.data().status;
          return ['pending', 'accepted', 'picked_up', 'in_transit'].includes(s);
      });

      if (active) {
          console.log("Found Active Order:", active.id); // Debugging
          setActiveOrder({ id: active.id, ...active.data() });
      } else {
          setActiveOrder(null);
      }
      setLoadingOrder(false);
    });

    return () => unsubscribe();
  }, [user]);

  // Handle Intent Redirect after Auth
  useEffect(() => {
    if (user && pendingDriverIntent) {
      navigate('/driver-signup');
      setPendingDriverIntent(false); // Reset intent
    }
  }, [user, pendingDriverIntent, navigate]);

  // Handlers
  const handleStartRequest = () => {
    if (user) {
      navigate('/request');
    } else {
      setAuthDefaultTab('login');
      setPendingDriverIntent(false); // Ensure we don't accidentally select driver
      setShowAuthModal(true);
    }
  };

  // Unified Handler based on active service
  const handlePrimaryAction = () => {
    if (!user) {
      setAuthDefaultTab('login');
      setShowAuthModal(true);
      return;
    }

    // Dynamic routing based on service
    switch (activeService) {
      case 'packages': navigate('/request'); break;
      case 'rides': navigate('/ride-request'); break;
      case 'eats': navigate('/eats-browse'); break;
      default: navigate('/request');
    }
  };

  const handleBecomeDriverClick = () => {
    if (user) {
      navigate('/driver-signup');
    } else {
      setPendingDriverIntent(true); // Remember they wanted to be a driver
      setAuthDefaultTab('signup');
      setShowAuthModal(true);
    }
  };

  const handleRoleSwitch = () => {
    localStorage.setItem('portal_account_type', 'driver');
    navigate('/driver-home');
    toast.success("Switched to Driver Mode");
  };

  // RESUME HANDLER
  const handleResumeOrder = () => {
    if (!activeOrder) return;
    if (activeOrder.status === 'pending') {
        // If pending, go back to waiting room
        navigate(`/find-driver/${activeOrder.id}`);
    } else {
        // If accepted/active, go to live map
        navigate(`/tracking/${activeOrder.id}`);
    }
  };

  // Nav scroll listener
  useEffect(() => {
    if (!user) return; 
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (Math.abs(currentScrollY - lastScrollY) > 10) {
        setIsScrollingDown(currentScrollY > lastScrollY);
        setLastScrollY(currentScrollY);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY, user]);

  useEffect(() => {
    if (!user) {
      controls.start({ y: 0, transition: { duration: 0.3 } });
      return;
    }
    if (isScrollingDown && window.scrollY > 100) {
      controls.start({ y: -100, transition: { duration: 0.3 } });
    } else {
      controls.start({ y: 0, transition: { duration: 0.3 } });
    }
  }, [isScrollingDown, controls, user, window.scrollY]);

  return (
    <div className="min-h-screen">
      
      {/* Navigation */}
      <motion.nav
        initial={{ y: 0 }}
        animate={controls}
        className={`
          border-b backdrop-blur-md z-50 shadow-sm sticky top-0 w-full transition-colors duration-200
          ${theme === 'dark' ? 'bg-gray-900/80 border-gray-800' : 'bg-white/80 border-gray-200'}
        `}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-6">
            {/* Logo Section */}
            <motion.div
              className="flex items-center gap-2 cursor-pointer"
              whileHover={{ scale: 1.05 }}
              onClick={() => navigate('/')}
            >
              <Package className= {`w-8 h-8 ${uiConfig.theme.text}`} />
              <span className={`text-xl font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Portal
              </span>
            </motion.div>
            {/* SERVICE SWITCHER (Desktop) */}
              <div className="hidden md:block">
                <ServiceSwitcher />
              </div>
            </div>
  
            <div className="flex items-center gap-4">
              {user && (
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button variant="ghost" onClick={() => navigate('/offers')}>
                    <Tag className={`w-4 h-4 mr-2 ${uiConfig.theme.text}`} />
                    Offers & Deals
                  </Button>
                </motion.div>
              )}

              

              {user ? (
                // Full-featured dropdown from File 1
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="gap-2">
                      <UserIcon className="w-4 h-4" />
                      {user.name}
                      <Badge variant="secondary" className="text-xs">User</Badge>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <div className="px-2 py-2">
                      <p className="text-sm">{user.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {user.email}
                      </p>
                      <Badge variant="secondary" className="mt-1 text-xs">User Mode</Badge>
                    </div>
                    <DropdownMenuSeparator />

                    {/* Role Switcher */}
                    {canSwitchRole() && (
                      <>
                        <DropdownMenuItem onClick={handleRoleSwitch}>
                          <ArrowLeftRight className="w-4 h-4 mr-2" />
                          Switch to Driver Mode
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                      </>
                    )}

                    {/* USER MODE MENU */}
                        <DropdownMenuLabel>User Features</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => navigate('/profile')}><UserIcon className="w-4 h-4 mr-2" /> My Profile</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => navigate('/order-history')}><History className="w-4 h-4 mr-2" /> Order History</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => navigate('/scheduled-deliveries')}><Calendar className="w-4 h-4 mr-2" /> Scheduled Deliveries</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => navigate('/subscriptions')}>
                            <Zap className="w-4 h-4 mr-2" />
                            Portal Pass
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => navigate('/wallet')}><Wallet className="w-4 h-4 mr-2" /> Wallet</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => navigate('/messages')}><MessageSquare className="w-4 h-4 mr-2" /> Messages</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => navigate('/notifications')}><Bell className="w-4 h-4 mr-2" /> Notifications</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => navigate('/referrals')}><Users className="w-4 h-4 mr-2" /> Referrals</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => navigate('/settings')}><Settings className="w-4 h-4 mr-2" /> Settings</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => navigate('/help')}>Help & Support</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={onLogout}><LogOut className="w-4 h-4 mr-2" /> Logout</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
              ) : (
                // Guest buttons
                <>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button variant="ghost" onClick={handleBecomeDriverClick}>Become a Driver</Button>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button variant="ghost" 
                    className={uiConfig.theme.button}
                    onClick={() => { 
                      setAuthDefaultTab('login'); 
                      setPendingDriverIntent(false); 
                      setShowAuthModal(true); 
                    }}>
                      Sign In
                    </Button>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Button onClick={() => { 
                      setAuthDefaultTab('signup'); 
                      setPendingDriverIntent(false); 
                      setShowAuthModal(true); 
                    }}>
                      Sign Up
                    </Button>
                  </motion.div>
                </>
              )}
            </div>
          </div>
          {/* SERVICE SWITCHER (Mobile) */}
          <div className="md:hidden pb-3">
             <MobileServiceSwitcher />
          </div>
        </div>
      </motion.nav>

      {/* Renders outside the root div, attached to body, preventing z-index issues
      {user && (loadingOrder || activeOrder) &&
        createPortal(
          <div className="fixed top-24 right-6 z-[99999] pointer-events-none">
            <motion.div
              initial={{ opacity: 0, x: 40, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              className="pointer-events-auto" // Re-enable clicks
            >
              <MiniTrackingCard
                order={activeOrder}
                onTrack={handleResumeOrder}
              />
            </motion.div>
          </div>,
          document.body // ✅ Mounting directly to body
        )
      }
       */}

    <div className="relative">
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={activeService} // Key prop triggers the animation on change
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          onPanEnd={(_, info) => {
            const swipePower = Math.abs(info.offset.x) * info.velocity.x;

            if (swipePower < -200) {
              handleSwipe(-100);
            } else if (swipePower > 200) {
              handleSwipe(100);
            }
          }}
          transition={{
            x: { type: "tween", ease: 'easeOut', duration: 0.25 },
            opacity: { duration: 0.15 }
          }}
          className="w-full cursor-grab active:cursor-grabbing"
        >

      {/* --- FLOATING TRACKING BUTTON --- */}
      <AnimatePresence>
        {user && activeOrder && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="fixed bottom-6 right-6 z-50"
          >
            <Button
              onClick={handleResumeOrder}
              className="rounded-xl shadow-xl bg-gray-900 hover:bg-blue-700 text-white px-4 py-4 h-auto gap-4 border border-blue-400/30"
            >
              <div className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
              </div>
              
              <div className="flex flex-col items-start text-left">
                <span className="font-bold text-xs uppercase text-blue-100 leading-none mb-1">Active Order</span>
                <span className="font-semibold text-sm leading-none">
                  {activeOrder.status === 'pending' ? 'Matching Driver...' : 'Track Delivery'}
                </span>
              </div>
              
              <ArrowRight className="w-5 h-5 ml-1" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Auth Modal (controlled by internal state) -- Passes pendingDriverIntent as defaultRole*/}
      {/* Note: Ensure AuthModal accepts defaultRole prop. If TS error persists, update AuthModal interface */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => {
          setShowAuthModal(false);
          setPendingDriverIntent(false); 
        }}
        defaultTab={authDefaultTab}
        // @ts-ignore - Keeps the prop to select driver even if TS interface isn't updated yet
        defaultRole={pendingDriverIntent ? 'driver' : 'user'}
        onAuthSuccess={(u) => {
          setShowAuthModal(false);
          onAuthSuccess(u);
          // IMMEDIATE REDIRECT if the intent was pending
          if (pendingDriverIntent || u.accountType === 'driver') {
             navigate('/driver-signup');
          }
        }}
      />

      {/* Hero Section */}
      <div className={`relative transition-all duration-700 ease-in-out bg-gradient-to-br ${uiConfig.theme.gradient} text-white overflow-hidden`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <AnimatedSection direction="left">
              <h1 className="text-5xl md:text-7xl font-extrabold mb-6 tracking-tight leading-tight">
                {uiConfig.hero.title}
              </h1>
              <p className="text-xl mb-8 text-blue-100">
                {uiConfig.hero.subtitle}
              </p>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  size="lg"
                  className={`bg-white ${uiConfig.theme.text} hover:bg-blue-50`}
                  onClick={handlePrimaryAction} // Use new handler
                >
                  {uiConfig.hero.cta}
                </Button>
              </motion.div>
            </AnimatedSection>
            <AnimatedSection
              direction="right"
              className="relative h-96 rounded-lg overflow-hidden shadow-2xl"
            >
              <ImageWithFallback
                src={uiConfig.heroImage}
                alt={uiConfig.label}
                className="w-full h-full object-cover"
              />
            </AnimatedSection>
          </div>
        </div>
      </div>

      {/* --- HERO SECTION ---
      {/* Background Gradient updates based on Service */}
      {/* <div className={`relative transition-all duration-700 ease-in-out bg-graident-to-br ${uiConfig.theme.gradient} text-white overflow-hidden`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            
            <AnimatedSection direction="left">
                AnimatePresence allows text to slide out/in when switching services
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeService}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ duration: 0.3 }}
                    >
                        <Badge className="bg-white/20 text-white border-0 mb-6 backdrop-blur-sm px-4 py-1.5 text-sm">
                            {uiConfig.label}
                        </Badge>
                        <h1 className="text-5xl md:text-7xl font-extrabold mb-6 tracking-tight leading-tight">
                            {uiConfig.hero.title}
                        </h1>
                        <p className="text-xl mb-10 text-white/90 leading-relaxed max-w-lg">
                            {uiConfig.hero.subtitle}
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4">
                            <Button
                                size="lg"
                                className="bg-white text-gray-900 hover:bg-white/90 h-16 px-10 text-lg font-bold shadow-2xl group transition-all"
                                onClick={handlePrimaryAction}
                            >
                                {uiConfig.hero.cta}
                                <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </Button>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </AnimatedSection>

            Dynamic Hero Image
            <AnimatedSection direction="right" className="hidden md:block relative h-[500px]">
                <AnimatePresence mode="wait">
                    <motion.div 
                        key={activeService}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.1 }}
                        transition={{ duration: 0.5 }}
                        className="w-full h-full rounded-[40px] overflow-hidden shadow-2xl border-8 border-white/10"
                    >
                        <ImageWithFallback
                            src={uiConfig.heroImage}
                            alt={uiConfig.label}
                            className="w-full h-full object-cover"
                        />
                    </motion.div>
                </AnimatePresence>
            </AnimatedSection>
          </div>
        </div>
      </div>  */}


      {/* How It Works (Refactored with .map() and theme) */}
      <section className={`py-20 ${theme === 'dark' ? 'bg-black/20' : 'bg-black/5'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="mb-16 mx-auto max-w-3xl">
            <h2 className="text-4xl text-center mb-4 font-bold">How {uiConfig.label} Works</h2>
            <p className="text-xl text-center text-muted-foreground">{uiConfig.label} in 4 simple steps</p>
            <div className={`h-1.5 w-20 mx-auto rounded-full ${uiConfig.theme.divider}`} />
          </AnimatedSection>

          <StaggeredContainer className="grid md:grid-cols-4 gap-8">
            {uiConfig.howItWorks.map((step, i) => (
              <StaggeredItem key={i} className="text-center">
                <motion.div
                  className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4
                    ${uiConfig.theme.bgLight} ${uiConfig.theme.text}
                  }`}
                  whileHover={{ scale: 1.1, rotate: 10 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                >
                  <step.icon className={`w-8 h-8 ${uiConfig.theme.text}`} />
                </motion.div>
                <h3 className="text-xl mb-2">
                  {i + 1}. {step.title}
                </h3>
                <p className="text-muted-foreground">{step.desc}</p>
              </StaggeredItem>
            ))}
          </StaggeredContainer>
        </div>
      </section>

      {/* Features (Refactored with .map() and theme) */}
      <section
        className={`py-20 ${
          theme === 'dark' ? 'bg-background' : 'bg-white'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-4xl mb-4">Why Choose Portal?</h2>
          </AnimatedSection>

          <StaggeredContainer className="grid md:grid-cols-3 gap-8">
            {uiConfig.features.map((feature, i) => (
              <StaggeredItem key={i}>
                <AnimatedCard className={`bg-card p-8 rounded-lg shadow-sm border h-full hover:shadow-xl transition-all group ${uiConfig.theme.border}`}>
                  <feature.icon className={`w-12 h-12 ${uiConfig.theme.text} mb-4`} />
                  <h3 className="text-2xl mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.desc}</p>
                </AnimatedCard>
              </StaggeredItem>
            ))}
          </StaggeredContainer>
        </div>
      </section>

      {/* TIER 5: Community & Social Features */}
      <section className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Connect with Your Community
            </h2>
            <p className="text-lg text-muted-foreground">
              Share rides, collaborate on deliveries, and give back
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              <div 
                className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-all cursor-pointer h-full"
                onClick={() => navigate('communities')}
              >
                <div className="w-12 h-12 rounded-lg bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Communities</h3>
                <p className="text-muted-foreground text-sm">
                  Join neighborhood groups, driver forums, and business networks
                </p>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <div 
                className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-all cursor-pointer h-full"
                onClick={() => navigate('social-sharing')}
              >
                <div className="w-12 h-12 rounded-lg bg-linear-to-br from-blue-500 to-cyan-500 flex items-center justify-center mb-4">
                  <MessageCircle className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Social Sharing</h3>
                <p className="text-muted-foreground text-sm">
                  Share group rides, split deliveries, and compete in referral challenges
                </p>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <div 
                className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-all cursor-pointer h-full"
                onClick={() => navigate('charity-hub')}
              >
                <div className="w-12 h-12 rounded-lg bg-linear-to-br from-green-500 to-emerald-500 flex items-center justify-center mb-4">
                  <Heart className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Give Back</h3>
                <p className="text-muted-foreground text-sm">
                  Support charities, rescue food, and help with medical deliveries
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <div className={`py-24 transition-colors duration-500 bg-gradient-to-br ${uiConfig.theme.gradient} text-white`}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <AnimatedSection>
            <h2 className="text-4xl mb-4">Ready to {uiConfig.hero.cta}?</h2>
            <p className="text-xl mb-8 text-blue-100">
              Join thousands of users who trust Portal for daily {uiConfig.label} needs.
            </p>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                size="lg"
                className={`bg-white ${uiConfig.theme.text} hover:bg-blue-50`}
                onClick={handlePrimaryAction} // Use new handle
              >
                {uiConfig.hero.cta} Now
              </Button>
            </motion.div>
          </AnimatedSection>
        </div>
      </div>
      </motion.div>
      </AnimatePresence>
      </div>
    </div>

  );
}