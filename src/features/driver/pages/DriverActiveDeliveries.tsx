import { useMemo, useEffect, useState, } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Navigation, 
  Phone, 
  MessageSquare, 
  Package, 
  CheckCircle2, 
  AlertCircle,
  Power,
  Moon,
} from 'lucide-react';

import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Separator } from '../../../components/ui/separator';
import { AnimatedSection, AnimatedCard } from '../../../components/common/AnimatedSection';
import { toast } from 'sonner';

// Firebase Imports
import { auth } from '../../../firebaseConfig';

// Hooks
import { useDelivery, OrderStatus } from '../../shared/hooks/useDelivery';
import { useDeliveryPhotos } from '../../shared/hooks/useDeliveryPhotos';
import { useDriverDeliveries } from '../hooks/useDriverDeliveries';
import { useDriverProfile } from '../hooks/useDriverProfile';
import { useGeoLocation } from '../../shared/hooks/useGeoLocation'; // 1. Added GeoLocation

// Services & Components
import { completeDriverDelivery } from '../hooks/driverOrderService';
import { DriverRouteMap } from '../components/DriverRouteMap'; // 2. Added Map Component (Updated relative path)

type DriverActiveDeliveriesProps = {
  onBack?: () => void;
  onNavigateToMessages?: (conversationId: string) => void;
};

