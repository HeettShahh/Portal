import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  doc,
  getDoc,
  onSnapshot
} from 'firebase/firestore';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Loader2,
  MapPin,
  MessageSquare,
  Navigation,
  Phone,
  Share2,
  Shield,
  Star,
  X,
  Car,
  Users
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '../../../../components/ui/avatar';
import { Badge } from '../../../../components/ui/badge';
import { Button } from '../../../../components/ui/button';
import { Card, CardContent } from '../../../../components/ui/card';
import { Progress } from '../../../../components/ui/progress';
import { Separator } from '../../../../components/ui/separator';
import { db } from '../../../../firebaseConfig';

// --- TYPES ---
type DriverDetails = {
  name: string;
  phone?: string;
  photoUrl?: string;
  rating?: number;
  totalDeliveries?: number;
  vehicleModel?: string; 
  vehicleColor?: string; 
  vehiclePlate?: string; 
  currentLocation?: { lat: number; lng: number }; 
};

export function RideTrackingPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  // --- REFS (Map & Markers) ---
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const driverMarker = useRef<maplibregl.Marker | null>(null);
  const destinationMarker = useRef<maplibregl.Marker | null>(null);

  // --- STATE ---
  const [order, setOrder] = useState<any | null>(null);
  const [driver, setDriver] = useState<DriverDetails | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Tracking State
  const [eta, setEta] = useState<number>(5); // Default 5 min fallback for rides
  const [distance, setDistance] = useState<string>("");
  const [isSafetyOpen, setIsSafetyOpen] = useState(false);

  const hasInitialFit = useRef(false);

  // --- EFFECT 1: FIRESTORE LISTENER (Fetch Ride & Driver) ---
  useEffect(() => {
    if (!id) return;

    // LISTENING TO rideRequests
    const unsub = onSnapshot(doc(db, "rideRequests", id), async (docSnap) => {
      if (docSnap.exists()) {
        const orderData = { id: docSnap.id, ...docSnap.data() } as any;
        setOrder(orderData);

        // Redirect if completed
        if (orderData.status === 'completed' || orderData.status === 'delivered') {
            navigate(`/ride-summary/${orderData.id}`);
        }

        // Fetch Driver Details if assigned
        if (orderData.driverId) {
            try {
                let driverSnap = await getDoc(doc(db, "drivers", orderData.driverId));
                
                if (!driverSnap.exists()) {
                    driverSnap = await getDoc(doc(db, "users", orderData.driverId));
                }
                
                if (driverSnap.exists()) {
                    const d = driverSnap.data();
                    
                    const name = d.personalInfo 
                        ? `${d.personalInfo.firstName} ${d.personalInfo.lastName}` 
                        : d.name || "Driver";
                    
                    const rating = d.lifetimeStats?.ratingCount > 0 
                        ? (d.lifetimeStats?.ratingSum / d.lifetimeStats?.ratingCount) 
                        : (d.rating || 5.0);

                    const totalDeliveries = d.lifetimeStats?.totalDeliveries || d.totalDeliveries || 0;

                    setDriver({
                        name: name,
                        phone: d.personalInfo?.phone || d.phone,
                        photoUrl: d.photoUrl,
                        vehicleModel: d.vehicleInfo?.vehicleModel || d.vehicleModel || "Vehicle",
                        vehicleColor: d.vehicleInfo?.vehicleColor || d.vehicleColor || "Standard",
                        vehiclePlate: d.vehicleInfo?.licensePlate || d.licensePlate || "---",
                        rating: rating,
                        totalDeliveries: totalDeliveries,
                        currentLocation: d.location || orderData.driverLocation
                    });
                }
            } catch (e) {
                console.error("Error fetching driver", e);
            }
        }
        setLoading(false);
      } else {
        toast.error("Ride not found");
        navigate('/');
      }
    });

    return () => unsub();
  }, [id, navigate]);

  // --- LIVE DRIVER LOCATION LISTENER ---
  useEffect(() => {
    if (!order?.driverId) return;

    const driverDocRef = doc(db, "users", order.driverId);
    const unsubDriver = onSnapshot(driverDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const driverData = docSnap.data();
        const newLocation = driverData.location || driverData.currentLocation;
        
        if (newLocation?.lat && newLocation?.lng) {
          setDriver(prev => prev ? { ...prev, currentLocation: newLocation } : null);
        }
      }
    });

    return () => unsubDriver();
  }, [order?.driverId]);

  // --- EFFECT 2: INITIALIZE MAPLIBRE ---
  useEffect(() => {
    if (loading || !mapContainer.current) return; 
    if (map.current) return; 

    let startLng = -74.006; 
    let startLat = 40.7128;

    if (order?.pickupLng && order?.pickupLat) {
      startLng = order.pickupLng;
      startLat = order.pickupLat;
    } else if (order?.pickupLocation?.lng && order?.pickupLocation?.lat) {
      startLng = order.pickupLocation.lng;
      startLat = order.pickupLocation.lat;
    }

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: 'https://tiles.openfreemap.org/styles/liberty', 
      center: [startLng, startLat],
      zoom: 14,
      attributionControl: false
    });

    map.current.addControl(new maplibregl.NavigationControl(), 'top-right');

    map.current.on('load', () => {
        if (!map.current) return;

        map.current.addSource('route', {
            type: 'geojson',
            data: {
                type: 'Feature',
                properties: {},
                geometry: { type: 'LineString', coordinates: [] }
            }
        });

        map.current.addLayer({
            id: 'route',
            type: 'line',
            source: 'route',
            layout: {
                'line-join': 'round',
                'line-cap': 'round'
            },
            paint: {
                'line-color': '#10b981', // EMERALD-500
                'line-width': 6,
                'line-opacity': 0.8
            }
        });
    });

    return () => {
        map.current?.remove();
        map.current = null;
    };
  }, [loading, order]); 

  // --- EFFECT 3: UPDATE MARKERS & ROUTE (OSRM) ---
  useEffect(() => {
    if (!map.current || !order) return;

    const getLocation = (locData: any) => {
        if (!locData) return null;
        const lat = locData.lat ?? locData.latitude ?? locData._lat ?? locData.y;
        const lng = locData.lng ?? locData.longitude ?? locData._long ?? locData.lon ?? locData.x;
        const latNum = parseFloat(String(lat));
        const lngNum = parseFloat(String(lng));
        if (!isNaN(latNum) && !isNaN(lngNum) && latNum !== 0 && lngNum !== 0) {
            return { lat: latNum, lng: lngNum };
        }
        return null;
    };

    const getLocationFromRoot = (obj: any, latKeys: string[], lngKeys: string[]) => {
        if (!obj) return null;
        for (const latKey of latKeys) {
            for (const lngKey of lngKeys) {
                const latVal = obj[latKey];
                const lngVal = obj[lngKey];
                if (latVal != null && lngVal != null) {
                    const parsed = getLocation({ lat: latVal, lng: lngVal });
                    if (parsed) return parsed;
                }
            }
        }
        return null;
    };

    const statusNormalized = (order.status || '').toString().replace(/-/g, '_').toLowerCase();

    const driverLoc = getLocation(driver?.currentLocation)
                   || getLocation(order.driverLocation)
                   || getLocation(order.driverLat && order.driverLng ? { lat: order.driverLat, lng: order.driverLng } : null)
                   || getLocation(order.pickupLocation);

    let targetLoc = null;
    const isPickupPhase = ['accepted', 'pending', 'finding_driver', 'arrived'].includes(statusNormalized);

    if (isPickupPhase) {
        targetLoc = getLocation(order.pickupLocation)
                 || getLocationFromRoot(order, ['pickupLat'], ['pickupLng']);
    } else {
        targetLoc = getLocation(order.dropoffLocation)
                 || getLocationFromRoot(order, ['dropoffLat'], ['dropoffLng']);
    }

    if (!driverLoc || !targetLoc) return; 

    // Driver Marker (Emerald Theme)
    if (!driverMarker.current) {
        const el = document.createElement('div');
        el.className = 'w-10 h-10 bg-emerald-600 rounded-full border-4 border-white shadow-lg flex items-center justify-center z-20';
        el.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/></svg>';
        
        if (map.current) {
            driverMarker.current = new maplibregl.Marker({ element: el })
                .setLngLat([driverLoc.lng, driverLoc.lat])
                .addTo(map.current);
        }
    } else {
        driverMarker.current.setLngLat([driverLoc.lng, driverLoc.lat]);
    }

    // Target Marker
    if (!destinationMarker.current) {
        if (map.current) {
            destinationMarker.current = new maplibregl.Marker({ color: '#ef4444' })
                .setLngLat([targetLoc.lng, targetLoc.lat])
                .addTo(map.current);
        }
    } else {
        destinationMarker.current.setLngLat([targetLoc.lng, targetLoc.lat]);
    }

    // OSRM Route Fetch
    const fetchRoute = async () => {
        try {
            const query = `${driverLoc.lng},${driverLoc.lat};${targetLoc.lng},${targetLoc.lat}`;
            const url = `https://router.project-osrm.org/route/v1/driving/${query}?overview=full&geometries=geojson`;
            
            const response = await fetch(url);
            const data = await response.json();

            if (!map.current) return;

            if (data.routes && data.routes.length > 0) {
                const route = data.routes[0];
                setEta(Math.ceil(route.duration / 60));
                setDistance(`${(route.distance / 1000).toFixed(1)} km`);

                const source = map.current.getSource('route') as maplibregl.GeoJSONSource;
                if (source) {
                    source.setData({
                        type: 'Feature',
                        properties: {},
                        geometry: route.geometry
                    });
                }
                
                if (!hasInitialFit.current) {
                    const bounds = new maplibregl.LngLatBounds();
                    bounds.extend([driverLoc.lng, driverLoc.lat]);
                    bounds.extend([targetLoc.lng, targetLoc.lat]);
                    map.current.fitBounds(bounds, { padding: 80, maxZoom: 15 });
                    hasInitialFit.current = true;
                }
            }
        } catch (err) {
            console.error("OSRM Error:", err);
        }
    };

    fetchRoute();

  }, [order, driver?.currentLocation]);


  // --- ACTIONS ---
  const handleCallDriver = () => {
    if (driver?.phone) window.open(`tel:${driver.phone}`, '_self');
    else toast.error("Phone not available");
  };

  const handleChatDriver = () => {
    navigate('/messages', { 
        state: { 
            orderId: order?.id,
            recipientId: order?.driverId,
            recipientName: driver?.name
        } 
    });
  };

  const handleShareTracking = async () => {
    const shareUrl = window.location.href;
    const shareData = {
        title: 'Track my Ride',
        text: `Track my ride with ${driver?.name || 'the driver'} live here:`,
        url: shareUrl
    };

    if (navigator.share) {
        try {
            await navigator.share(shareData);
            return;
        } catch (err) { }
    } 
    try {
        await navigator.clipboard.writeText(shareUrl);
        toast.success("Link copied! You can now share it.");
    } catch (err) {
        toast.error("Could not copy link automatically.");
    }
  };

  // --- HELPERS ---
  const normalizedStatus = (order?.status || 'pending').toString().replace(/-/g, '_').toLowerCase();
  
  const getStatusMessage = () => {
        switch (normalizedStatus) {
            case 'accepted': return `Driver heading to you`;
            case 'arrived': return `Driver has arrived`;
            case 'picked_up': 
            case 'in_transit': return `Heading to destination${distance ? ` • ${distance} away` : ''}`;
            case 'completed': 
            case 'delivered': return 'Ride Completed';
            case 'pending': return 'Finding driver...';
            default: return 'Processing...';
        }
  };
  
  const getProgressValue = () => {
        if (normalizedStatus === 'pending') return 10;
        if (normalizedStatus === 'accepted') return 30;
        if (normalizedStatus === 'arrived') return 50;
        if (['picked_up', 'in_transit'].includes(normalizedStatus)) return 80;
        if (['completed', 'delivered'].includes(normalizedStatus)) return 100;
    return 0;
  };

  if (loading || !order) {
      return (
        <div className="h-screen w-full flex items-center justify-center bg-background">
            <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-emerald-600" />
                <span className="text-muted-foreground font-medium">Connecting to live tracking...</span>
            </div>
        </div>
      );
  }

  return (
    <div className="min-h-screen bg-background pb-20 font-sans relative">
      
      {/* --- HEADER --- */}
      <div className="bg-card border-b border-border sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
                    <ChevronLeft className="w-6 h-6 text-muted-foreground" />
                </Button>
                <div>
                    <h1 className="text-xl font-bold text-foreground tracking-tight">Live Tracking</h1>
                        <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${['completed', 'delivered'].includes(normalizedStatus) ? 'bg-emerald-500' : 'bg-emerald-500 animate-pulse'}`} />
                        {getStatusMessage()}
                    </p>
                </div>
            </div>
            <Badge className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm px-4 py-2 text-base">
                {['completed', 'delivered'].includes(normalizedStatus) ? 'Completed' : `ETA: ${eta} min`}
            </Badge>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-3 gap-6">
          
          {/* --- LEFT COLUMN: MAP & TIMELINE --- */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* MAP CARD */}
            <Card className="h-[500px] overflow-hidden border border-border shadow-sm rounded-xl relative">
               <div ref={mapContainer} className="w-full h-full" />
               
               <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur px-3 py-1.5 rounded-full shadow-sm text-xs font-bold flex items-center gap-2 border border-gray-100">
                 <MapPin className="w-4 h-4 text-emerald-600 animate-bounce" /> Live GPS
               </div>

               <div className="absolute top-4 left-4 bg-gray-900 backdrop-blur-md p-4 rounded-lg shadow-md border border-gray-200 max-w-[200px]">
                    <div className="space-y-2">
                        <div>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase">Pickup</p>
                            <p className="text-xs font-semibold truncate">{order.pickupAddress}</p>
                        </div>
                        <Separator />
                        <div>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase">Dropoff</p>
                            <p className="text-xs font-semibold truncate">{order.dropoffAddress}</p>
                        </div>
                    </div>
               </div>
            </Card>

            {/* TIMELINE CARD */}
            <Card className="border border-border shadow-sm rounded-xl">
                <CardContent className="p-8">
                    <h3 className="font-bold mb-6 flex items-center gap-2 text-lg"><Clock className="w-5 h-5 text-emerald-600" /> Ride Progress</h3>
                    <div className="space-y-0">
                         {['accepted', 'arrived', 'in_transit', 'completed'].map((step, i) => {
                             const steps = ['accepted', 'arrived', 'picked_up', 'in_transit', 'completed', 'delivered'];
                             
                             // Group picked_up/in_transit and completed/delivered logically for the UI
                             let effectiveStatus = normalizedStatus;
                             if (effectiveStatus === 'picked_up') effectiveStatus = 'in_transit';
                             if (effectiveStatus === 'delivered') effectiveStatus = 'completed';

                             const uisteps = ['accepted', 'arrived', 'in_transit', 'completed'];
                             const currentIndex = uisteps.indexOf(effectiveStatus);
                             const isCompleted = currentIndex >= i;
                             const isCurrent = currentIndex === i;

                             const labels: Record<string, string> = {
                                 'accepted': 'Driver Assigned',
                                 'arrived': 'Driver Arrived',
                                 'in_transit': 'Heading to Destination',
                                 'completed': 'Ride Completed'
                             };
                             const subLabels: Record<string, string> = {
                                 'accepted': 'Driver is on the way to you',
                                 'arrived': 'Your driver is waiting outside',
                                 'in_transit': 'Sit back and relax',
                                 'completed': 'You have reached your destination'
                             };

                             return (
                                 <div key={step} className="flex gap-4 relative pb-10 last:pb-0">
                                     {i < uisteps.length - 1 && (
                                         <div className={`absolute left-[11px] top-8 bottom-0 w-0.5 transition-colors duration-500 ${isCompleted ? 'bg-emerald-600' : 'bg-gray-200'}`} />
                                     )}
                                     
                                     <div className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${isCompleted ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-gray-200 text-gray-300'}`}>
                                         {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : <div className="w-2 h-2 rounded-full bg-current" />}
                                     </div>
                                     
                                     <div className={`${isCompleted ? 'opacity-100' : 'opacity-50'} flex-1 -mt-1 transition-opacity duration-500`}>
                                         <p className="font-bold text-base text-foreground">{labels[step]}</p>
                                         <p className="text-sm text-muted-foreground mt-1">
                                             {isCurrent ? getStatusMessage() : subLabels[step]}
                                         </p>
                                     </div>
                                 </div>
                             )
                         })}
                    </div>
                </CardContent>
            </Card>
          </div>

          {/* --- RIGHT COLUMN: INFO PANEL --- */}
          <div className="space-y-6">
            
            {/* STATUS BOX */}
            <Card>
                <CardContent className="p-6">
                    <div className="flex justify-between items-end mb-6">
                        <div>
                            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Estimated Arrival</p>
                            <div className="flex items-baseline gap-2">
                                <p className="text-5xl font-black text-foreground tracking-tighter">{eta}</p>
                                <span className="text-xl text-muted-foreground font-medium">min</span>
                            </div>
                        </div>
                        <div className="text-right">
                            <Badge variant="outline" className="font-mono text-[10px] mb-1">
                                #{order.id.slice(0, 8).toUpperCase()}
                            </Badge>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Progress value={getProgressValue()} className="h-2 bg-muted [&>div]:bg-emerald-600" />
                        <div className="flex justify-between text-[10px] uppercase font-bold text-muted-foreground px-1">
                            <span className={normalizedStatus !== "pending" ? "text-emerald-600" : ""}>Accepted</span>
                            <span className={["picked_up", "in_transit", "completed", "delivered"].includes(normalizedStatus) ? "text-emerald-600" : ""}>In Ride</span>
                            <span className={["completed", "delivered"].includes(normalizedStatus) ? "text-emerald-600" : ""}>Finished</span>
                        </div>
                        <p className="mt-4 p-3 bg-emerald-50 text-emerald-700 text-sm font-medium rounded-lg text-center border border-emerald-100">
                            {getStatusMessage()}
                        </p>
                    </div>
                </CardContent>
            </Card>

            {/* DRIVER INFO */}
            {driver ? (
                <Card>
                    <CardContent className="p-6">
                        <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4">Your Driver</h3>
                        <div className="bg-card border border-border rounded-xl p-4 shadow-sm mb-4">
                            <div className="flex items-center gap-4 mb-4">
                                <Avatar className="w-14 h-14 border-2 border-background shadow-sm">
                                    <AvatarImage src={driver.photoUrl} />
                                    <AvatarFallback>{driver.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                    <h4 className="text-lg font-bold text-foreground">{driver.name}</h4>
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <span className="flex items-center gap-1 bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded text-xs font-bold">
                                            <Star className="w-3 h-3 fill-current" /> {driver.rating?.toFixed(1) || "5.0"}
                                        </span>
                                        <span className="text-xs">• {driver.totalDeliveries} trips</span>
                                    </div>
                                </div>
                            </div>

                            {/* Vehicle Info */}
                            <div className="bg-muted/50 p-3 rounded-lg flex items-center justify-between border border-border/50">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-background rounded-full shadow-sm">
                                        <Car className="w-4 h-4 text-emerald-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-foreground capitalize">
                                            {driver.vehicleColor} {driver.vehicleModel}
                                        </p>
                                        <p className="text-[10px] text-muted-foreground uppercase font-bold">License Plate</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <Badge variant="secondary" className="text-sm font-mono tracking-wider">
                                        {driver.vehiclePlate || "---"}
                                    </Badge>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm" onClick={handleCallDriver}>
                                <Phone className="w-4 h-4 mr-2" /> Call Driver
                            </Button>
                            <Button variant="outline" className="w-full border-emerald-200 hover:bg-emerald-50 text-emerald-700" onClick={handleChatDriver}>
                                <MessageSquare className="w-4 h-4 mr-2" /> Chat
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            ) : (
                <Card>
                    <CardContent className="p-6 text-center text-muted-foreground border-dashed border-2">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-emerald-600" />
                        <p className="font-medium">Connecting with driver...</p>
                        <p className="text-xs text-muted-foreground mt-1">We are finalizing driver details.</p>
                    </CardContent>
                </Card>
            )}

            {/* ROUTE & RIDE DETAILS */}
            <Card>
                <CardContent className="p-6">
                    <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4">Ride Details</h3>
                    <div className="relative border-l-2 border-muted ml-3 space-y-8 pb-2">
                        {/* Pickup */}
                        <div className="relative pl-8">
                            <div className="absolute -left-[9px] top-0 w-4 h-4 bg-background border-4 border-emerald-500 rounded-full" />
                            <div>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Pickup Point</p>
                                <p className="text-sm font-medium text-foreground leading-snug">{order.pickupAddress}</p>
                            </div>
                        </div>

                        {/* Dropoff */}
                        <div className="relative pl-8">
                            <div className="absolute -left-[9px] top-0 w-4 h-4 bg-background border-4 border-red-500 rounded-full" />
                            <div>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Destination</p>
                                <p className="text-sm font-medium text-foreground leading-snug">{order.dropoffAddress}</p>
                            </div>
                        </div>
                    </div>
                    
                    {/* Passenger Details */}
                    <div className="mt-6 p-4 bg-emerald-50/50 rounded-xl border border-emerald-100 flex items-center gap-3">
                        <div className="p-2 bg-background rounded-lg shadow-sm border border-emerald-100">
                            <Users className="w-5 h-5 text-emerald-600" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-emerald-700/70 uppercase">Passengers & Vehicle</p>
                            <p className="text-sm font-bold text-emerald-900 capitalize">
                                {order.passengers || 1} Person • {order.rideType || 'Economy'}
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* SAFETY ACTIONS */}
            <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" onClick={handleShareTracking} className="bg-background hover:bg-muted">
                    <Share2 className="w-4 h-4 mr-2" /> Share Trip
                </Button>
                <Button 
                    variant="outline" 
                    className="text-red-600 border-red-200 hover:bg-red-50 bg-background" 
                    onClick={() => setIsSafetyOpen(true)}
                >
                    <Shield className="w-4 h-4 mr-2" /> Safety Help
                </Button>
            </div>

          </div>
        </div>
      </div>

      {/* SAFETY MODAL */}
      <AnimatePresence>
        {isSafetyOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 pointer-events-auto"
            onClick={() => setIsSafetyOpen(false)}
          >
            <motion.div 
                initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
                className="bg-background w-full max-w-sm rounded-xl overflow-hidden shadow-2xl z-[101]"
                onClick={e => e.stopPropagation()}
            >
                <div className="bg-red-600 p-4 text-white flex justify-between items-center">
                    <span className="font-bold flex items-center gap-2 text-lg"><Shield className="w-5 h-5" /> Safety Toolkit</span>
                    <Button variant="ghost" size="icon" className="hover:bg-red-700 text-white rounded-full h-8 w-8" onClick={() => setIsSafetyOpen(false)}>
                        <X className="w-5 h-5" />
                    </Button>
                </div>
                <div className="p-6 space-y-4">
                    <Button className="w-full bg-red-600 hover:bg-red-700 text-white h-14 text-lg font-semibold shadow-sm justify-start pl-6" onClick={() => window.open('tel:911', '_self')}>
                        <div className="bg-white/20 p-2 rounded-full mr-4"><Phone className="w-5 h-5" /></div>
                        Call 911
                    </Button>
                    <Button variant="outline" className="w-full h-14 font-medium justify-start pl-6" onClick={() => { handleShareTracking(); setIsSafetyOpen(false); }}>
                        <div className="bg-blue-100 text-blue-600 p-2 rounded-full mr-4"><Share2 className="w-5 h-5" /></div>
                        Share Trip Details
                    </Button>
                    <Button variant="outline" className="w-full h-14 font-medium justify-start pl-6" onClick={() => window.open('tel:1234567890', '_self')}>
                        <div className="bg-slate-100 text-slate-600 p-2 rounded-full mr-4"><AlertTriangle className="w-5 h-5" /></div>
                        Call Customer Support
                    </Button>
                </div>
                <div className="p-4 bg-muted text-xs text-center text-muted-foreground border-t">
                    Your location is tracked for safety purposes.
                </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}