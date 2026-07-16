import { Timestamp, doc, getDoc, onSnapshot, updateDoc } from "firebase/firestore";
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle,
  Home,
  Loader2,
  MapPin,
  MessageSquare,
  Package,
  Phone,
  RefreshCw,
  Star,
  User,
  XCircle
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { DeliveryRequest } from '../../../App';
import { AnimatedCard, AnimatedSection } from '../../../components/common/AnimatedSection';
import { Avatar } from '../../../components/ui/avatar';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent } from '../../../components/ui/card';
import { db } from '../../../firebaseConfig';

// ------------------------------------
// CONFIGURATION
// ------------------------------------
const TIMEOUT_MINUTES = 5;
const TIMEOUT_MS = TIMEOUT_MINUTES * 60 * 1000;
const VIEW_TIME_MS = 6000; 

type Driver = {
  id: string;
  name: string;
  rating: number;
  completedDeliveries: number;
  vehicle: string;
  eta: string;
  photo: string;
};

export function DriverMatching() {
  const navigate = useNavigate();
  const { id } = useParams(); 
  
  const [isTimedOut, setIsTimedOut] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false); // NEW: Track cancellation in progress
  const [requestData, setRequestData] = useState<DeliveryRequest | null>(null);
  
  // STATUS FLOW: searching -> fetching_driver -> accepted
  const [matchState, setMatchState] = useState<'searching' | 'fetching_driver' | 'accepted'>('searching');
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [progress, setProgress] = useState(0);

  // Refs to prevent duplicate logic execution
  const fetchLock = useRef(false);
  const hasRedirected = useRef(false);

  // --- 1. Main Order Listener ---
  useEffect(() => {
    if (!id) {
      toast.error("Invalid Request ID");
      navigate('/');
      return;
    }

    const unsubscribe = onSnapshot(doc(db, "packageRequests", id), async (docSnapshot) => {
      if (docSnapshot.exists()) {
        const data = docSnapshot.data() as DeliveryRequest;
        const fullData = { ...data, id: docSnapshot.id };
        setRequestData(fullData);

        // A. Handle Timeout/Cancellation (only if not manually cancelling)
        if (!isCancelling && (data.status === 'timeout' || data.status === 'cancelled')) {
          setIsTimedOut(true);
        }

        // B. Handle Driver Acceptance
        const activeStatuses = ['accepted', 'picked_up', 'in_transit'];
        
        if (activeStatuses.includes(data.status || '') && data.driverId) {
            
            // --- NEW: FAST LOAD (Immediate UI Update) ---
            // We use the data already in the request to show the card instantly
            // while the background fetch gets the photo and rating.
            if (!selectedDriver && data.driverName) {
                console.log("⚡ Fast loading driver info from request...");
                setSelectedDriver({
                    id: data.driverId,
                    name: data.driverName,      // Available immediately
                    vehicle: data.driverVehicle || "Standard Vehicle", // Available immediately
                    eta: data.eta || "Calculating...",
                    rating: 5.0,                // Placeholder until fetch finishes
                    completedDeliveries: 0,     // Placeholder
                    photo: ""                   // Placeholder
                });
                setMatchState('accepted');      // Show card immediately
            }

            // --- C. Background Fetch (Get Photo/Rating) ---
            if (!fetchLock.current) {
                console.log("🚀 Fetching rich details (Photo/Rating)...");
                fetchLock.current = true; 
                // Note: We don't set 'fetching_driver' state here anymore 
                // because the UI is already showing the basic card via Fast Load.
                await fetchDriverData(data.driverId);
            }
        }
      } else {
        toast.error("Request not found");
        navigate('/');
      }
    });

    return () => unsubscribe();
  }, [id, navigate, isCancelling]);

  // --- 2. Robust Driver Fetcher (Updated for Dual Roles) ---
  const fetchDriverData = async (driverId: string) => {
    try {
        // Strategy: Check 'drivers' collection first, then fallback to 'users'
        let driverDoc = await getDoc(doc(db, "drivers", driverId));
        
        if (!driverDoc.exists()) {
            console.log("Driver not in 'drivers', checking 'users'...");
            driverDoc = await getDoc(doc(db, "users", driverId));
        }
        
        if (driverDoc.exists()) {
            const info = driverDoc.data();
            console.log("📄 Raw Driver Data:", info);

            // --- SMART MAPPING LOGIC (PRIORITY FIX) ---
            
            // 1. Name - Priority: Driver Profile -> Personal Info -> Generic Name
            let name = "Verified Driver";
            if (info.driverProfile?.name || info.driverProfile?.firstName) {
                 const dName = info.driverProfile;
                 name = dName.firstName ? `${dName.firstName} ${dName.lastName || ''}` : dName.name;
            } else if (info.personalInfo?.firstName) {
                name = `${info.personalInfo.firstName} ${info.personalInfo.lastName}`;
            } else if (info.name) {
                name = info.name;
            }

            // 2. Vehicle - Priority: Vehicle Info -> Driver Profile Vehicle -> Generic Model
            let vehicle = "Standard Vehicle";
            if (info.vehicleInfo?.vehicleModel) {
                vehicle = `${info.vehicleInfo.vehicleColor || ''} ${info.vehicleInfo.vehicleModel}`.trim();
            } else if (info.driverProfile?.vehicle?.model) {
                vehicle = info.driverProfile.vehicle.model;
            } else if (info.vehicleModel) {
                vehicle = info.vehicleModel;
            }

            // 3. Rating - Priority: Driver Stats -> Lifetime Stats -> Generic Rating
            let rating = 5.0;
            if (info.driverStats?.rating) {
                 rating = info.driverStats.rating;
            } else if (info.lifetimeStats?.ratingCount > 0) {
                rating = info.lifetimeStats.ratingSum / info.lifetimeStats.ratingCount;
            } else if (info.rating) {
                rating = info.rating;
            }

            // 4. Trips
            let trips = 0;
            if (info.driverStats?.totalDeliveries) trips = info.driverStats.totalDeliveries;
            else if (info.lifetimeStats?.totalDeliveries) trips = info.lifetimeStats.totalDeliveries;
            else if (info.totalDeliveries) trips = info.totalDeliveries;

            // 5. Photo - Priority: Driver Profile -> Generic Photo
            let photo = "";
            if (info.driverProfile?.photoUrl) photo = info.driverProfile.photoUrl;
            else if (info.photoUrl) photo = info.photoUrl;

            // Construct final object
            const driverData: Driver = {
                id: driverId,
                name: name,
                rating: Number(rating.toFixed(1)),
                completedDeliveries: trips,
                vehicle: vehicle,
                eta: "5 mins",
                photo: photo
            };

            // UPDATE the state (merging with fast-loaded data)
            setSelectedDriver(driverData);
            setMatchState('accepted'); 
            
            // Only toast if this is the first time we are seeing the driver
            if (!hasRedirected.current) {
                toast.success(`Driver found! ${driverData.name} is on the way.`);
                hasRedirected.current = true;
                setTimeout(() => {
                    navigate(`/tracking/${id}`);
                }, VIEW_TIME_MS);
            }
        } else {
            console.error("❌ Driver ID exists but doc missing");
            // Don't reset to searching if we already fast-loaded data
            if(!selectedDriver) {
                 setMatchState('searching');
                 fetchLock.current = false; 
            }
        }
    } catch (error) {
        console.error("❌ Error fetching driver:", error);
        // Don't reset if we have fast-loaded data
        if(!selectedDriver) {
            setMatchState('searching');
            fetchLock.current = false;
        }
    }
  };

  // --- 3. Timeout Timer ---
  useEffect(() => {
    // Only run timer if we are strictly searching AND not cancelling
    if (!requestData?.createdAt || matchState !== 'searching' || isTimedOut || isCancelling) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const createdAt = requestData.createdAt instanceof Timestamp 
        ? requestData.createdAt.toMillis() 
        : new Date(requestData.createdAt).getTime();

      const elapsed = now - createdAt;
      const newProgress = Math.min((elapsed / TIMEOUT_MS) * 100, 100);
      setProgress(newProgress);

      if (elapsed >= TIMEOUT_MS) {
        handleTimeout();
        clearInterval(interval);
      }
    }, 1000); 

    return () => clearInterval(interval);
  }, [requestData, matchState, isTimedOut, isCancelling]);

  // --- ACTIONS ---

  const handleTimeout = async () => {
    if (!id || matchState !== 'searching' || isCancelling) return;
    setIsTimedOut(true);
    try {
        await updateDoc(doc(db, 'packageRequests', id), { status: 'timeout' });
    } catch(e) { console.error(e); }
  };

  const handleRetry = async () => {
    if (!id) return;
    setIsTimedOut(false);
    setIsCancelling(false);
    setProgress(0);
    fetchLock.current = false; 
    setMatchState('searching');
    try {
        await updateDoc(doc(db, 'packageRequests', id), {
            status: 'pending',
            createdAt: new Date(),
            driverId: null 
        });
    } catch(e) { toast.error("Failed to retry"); }
  };

  const handleCancel = async () => {
    if (!id || isCancelling) return;
    
    // Set cancelling flag IMMEDIATELY to prevent timeout overlay
    setIsCancelling(true);
    
    try {
        await updateDoc(doc(db, 'packageRequests', id), { status: 'cancelled' });
        toast.info("Request cancelled");
        // Small delay to ensure Firebase update completes
        setTimeout(() => {
          navigate('/');
        }, 300);
    } catch(e) { 
      toast.error("Failed to cancel");
      setIsCancelling(false); // Reset if failed
    }
  };

  // --- RENDER ---

  // 1. Loading State (Full Screen Overlay)
  if (!requestData) {
    return (
      <div className="fixed inset-0 z-[100] bg-background/80 flex flex-col justify-center items-center">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600 mb-4" />
        <p className="text-muted-foreground">Retrieving order details...</p>
      </div>
    );
  }

  // 2. Main Render (Full Screen Overlay to prevent background leak)
  return (
    <div className="fixed inset-0 z-40 bg-background w-full h-full overflow-y-auto overscroll-none">
      <div className="min-h-screen py-8">
        <div className={`max-w-4xl mx-auto px-4 transition-all duration-500 ${isTimedOut ? 'blur-md grayscale opacity-10 pointer-events-none' : ''}`}>
          
          {/* Header */}
          <AnimatedSection>
            <div className="flex justify-between items-start mb-6">
              <div>
                  <h2 className="text-3xl mb-2 font-bold text-foreground">
                      {matchState === 'searching' && 'Finding Your Driver...'}
                      {matchState === 'fetching_driver' && 'Connecting...'}
                      {matchState === 'accepted' && 'Driver Found!'}
                  </h2>
                  <p className="text-muted-foreground">
                      {matchState === 'accepted' 
                      ? "Your delivery request has been accepted"
                      : "We're matching you with the best driver nearby"}
                  </p>
              </div>
              <Button variant="outline" size="icon" onClick={() => navigate('/')}>
                  <Home className="w-5 h-5" />
              </Button>
            </div>
          </AnimatedSection>

          {/* Request Summary Card */}
          <AnimatedSection delay={0.2} className="mb-8">
            <Card className="border shadow-sm">
              <CardContent className="pt-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="flex gap-3">
                    <MapPin className="w-5 h-5 text-green-600 mt-1" />
                    <div>
                      <p className="text-xs font-bold text-muted-foreground uppercase">Pickup</p>
                      <p className="font-medium text-sm">{requestData.pickupAddress}</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <MapPin className="w-5 h-5 text-red-600 mt-1" />
                    <div>
                      <p className="text-xs font-bold text-muted-foreground uppercase">Dropoff</p>
                      <p className="font-medium text-sm">{requestData.dropoffAddress}</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Package className="w-5 h-5 text-blue-600 mt-1" />
                    <div>
                      <p className="text-sm font-bold text-muted-foreground uppercase">Details</p>
                      <p className="font-medium text-sm">{requestData.packageDescription} ({requestData.packageWeight})</p>
                    </div>
                  </div>
                  <div>
                    <Badge variant="outline" className="text-base font-bold text-yellow-500 mt-1 w-20 h-10 capitalize">
                        {requestData.transportMode?.replace('-', ' ')}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>

          {/* Dynamic Content Area */}
          <AnimatePresence mode="wait">
            
            {/* 1. SEARCHING STATE */}
            {matchState === 'searching' && !isCancelling && (
              <motion.div
                key="searching"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <Card className="text-center border-blue-100 bg-blue-50/50 dark:bg-blue-900/10 dark:border-blue-800">
                  <CardContent className="flex flex-col items-center justify-center min-h-[400px] p-6">
                    
                    {/* Radar Animation */}
                    <div className="relative w-24 h-24 mx-auto mb-6">
                      <motion.div
                        className="absolute inset-0 border-4 border-blue-200 dark:border-blue-800 rounded-full"
                        animate={{ scale: [1, 1.3, 1], opacity: [0.6, 0, 0.6] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      />
                      <motion.div
                        className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Package className="w-8 h-8 text-blue-600" />
                      </div>
                    </div>
                    
                    <h3 className="text-xl font-bold mb-2">Broadcasting Request</h3>
                    <p className="text-muted-foreground text-sm mb-6">Notifying nearby drivers...</p>
                    
                    {/* Progress Bar */}
                    <div className="w-full max-w-md mx-auto">
                      <div className="h-2 bg-muted rounded-full overflow-hidden border">
                        <motion.div
                          className="h-full bg-blue-600"
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          transition={{ ease: "linear" }}
                        />
                      </div>
                      <p className="text-xs text-blue-500 mt-2 text-right">
                        Time Remaining: {Math.ceil(TIMEOUT_MINUTES - (progress / 100 * TIMEOUT_MINUTES))} min
                      </p>
                    </div>

                    <Button 
                      variant="ghost" 
                      className="mt-8 text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all duration-200"
                      onClick={handleCancel}
                      disabled={isCancelling}
                    >
                      {isCancelling ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Cancelling...
                        </>
                      ) : (
                        'Cancel Request'
                      )}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* 2. FETCHING STATE (Prevents blank screen & bad data) */}
            {matchState === 'fetching_driver' && (
              <motion.div
                  key="fetching"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
              >
                  <Card className="text-center border-green-200 bg-green-50/50 dark:bg-green-900/10 dark:border-green-800">
                      <CardContent className="flex flex-col items-center justify-center min-h-[400px]">
                          <div className="mb-4 relative">
                              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center animate-pulse">
                                  <User className="w-8 h-8 text-green-600" />
                              </div>
                              <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-1 shadow">
                                  <Loader2 className="w-4 h-4 animate-spin text-green-600" />
                              </div>
                          </div>
                          <h3 className="text-xl font-bold text-green-700 dark:text-green-400">Driver Accepted!</h3>
                          <p className="text-muted-foreground">Retrieving profile details...</p>
                      </CardContent>
                  </Card>
              </motion.div>
            )}

            {/* 3. ACCEPTED STATE (Only shown when selectedDriver is ready) */}
            {matchState === 'accepted' && selectedDriver && (
              <motion.div
                key="accepted"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <AnimatedCard>
                  <Card className="border-green-500 border-2 overflow-hidden shadow-2xl">
                    <div className="bg-green-500 h-2 w-full" />
                    <CardContent className="pt-8 text-center">
                      
                      {/* Driver Avatar */}
                      <div className="w-24 h-24 mx-auto mb-4 relative">
                          <Avatar className="w-full h-full border-4 border-white shadow-lg">
                            <img 
                              src={selectedDriver.photo || "https://github.com/shadcn.png"} 
                              alt={selectedDriver.name} 
                              className="object-cover"
                            />
                          </Avatar>
                          <div className="absolute bottom-0 right-0 bg-green-500 text-white p-1 rounded-full border-2 border-white shadow-sm">
                            <CheckCircle className="w-5 h-5" />
                          </div>
                      </div>
                      
                      <h3 className="text-2xl font-bold">{selectedDriver.name}</h3>
                      <p className="text-muted-foreground mb-4 font-medium capitalize">
                          {selectedDriver.vehicle} • {selectedDriver.eta} away
                      </p>

                      {/* Stats Badges */}
                      <div className="flex justify-center gap-3 mb-8">
                          <Badge variant="secondary" className="flex gap-1 px-3 py-1.5 text-sm">
                              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                              {selectedDriver.rating.toFixed(1)}
                          </Badge>
                          <Badge variant="secondary" className="px-3 py-1.5 text-sm">
                              {selectedDriver.completedDeliveries} Trips
                          </Badge>
                      </div>

                      {/* Actions */}
                      <div className="flex justify-center gap-4">
                          <Button className="bg-blue-600 hover:bg-blue-700 w-32 shadow-md">
                              <Phone className="w-4 h-4 mr-2" /> Call
                          </Button>
                          <Button variant="outline" className="w-32 shadow-sm">
                              <MessageSquare className="w-4 h-4 mr-2" /> Chat
                          </Button>
                      </div>
                      
                      {/* Redirect Spinner */}
                      <div className="mt-8 p-4 bg-muted/50 rounded-lg text-sm flex items-center justify-center gap-2 text-muted-foreground animate-pulse">
                          <Loader2 className="w-4 h-4 animate-spin text-green-600" />
                          <span>Redirecting to live map tracking...</span>
                      </div>
                    </CardContent>
                  </Card>
                </AnimatedCard>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* Timeout Overlay - Only show if truly timed out, NOT when cancelling */}
        <AnimatePresence>
          {isTimedOut && !isCancelling && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="w-full max-w-md bg-gray-900 border border-red-600 rounded-xl shadow-2xl overflow-hidden relative"
              >
                <div className="p-8 flex flex-col items-center text-center">
                  <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mb-6">
                    <XCircle className="w-10 h-10 text-red-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-500 mb-2">No Drivers Found</h3>
                  <p className="text-slate-300 mb-8 leading-relaxed">
                    We couldn't match you with a driver in time. Please try again or schedule for later.
                  </p>
                  <div className="flex gap-4 w-full">
                    <Button
                      variant="outline"
                      className="flex-1 border-slate-700 bg-slate-800 text-white hover:bg-slate-700 h-12"
                      onClick={handleCancel}
                    >
                      Cancel
                    </Button>
                    <Button
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white h-12 font-bold shadow-lg"
                      onClick={handleRetry}
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Try Again
                    </Button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}