export function DriverActiveDeliveries({ onBack }: DriverActiveDeliveriesProps) {
  const navigate = useNavigate();

  // NEW STATE: Track which order is in "Navigation Mode"
  const [navModeId, setNavModeId] = useState<string | null>(null);

  // 1. Get socket functions including sendLocation
  const { updateOrderStatus, sendLocation } = useDelivery('driver');
  const { savePhoto } = useDeliveryPhotos();
  
  // 3. Get Live Driver Location for the Map Logic
  const { lat: driverLat, lng: driverLng } = useGeoLocation();

  // 2. Get existing Firebase/Local hook data
  const { 
    getAcceptedDeliveries, 
    markPickedUp, 
    markDelivered, 
    getStatusColor, 
    getStatusLabel 
  } = useDriverDeliveries();

  const activeDeliveries = getAcceptedDeliveries();
  const { profile, toggleOnline } = useDriverProfile();
  const activePotentialEarnings = useMemo(() => 
    activeDeliveries.reduce((sum, d) => sum + d.payment + (d.tips || 0), 0), 
  [activeDeliveries]);


  useEffect(() => {
    if (activeDeliveries.length > 0 && profile && profile.status === 'offline') {
      console.log("Auto-correcting driver status to ONLINE due to active job.");
      toggleOnline(); 
    }
  }, [activeDeliveries.length, profile?.status]);

  const handleBack = () => {
    if (onBack) onBack();
    else navigate(-1);
  };

  // FIXED: Correct Google Maps Universal Link
  const openMaps = (address: string) => {
    if (!address) return;
    const encoded = encodeURIComponent(address);
    // Opens Google Maps Search with the address. 
    // Using google.com/maps allows redirection to app on mobile or website on desktop.
    window.open(`https://www.google.com/maps/search/?api=1&query=${encoded}`, '_blank');
  };

  const handleCallCustomer = (phone?: string) => {
    if (phone) {
        window.open(`tel:${phone}`, '_self');
    } else {
        toast.error("No phone number available");
    }
  };

  // NEW FUNCTION: Toggle In-App Navigation
  const toggleInAppNav = (id: string) => {
    if (navModeId === id) {
        setNavModeId(null); // Turn off
    } else {
        setNavModeId(id);   // Turn on
    }
  };

  const handleMessageCustomer = (id: string) => {
    navigate('/driver-messages', { 
        state: { 
            orderId: id,
            autoJoin: true 
        } 
    });
  };

  const handleAction = async (id: string, currentStatus: string, totalEarnings: number, serviceType: 'packages' | 'rides') => {
    let nextStatus: OrderStatus | null = null;
    
    // Logic for Rides vs Packages status flow
      if (currentStatus === 'accepted') {
        // For rides, accepted -> in_transit (or arrived). For packages -> picked_up
        nextStatus = serviceType === 'rides' ? 'in_transit' : 'picked_up';
        await markPickedUp(id, serviceType); 
      }
    else if (['picked-up', 'in-transit', 'picked_up'].includes(currentStatus)) {
      nextStatus = 'delivered';
      
      const driverId = auth.currentUser?.uid;
      if (!driverId) {
        toast.error("Authentication error. Please relogin.");
        return;
      }

      try {
        toast.loading("Processing payment...");
        
        // LOG THIS to verify the ID matches what you see in Firebase Console
        console.log("Attempting to complete order with ID:", id); 

        await completeDriverDelivery(id, driverId, totalEarnings, serviceType);
        
        toast.dismiss();
        toast.success(`${serviceType === 'rides' ? 'Ride' : 'Delivery'} Complete!`);
        
        // Only proceed with these if the transaction actually succeeded
        await markDelivered(id, totalEarnings, serviceType); 
      } catch (error: any) {
        toast.dismiss();
        
        // If the error is "Order does not exist", the order was likely canceled
        if (error.message?.includes("does not exist")) {
          toast.error("Order no longer exists. It may have been canceled.");
          // Optional: Refresh the list or remove this item from local state
          }else {
            toast.error("Transaction failed. Please try again.");
          }
          return;
    }
  }

    const mockPhotoUrl = `https://via.placeholder.com/400x300?text=${nextStatus}+Proof`;
    savePhoto(id, mockPhotoUrl, { lat: 0, lng: 0 });

    if (nextStatus) {
        updateOrderStatus(id, nextStatus, mockPhotoUrl);
    
        if (nextStatus === 'picked_up') {
            toast.info("GPS Tracking Started");
            const interval = setInterval(() => {
                // Use live location if available, else mock movement
                const currentLat = driverLat || 40.7128;
                const currentLng = driverLng || -74.0060;
                sendLocation(id, { lat: currentLat + Math.random() * 0.001, lng: currentLng });
            }, 5000);
            setTimeout(() => clearInterval(interval), 120000);
        }
    }
  };

  const isWorking = activeDeliveries.length > 0;
  const statusLabel = isWorking 
    ? (profile?.status === 'online' ? 'ACTIVE RUN' : 'FINISHING RUN') 
    : (profile?.status === 'online' ? 'ONLINE' : 'OFFLINE');

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.div 
        className="bg-gradient-to-r from-primary via-indigo-600 to-secondary text-white p-6 sticky top-0 z-40 shadow-xl"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="max-w-5xl mx-auto">
          {/* Top Bar */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleBack}
                className="text-white hover:bg-white/20 rounded-full"
              >
                <ArrowLeft className="w-6 h-6" />
              </Button>
              <div>
                <h1 className="text-2xl font-black tracking-tight">Active Run</h1>
                <p className="text-blue-100 text-sm opacity-80 font-medium">Your current manifest</p>
              </div>
            </div>

            <div className={`flex items-center gap-3 px-3 py-1.5 rounded-full border shadow-sm transition-all ${
                isWorking ? 'bg-indigo-500/30 border-indigo-400/50' : 'bg-white/10 border-white/10'
            }`}>
                <div className="text-right flex flex-col items-end mr-1">
                  <p className="text-[9px] text-white/80 uppercase font-bold tracking-widest leading-tight">Status</p>
                  <p className="text-[10px] font-black leading-none text-white tracking-wide">
                    {statusLabel}
                  </p>
                </div>
                <Button 
                  size="icon"
                  className={`h-8 w-8 rounded-full shadow-md border-2 border-white/20 transition-all duration-300 ${
                    profile?.status === 'online' 
                      ? 'bg-white text-green-600 hover:bg-gray-100'
                      : isWorking 
                        ? 'bg-amber-500 text-white hover:bg-amber-600' 
                        : 'bg-red-500 hover:bg-red-600 text-white'
                  }`}
                  onClick={() => {
                      if (isWorking) {
                          toast.info("You will go offline after completing this run.");
                          toggleOnline();
                      } else {
                          toggleOnline();
                      }
                  }}
                >
                  {isWorking && profile?.status !== 'online' ? <Moon className="w-3.5 h-3.5" /> : <Power className="w-3.5 h-3.5" />}
                </Button>
            </div>
          </div>
          
          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold opacity-70">Run Value</p>
                  <p className="text-xl font-black">${activePotentialEarnings.toFixed(2)}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white/10 backdrop-blur-md border-white/20 text-white">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Navigation className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold opacity-70">Next Stop</p>
                  <p className="text-xl font-black">
                    {activeDeliveries.length > 0 ? `${activeDeliveries[0].estimatedTime}m` : '--'}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </motion.div>

      {/* Main List */}
      <div className="max-w-5xl mx-auto p-4 sm:p-6 pb-24">

        {/* Offline Warning */}
        {profile?.status !== 'online' && activeDeliveries.length === 0 && (
           <AnimatedSection className="mb-6">
             <Card className="bg-red-500 text-white border-none shadow-xl">
               <CardContent className="flex items-center justify-between p-4">
                 <div className="flex items-center gap-3">
                   <AlertCircle className="w-5 h-5 animate-pulse" />
                   <div>
                     <h3 className="font-bold text-sm">You are OFFLINE</h3>
                     <p className="text-white/80 text-xs">Go online to receive new jobs.</p>
                   </div>
                 </div>
                 <Button size="sm" onClick={() => toggleOnline()} className="bg-white text-red-600 hover:bg-gray-100 font-bold border-0">
                   Go Online
                 </Button>
               </CardContent>
             </Card>
           </AnimatedSection>
        )}

        {activeDeliveries.length === 0 ? (
          <AnimatedSection className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-6">
              <Package className="w-12 h-12 text-muted-foreground opacity-40" />
            </div>
            <h3 className="text-xl font-bold mb-2">No active shipments</h3>
            <p className="text-muted-foreground max-w-xs mb-8">
              You aren't currently carrying any packages. Head to the jobs board to find work.
            </p>
            <Button 
              onClick={() => navigate('/driver-jobs')}
              className="px-2 rounded-full"
            >
              Browse Available Jobs
            </Button>
          </AnimatedSection>
        ) : (
          <div className="space-y-6">
            <AnimatePresence mode="popLayout">
              {activeDeliveries.map((delivery, index) => {
                // 4. SMART MAP LOGIC
                // Determine routes based on delivery status
                const isAccepted = delivery.status === 'accepted';
                const isInTransit = ['picked-up', 'in-transit', 'picked_up'].includes(delivery.status);
                // CHECK IF THIS CARD IS IN NAV MODE
                const isNavigating = navModeId === delivery.id;
                
                let startPoint = { lat: delivery.pickupLat || 40.7484, lng: delivery.pickupLng || -73.9857 };
                let endPoint = { lat: delivery.dropoffLat || 40.7128, lng: delivery.dropoffLng || -74.0060 };
                let routeLabel = "Full Route";

                // If Driver Location is available, make it dynamic
                if (driverLat && driverLng) {
                   if (isAccepted) {
                      // Driver -> Pickup
                      startPoint = { lat: driverLat, lng: driverLng };
                      endPoint = { lat: delivery.pickupLat || 40.7484, lng: delivery.pickupLng || -73.9857 };
                      routeLabel = "Route to Pickup";
                   } else if (isInTransit) {
                      // Driver -> Dropoff
                      startPoint = { lat: driverLat, lng: driverLng };
                      endPoint = { lat: delivery.dropoffLat || 40.7128, lng: delivery.dropoffLng || -74.0060 };
                      routeLabel = "Route to Dropoff";
                   }
                }

                return (
                  <AnimatedCard key={delivery.id} delay={index * 0.1}>
                    <Card className="overflow-hidden border-2 hover:border-primary/30 transition-all group shadow-md">
                      
                      {/* 5. THE MAP INJECTION (Preserving Styles) */}
                      <div className="w-full h-48 relative border-b border-border/50">
                        <DriverRouteMap 
                          pickup={startPoint} 
                          dropoff={endPoint} 
                          className="w-full h-full"
                        />
                        {/* Status Overlay on Map */}
                        <div className="absolute top-3 left-3 z-10">
                           <Badge variant="secondary" className="bg-white/90 dark:bg-black/80 backdrop-blur shadow-sm border-0 font-bold text-[10px]">
                              {routeLabel}
                           </Badge>
                        </div>
                      </div>

                      <div className={`h-2 w-full ${getStatusColor(delivery.status)}`} />
                      
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-start">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="font-mono text-[10px]">
                                {delivery.orderId}
                              </Badge>
                              <span className="text-xs text-muted-foreground font-medium">
                                {delivery.serviceType === 'rides' 
                                  ? `${delivery.rideType?.toUpperCase() || 'RIDE'}` 
                                  : `${delivery.packageSize?.toUpperCase() || 'PACKAGE'}`
                                } • {delivery.distance} mi
                              </span>
                            </div>
                            <CardTitle className="text-lg font-bold group-hover:text-primary transition-colors">
                              {delivery.customerName}
                            </CardTitle>
                          </div>
                          <div className="text-right">
                            <Badge className={`${getStatusColor(delivery.status)} text-white border-0`}>
                              {getStatusLabel(delivery.status)}
                            </Badge>
                            <p className="text-lg font-black mt-1 text-primary">
                              ${(delivery.payment + (delivery.tips || 0)).toFixed(2)}
                            </p>
                          </div>
                        </div>
                      </CardHeader>

                      <CardContent className="space-y-6">
                        <div className="relative space-y-5 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-muted">
                          <div className="relative pl-8">
                            <div className={`absolute left-0 top-1 w-5 h-5 rounded-full border-4 border-background z-10 ${
                              delivery.status === 'accepted' ? 'bg-blue-500 animate-pulse' : 'bg-gray-300'
                            }`} />
                            <p className="text-[10px] uppercase font-black text-muted-foreground leading-none mb-1">Pickup From</p>
                            <p className="text-sm font-semibold leading-tight">{delivery.pickupAddress}</p>
                          </div>
                          
                          <div className="relative pl-8">
                            <div className={`absolute left-0 top-1 w-5 h-5 rounded-full border-4 border-background z-10 ${
                               ['picked-up', 'in-transit'].includes(delivery.status) ? 'bg-purple-500 animate-pulse' : 'bg-gray-300'
                            }`} />
                            <p className="text-[10px] uppercase font-black text-muted-foreground leading-none mb-1">Deliver To</p>
                            <p className="text-sm font-semibold leading-tight">{delivery.dropoffAddress}</p>
                          </div>
                        </div>

                        <Separator />

                        <div className="flex items-center justify-between gap-4">
                          <div className="flex gap-2">
                            <Button 
                              variant="secondary" 
                              size="icon" 
                              className="rounded-full h-10 w-10 shrink-0 hover:bg-green-100 hover:text-green-600"
                              onClick={() => handleCallCustomer(delivery.customerPhone)}
                            >
                              <Phone className="w-4 h-4" />
                            </Button>

                            <Button 
                               variant="secondary" 
                               size="icon" 
                               className="rounded-full h-10 w-10 shrink-0 hover:bg-blue-100 hover:text-blue-600"
                               onClick={() => handleMessageCustomer(delivery.id)} 
                            >
                              <MessageSquare className="w-4 h-4" />
                            </Button>
                          </div>

                          <div className="flex-1 flex gap-2">
                            <Button 
                              variant="outline" 
                              className="flex-1 font-bold rounded-xl border-dashed"
                              onClick={() => openMaps(
                                delivery.status === 'accepted' ? delivery.pickupAddress : delivery.dropoffAddress
                              )}
                            >
                              <Navigation className="w-4 h-4 mr-2 text-primary" />
                              GPS
                            </Button>
                            
                            <Button 
                              className={`flex-[2] font-black rounded-xl shadow-lg transition-all active:scale-95 ${
                                delivery.status === 'accepted' ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-green-600 hover:bg-green-700'
                              }`}
                              onClick={() => handleAction(
                                delivery.id, 
                                delivery.status, 
                                delivery.payment + (delivery.tips || 0),
                                delivery.serviceType
                              )}
                            >
                              {delivery.status === 'accepted' ? (
                                delivery.serviceType === 'rides' ? (
                                  <><Navigation className="w-4 h-4 mr-2" /> Start Ride</>
                                ) : (
                                  <><Package className="w-4 h-4 mr-2" /> Confirm Pickup</>
                                )
                              ) : (
                                <><CheckCircle2 className="w-4 h-4 mr-2" /> {delivery.serviceType === 'rides' ? 'Drop Off' : 'Complete Order'}</>
                              )}
                            </Button>
                          </div>
                        </div>

                        {delivery.customerNotes && (
                          <div className="bg-amber-50 dark:bg-amber-950/30 p-3 rounded-xl border border-amber-100 dark:border-amber-900 flex gap-3 items-start">
                            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                            <p className="text-xs font-medium text-amber-800 dark:text-amber-400">
                              <span className="font-bold">Customer Note: </span>{delivery.customerNotes}
                            </p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </AnimatedCard>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}