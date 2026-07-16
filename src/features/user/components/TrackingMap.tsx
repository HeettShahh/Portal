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
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { DeliveryRequest } from '../../../App';
import { Avatar, AvatarFallback, AvatarImage } from '../../../components/ui/avatar';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent } from '../../../components/ui/card';
import { Progress } from '../../../components/ui/progress';
import { Separator } from '../../../components/ui/separator';
import { db } from '../../../firebaseConfig';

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

export function TrackingPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  // --- REFS (Map & Markers) ---
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const driverMarker = useRef<maplibregl.Marker | null>(null);
  const destinationMarker = useRef<maplibregl.Marker | null>(null);

  // --- STATE ---
  const [order, setOrder] = useState<DeliveryRequest | null>(null);
  const [driver, setDriver] = useState<DriverDetails | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Tracking State
  const [eta, setEta] = useState<number>(15); // Default 15 min fallback
  const [distance, setDistance] = useState<string>("");
  const [isSafetyOpen, setIsSafetyOpen] = useState(false);

  // NEW: Track if we've done initial fit
  const hasInitialFit = useRef(false);

  // --- EFFECT 1: FIRESTORE LISTENER (Fetch Order & Driver) ---
  useEffect(() => {
    if (!id) return;

    const unsub = onSnapshot(doc(db, "packageRequests", id), async (docSnap) => {
      if (docSnap.exists()) {
        const orderData = { id: docSnap.id, ...docSnap.data() } as DeliveryRequest;
        setOrder(orderData);

        console.log("📦 Order Data:", orderData);
        console.log("📍 Pickup Location:", orderData.pickupLocation);
        console.log("📍 Dropoff Location:", orderData.dropoffLocation);

        // Redirect if delivered
        if (orderData.status === 'delivered') {
            navigate(`/delivery-confirmation/${orderData.id}`);
        }

        // Fetch Driver Details if assigned
        if (orderData.driverId) {
            try {
                // Try 'drivers' collection first (standard driver account)
                let driverSnap = await getDoc(doc(db, "drivers", orderData.driverId));
                
                // Fallback to 'users' collection if not found in drivers (hybrid account)
                if (!driverSnap.exists()) {
                    driverSnap = await getDoc(doc(db, "users", orderData.driverId));
                }
                
                if (driverSnap.exists()) {
                    const d = driverSnap.data();
                    
                    console.log("👤 Driver Data:", d);
                    console.log("📍 Driver Location:", d.location || orderData.driverLocation);
                    
                    // Handle Name (Personal Info vs Root level)
                    const name = d.personalInfo 
                        ? `${d.personalInfo.firstName} ${d.personalInfo.lastName}` 
                        : d.name || "Driver";
                    
                    // Handle Stats
                    const rating = d.lifetimeStats?.ratingCount > 0 
                        ? (d.lifetimeStats?.ratingSum / d.lifetimeStats?.ratingCount) 
                        : (d.rating || 5.0);

                    const totalDeliveries = d.lifetimeStats?.totalDeliveries || d.totalDeliveries || 0;

                    // Normalize Driver Data object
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
        toast.error("Order not found");
        navigate('/');
      }
    });

    return () => unsub();
  }, [id, navigate]);

  // --- NEW: SEPARATE LISTENER FOR LIVE DRIVER LOCATION UPDATES ---
  useEffect(() => {
    if (!order?.driverId) return;

    // Listen to driver's location updates in real-time
    const driverDocRef = doc(db, "users", order.driverId);
    
    const unsubDriver = onSnapshot(driverDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const driverData = docSnap.data();
        const newLocation = driverData.location || driverData.currentLocation;
        
        if (newLocation?.lat && newLocation?.lng) {
          console.log("🚗 Live Driver Location Update:", newLocation);
          
          // Update driver state with new location
          setDriver(prev => prev ? { ...prev, currentLocation: newLocation } : null);
        }
      }
    });

    return () => unsubDriver();
  }, [order?.driverId]);

  // --- EFFECT 2: INITIALIZE MAPLIBRE ---
  useEffect(() => {
    // Only initialize if container exists and map doesn't exist yet.
    if (loading || !mapContainer.current) return; 
    if (map.current) return; 

    // FIX: Better fallback logic for coordinates
    let startLng = -74.006; // NYC default
    let startLat = 40.7128;

    // Try to use pickup location if available
    if (order?.pickupLocation?.lng && order?.pickupLocation?.lat) {
      startLng = order.pickupLocation.lng;
      startLat = order.pickupLocation.lat;
    } else if (order?.pickup?.lng && order?.pickup?.lat) {
      startLng = order.pickup.lng;
      startLat = order.pickup.lat;
    }

    console.log("🗺️ Initializing map at:", startLng, startLat);

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: 'https://tiles.openfreemap.org/styles/liberty', 
      center: [startLng, startLat],
      zoom: 13,
      attributionControl: false
    });

    map.current.addControl(new maplibregl.NavigationControl(), 'top-right');

    // Add Route Layer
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
                'line-color': '#2563EB', // Blue-600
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
    // 1. Safety Check
    if (!map.current || !order) return;

    // 2. Robust Location Helper
    const getLocation = (locData: any) => {
        if (!locData) return null;
        
        // Handle Firestore GeoPoint, standard lat/lng, and string variations
        const lat = locData.lat ?? locData.latitude ?? locData._lat ?? locData.y;
        const lng = locData.lng ?? locData.longitude ?? locData._long ?? locData.lon ?? locData.x;

        const latNum = parseFloat(String(lat));
        const lngNum = parseFloat(String(lng));

        if (!isNaN(latNum) && !isNaN(lngNum) && latNum !== 0 && lngNum !== 0) {
            return { lat: latNum, lng: lngNum };
        }
        return null;
    };

    // Helper: read coordinates from root-level fields like pickupLat/pickupLng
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

    // 3. Resolve Driver Location
    // Normalize status for schema variants (picked-up vs picked_up)
    const statusNormalized = (order.status || '').toString().replace(/-/g, '_').toLowerCase();

    const driverLoc = getLocation(driver?.currentLocation)
                   || getLocation(order.driverLocation)
                   || getLocation(order.driver_location)
                   || getLocation(order.driverLat && order.driverLng ? { lat: order.driverLat, lng: order.driverLng } : null)
                   || getLocation(order.pickupLocation) // Worst case fallback
                   || getLocation(order.pickup);

    // 4. Resolve Target (Destination) Location
    // We try EVERY possible field name to find the coordinates
    let targetLoc = null;
    
    // Check if we are in the "Pick up" phase (use normalized status)
    const isPickupPhase = ['accepted', 'pending', 'finding_driver'].includes(statusNormalized || '');

    if (isPickupPhase) {
        targetLoc = getLocation(order.pickupLocation)
                 || getLocation(order.pickup)
                 || getLocation(order.origin)
                 || getLocation(order.pickupCoordinates)
                 // fallback to root-level fields (pickupLat/pickupLng)
                 || getLocationFromRoot(order, ['pickupLat', 'pickup_lat', 'pickupLatitude', 'pickup_latitude'], ['pickupLng', 'pickup_lng', 'pickupLongitude', 'pickup_longitude'])
                 || getLocationFromRoot(order, ['lat', 'latitude'], ['lng', 'lon', 'longitude']);
    } else {
        // We are in "Drop off" phase (picked_up, in_transit)
        targetLoc = getLocation(order.dropoffLocation)
                 || getLocation(order.dropoff)
                 || getLocation(order.destination)
                 || getLocation(order.dropoffCoordinates)
                 // fallback to root-level fields (dropoffLat/dropoffLng)
                 || getLocationFromRoot(order, ['dropoffLat', 'dropoff_lat', 'dropoffLatitude', 'dropoff_latitude'], ['dropoffLng', 'dropoff_lng', 'dropoffLongitude', 'dropoff_longitude'])
                 || getLocationFromRoot(order, ['lat', 'latitude'], ['lng', 'lon', 'longitude']);
    }

    // --- DEBUGGING BLOCK ---
    // If target is missing, this log will tell us exactly what the order object looks like
    if (!targetLoc) {
        console.error("❌ MISSING TARGET COORDINATES. Inspecting Order Object:", {
            status: order.status,
            phase: isPickupPhase ? "Going to Pickup" : "Going to Dropoff",
            // Check what fields actually exist in your DB:
            pickupLocation: order.pickupLocation, 
            pickup: order.pickup,
            dropoffLocation: order.dropoffLocation,
            dropoff: order.dropoff
        });
    }
    // -----------------------

    // 5. Validate Data
    if (!driverLoc || !targetLoc) {
        return; 
    }

    // 6. Update Markers
    // Driver
    if (!driverMarker.current) {
        const el = document.createElement('div');
        el.className = 'w-10 h-10 bg-blue-600 rounded-full border-4 border-white shadow-lg flex items-center justify-center z-20';
        el.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>';
        
        if (map.current) {
            driverMarker.current = new maplibregl.Marker({ element: el })
                .setLngLat([driverLoc.lng, driverLoc.lat])
                .addTo(map.current);
        }
    } else {
        driverMarker.current.setLngLat([driverLoc.lng, driverLoc.lat]);
    }

    // Target
    if (!destinationMarker.current) {
        if (map.current) {
            destinationMarker.current = new maplibregl.Marker({ color: '#ef4444' })
                .setLngLat([targetLoc.lng, targetLoc.lat])
                .addTo(map.current);
        }
    } else {
        destinationMarker.current.setLngLat([targetLoc.lng, targetLoc.lat]);
    }

    // 7. OSRM Route Fetch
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
                    map.current.fitBounds(bounds, { padding: 100, maxZoom: 15 });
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
        title: 'Track Delivery',
        text: `Track the delivery from ${driver?.name || 'the driver'} live here:`,
        url: shareUrl
    };

    // Try native share first
    if (navigator.share) {
        try {
            await navigator.share(shareData);
            return;
        } catch (err) {
            console.log('Native share failed, falling back to clipboard');
        }
    } 

    // Fallback to clipboard
    try {
        await navigator.clipboard.writeText(shareUrl);
        toast.success("Link copied! You can now share it.");
    } catch (err) {
        toast.error("Could not copy link automatically.");
    }
  };

  // --- HELPERS ---
    const normalizedStatus = (order?.status || 'pending').toString().replace(/-/g, '_').toLowerCase();
  const safeId = order?.id || 'UNKNOWN';
  
  const getStatusMessage = () => {
        switch (normalizedStatus) {
            case 'accepted': return `Driver heading to pickup`;
            case 'picked_up': return `Package picked up`;
            case 'in_transit': return `In transit${distance ? ` • ${distance} away` : ''}`;
            case 'delivered': return 'Delivered';
            case 'pending': return 'Finding driver...';
            default: return 'Processing...';
        }
  };
  
  const getProgressValue = () => {
        if (normalizedStatus === 'pending') return 10;
        if (normalizedStatus === 'accepted') return 30;
        if (normalizedStatus === 'picked_up') return 60;
        if (normalizedStatus === 'in_transit') return 80;
        if (normalizedStatus === 'delivered') return 100;
    return 0;
  };

  // --- CONDITIONAL RENDER (Must be at the very end, after ALL hooks) ---
  if (loading || !order) {
      return (
        <div className="h-screen w-full flex items-center justify-center bg-background">
            <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-blue-600" />
                <span className="text-muted-foreground font-medium">Connecting to live tracking...</span>
            </div>
        </div>
      );
  }

  // --- MAIN RENDER ---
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
                        <span className={`w-2 h-2 rounded-full ${normalizedStatus === 'delivered' ? 'bg-green-500' : 'bg-green-500 animate-pulse'}`} />
                        {getStatusMessage()}
                    </p>
                </div>
            </div>
            <Badge className="bg-blue-600 text-white shadow-sm px-4 py-2 text-base">
                {normalizedStatus === 'delivered' ? 'Completed' : `ETA: ${eta} min`}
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
               {/* Map Container - The Ref is attached here */}
               <div ref={mapContainer} className="w-full h-full" />
               
               {/* Live Badge */}
               <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur px-3 py-1.5 rounded-full shadow-sm text-xs font-bold flex items-center gap-2 border border-gray-100">
                 <MapPin className="w-4 h-4 text-blue-600 animate-bounce" /> Live GPS
               </div>

               {/* Map Overlay Info (Pickup/Dropoff names) */}
               <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md p-3 rounded-lg shadow-md border border-gray-200 max-w-[200px]">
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
                    <h3 className="font-bold mb-6 flex items-center gap-2 text-lg"><Clock className="w-5 h-5 text-blue-600" /> Delivery Progress</h3>
                    <div className="space-y-0">
                         {['accepted', 'picked_up', 'in_transit', 'delivered'].map((step, i) => {
                             // Determine if this step is completed based on current status index
                             const steps = ['accepted', 'picked_up', 'in_transit', 'delivered'];
                             const currentIndex = steps.indexOf(normalizedStatus);
                             // Handle edge case where status might be 'pending' (index -1)
                             const isCompleted = currentIndex >= i;
                             const isCurrent = currentIndex === i;

                             // Format label
                             const label = step.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
                             const subLabels: Record<string, string> = {
                                 'accepted': 'Driver assigned & en route',
                                 'picked_up': 'Package successfully collected',
                                 'in_transit': 'On the way to destination',
                                 'delivered': 'Arrived at destination'
                             };

                             return (
                                 <div key={step} className="flex gap-4 relative pb-10 last:pb-0">
                                     {/* Vertical Line */}
                                     {i < steps.length - 1 && (
                                         <div className={`absolute left-[11px] top-8 bottom-0 w-0.5 transition-colors duration-500 ${isCompleted ? 'bg-blue-600' : 'bg-gray-200'}`} />
                                     )}
                                     
                                     {/* Icon */}
                                     <div className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${isCompleted ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-gray-200 text-gray-300'}`}>
                                         {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : <div className="w-2 h-2 rounded-full bg-current" />}
                                     </div>
                                     
                                     {/* Text */}
                                     <div className={`${isCompleted ? 'opacity-100' : 'opacity-50'} flex-1 -mt-1 transition-opacity duration-500`}>
                                         <p className="font-bold text-base text-foreground">{label}</p>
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
                                #{safeId.slice(0, 8).toUpperCase()}
                            </Badge>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Progress value={getProgressValue()} className="h-2" />
                        <div className="flex justify-between text-[10px] uppercase font-bold text-muted-foreground px-1">
                            <span className={normalizedStatus !== "pending" ? "text-blue-600" : ""}>Active</span>
                            <span className={["picked_up", "in_transit", "delivered"].includes(normalizedStatus) ? "text-blue-600" : ""}>Picked Up</span>
                            <span className={normalizedStatus === "delivered" ? "text-blue-600" : ""}>Arrived</span>
                        </div>
                        <p className="mt-4 p-3 bg-blue-50 text-blue-700 text-sm font-medium rounded-lg text-center border border-blue-100">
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
                                        <Navigation className="w-4 h-4 text-blue-600" />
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
                            <Button className="w-full bg-green-600 hover:bg-green-700 text-white shadow-sm" onClick={handleCallDriver}>
                                <Phone className="w-4 h-4 mr-2" /> Call Driver
                            </Button>
                            <Button variant="outline" className="w-full" onClick={handleChatDriver}>
                                <MessageSquare className="w-4 h-4 mr-2" /> Chat
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            ) : (
                <Card>
                    <CardContent className="p-6 text-center text-muted-foreground border-dashed border-2">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-600" />
                        <p className="font-medium">Connecting with driver...</p>
                        <p className="text-xs text-muted-foreground mt-1">We are finalizing driver details.</p>
                    </CardContent>
                </Card>
            )}

            {/* ROUTE DETAILS */}
            <Card>
                <CardContent className="p-6">
                    <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4">Route Details</h3>
                    <div className="relative border-l-2 border-muted ml-3 space-y-8 pb-2">
                        {/* Pickup */}
                        <div className="relative pl-8">
                            <div className="absolute -left-[9px] top-0 w-4 h-4 bg-background border-4 border-blue-500 rounded-full" />
                            <div>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Pickup Point</p>
                                <p className="text-sm font-medium text-foreground leading-snug">{order.pickupAddress}</p>
                                <p className="text-xs text-muted-foreground mt-1">{order.pickupName}</p>
                            </div>
                        </div>

                        {/* Dropoff */}
                        <div className="relative pl-8">
                            <div className="absolute -left-[9px] top-0 w-4 h-4 bg-background border-4 border-green-500 rounded-full" />
                            <div>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase mb-1">Destination</p>
                                <p className="text-sm font-medium text-foreground leading-snug">{order.dropoffAddress}</p>
                                <p className="text-xs text-muted-foreground mt-1">{order.dropoffName}</p>
                            </div>
                        </div>
                    </div>
                    
                    {/* Package Details */}
                    <div className="mt-6 p-4 bg-muted/30 rounded-xl border border-border flex items-center gap-3">
                        <div className="p-2 bg-background rounded-lg shadow-sm border border-border">
                            <CheckCircle2 className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-muted-foreground uppercase">Package</p>
                            <p className="text-sm font-medium text-foreground capitalize">
                                {order.packageSize} • {order.packageWeight}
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

      {/* SAFETY MODAL (Portal-like Overlay) */}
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