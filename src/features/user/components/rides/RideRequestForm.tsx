import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, Users, Luggage, Dog, Accessibility,
  ArrowLeft, Wallet, AlertCircle, CreditCard, Clock, PlusCircle
} from 'lucide-react';
import { toast } from 'sonner';

// UI Components
import { Button } from '../../../../components/ui/button';
import { Input } from '../../../../components/ui/input';
import { Label } from '../../../../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../../components/ui/tabs';
import { Separator } from '../../../../components/ui/separator';

// Custom Components
import { RideTypeSelector } from './RideTypeSelector';
import { GoogleAddressInput } from '../../../shared/components/GoogleAddressInput';
import { AddressSelector, type SelectedAddressResult } from '../../../shared/components/AddressSelector';
import { AddPaymentMethodDialog } from '../AddPaymentMethodDialog';
import { PaymentSelector } from '../PaymentSelector'; 
import Map, { Marker, Source, Layer } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';

// Firebase
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../../../../firebaseConfig';

// Hooks
import { useAuth } from '../../../../hooks/useAuth';
import { useWallet } from '../../../user/hooks/useWallet';

// Types
import type { RideType } from '../../../../types/services';
import type { PaymentMethod } from '../../hooks/usePaymentMethods';
import { AsYouType, isValidPhoneNumber, type CountryCode } from 'libphonenumber-js';
import type { Feature, Geometry, GeoJsonProperties } from 'geojson';

const DRAFT_KEY = 'portal_ride_draft';

export function RideRequestForm({ onBack }: { onBack?: () => void }) {
  const navigate = useNavigate();
  const { authUser: user } = useAuth();
  const { balance, deductFunds, getFormattedBalance } = useWallet();

  // --- State ---
  const [loading, setLoading] = useState(false);
  const [currentSection, setCurrentSection] = useState<'details' | 'transport' | 'confirm'>('details');
  const [distance, setDistance] = useState(0);
  const [duration, setDuration] = useState(0);
  const [estimatedPrice, setEstimatedPrice] = useState(0);
  
  const [paymentSource, setPaymentSource] = useState<'wallet' | 'card'>('wallet');
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod | null>(null);
  const [isAddPaymentOpen, setIsAddPaymentOpen] = useState(false);
  const [pickupCountry, setPickupCountry] = useState<CountryCode>('US');
  const [bookingForOther, setBookingForOther] = useState(false);

  // NEW STATE: For road-accurate geometry
  const [routeGeometry, setRouteGeometry] = useState<Feature<Geometry, GeoJsonProperties> | null>(null);

  const [formData, setFormData] = useState({
    pickupAddress: '', pickupLat: 0, pickupLng: 0,
    dropoffAddress: '', dropoffLat: 0, dropoffLng: 0,
    pickupName: '',
    pickupPhone: '',
    rideType: 'economy' as RideType,
    passengers: 1,
    luggage: false,
    petFriendly: false,
    accessibility: false,
    scheduledTime: ''
  });

  // --- 1. AUTOFILL & DRAFT LOADING ---
  useEffect(() => {
    const saved = localStorage.getItem(DRAFT_KEY);
    let initialData = {};
    if (saved) {
      try { 
        initialData = JSON.parse(saved); 
      } catch (e) { 
        console.error("Draft load error", e); 
      }
    }
    // Combine Draft with Account Details
    setFormData(prev => ({
      ...prev,
      ...initialData,
      // Prioritize draft values; if empty, use account settings
      pickupName: (initialData as any).pickupName || user?.name || '',
      pickupPhone: (initialData as any).pickupPhone || user?.phone || ''
    }));
  }, [user]);

  // --- 2. SWITCHING LOGIC (Self vs Other) ---
  // Sync Name/Phone when toggling "Booking for other"
  useEffect(() => {
    if (!bookingForOther && user) {
      // Revert to account details
      setFormData(prev => ({ 
        ...prev, 
        pickupName: user.name || '', 
        pickupPhone: user.phone || '' 
      }));
    } else if (bookingForOther) {
      // Clear fields for fresh manual entry
      setFormData(prev => ({ 
        ...prev, 
        pickupName: '', 
        pickupPhone: '' 
      }));
    }
  }, [bookingForOther, user]);

  // --- 3. DRAFT SAVING ---
  useEffect(() => {
    const timer = setTimeout(() => {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(formData));
    }, 500);
    return () => clearTimeout(timer);
  }, [formData]);

  // --- 4. LOGIC HELPERS ---
  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handlePhoneChange = (rawValue: string) => {
    const formatted = new AsYouType(pickupCountry).input(rawValue);
    updateField(`pickupPhone`, formatted);
  };

  // --- 2. REAL ROAD-ACCURATE ROUTING ---
  const fetchRealRoute = async (lat1: number, lon1: number, lat2: number, lon2: number) => {
    try {
      // OSRM expects: longitude,latitude;longitude,latitude
      const response = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${lon1},${lat1};${lon2},${lat2}?overview=full&geometries=geojson`
      );
      const data = await response.json();
      
      if (data.code === 'Ok' && data.routes.length > 0) {
        const route = data.routes[0];
        setDistance(parseFloat((route.distance * 0.000621371).toFixed(1))); // meters to miles
        setDuration(Math.round(route.duration / 60)); // seconds to minutes
        
        setRouteGeometry({
          type: 'Feature',
          properties: {},
          geometry: route.geometry
        });
      }
    } catch (error) {
      console.error("Routing error:", error);
      toast.error("Road route unavailable. Using estimated distance.");
    }
  };

  const handleGoogleSelect = (type: 'pickup' | 'dropoff', res: any) => {
    const newLat = res.lat;
    const newLng = res.lng;

    updateField(`${type}Address`, res.address);
    updateField(`${type}Lat`, newLat);
    updateField(`${type}Lng`, newLng);
    
    if (type === 'pickup' && res.countryCode) {
      setPickupCountry(res.countryCode as CountryCode);
    }
    
    // Check if we can now route
    const otherLat = type === 'pickup' ? formData.dropoffLat : formData.pickupLat;
    const otherLng = type === 'pickup' ? formData.dropoffLng : formData.pickupLng;

    if (newLat && otherLat) {
      // Trigger the real road fetch
      fetchRealRoute(
        type === 'pickup' ? newLat : otherLat, 
        type === 'pickup' ? newLng : otherLng, 
        type === 'pickup' ? otherLat : newLat, 
        type === 'pickup' ? otherLng : newLng
      );
    }
  };

  // --- 5. STRICT VALIDATION ---
  const validateStepOne = () => {
    const missing = [];
    // Ensure they didn't just type, but actually selected a valid dropdown location
    if (!formData.pickupAddress || formData.pickupLat === 0) missing.push("Valid Pickup Location");
    if (!formData.dropoffAddress || formData.dropoffLat === 0) missing.push("Valid Destination");
    
    if (!formData.pickupName.trim()) missing.push("Passenger Name");
    if (!formData.pickupPhone.trim()) missing.push("Phone Number");
    else if (!isValidPhoneNumber(formData.pickupPhone, pickupCountry)) missing.push("Valid Phone Format");

    if (missing.length > 0) {
      toast.error(`Required Field: ${missing[0]}`, {
        description: "Please select a valid location from the dropdown and complete all starred fields.",
        icon: <AlertCircle className="w-5 h-5 text-red-500"/>
      });
      return false;
    }
    return true;
  };

  // --- 6. PRICE CALCULATION ---
  useEffect(() => {
    if (distance > 0) {
      const baseRates: Record<string, number> = { economy: 5, comfort: 8, xl: 12, premium: 20, shared: 3 };
      const mileRates: Record<string, number> = { economy: 1.5, comfort: 2.2, xl: 2.8, premium: 4.5, shared: 1.0 };
      
      let price = baseRates[formData.rideType] + (distance * mileRates[formData.rideType]);
      if (formData.petFriendly) price += 5;
      if (formData.luggage) price += 2;
      
      setEstimatedPrice(parseFloat(price.toFixed(2)));
    }
  }, [distance, formData.rideType, formData.petFriendly, formData.luggage]);

  const hasSufficientFunds = balance >= estimatedPrice;

  // --- 5. FALLBACK LINE GEOMETRY ---
  const fallbackLineData = useMemo<Feature | null>(() => {
    if (!formData.pickupLat || !formData.dropoffLat) return null;
    return {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'LineString',
        coordinates: [
          [formData.pickupLng, formData.pickupLat],
          [formData.dropoffLng, formData.dropoffLat]
        ]
      }
    } as Feature;
  }, [formData.pickupLat, formData.dropoffLat, formData.pickupLng, formData.dropoffLng]);

  // --- 8. STEP HANDLERS ---
  const handleContinueToTransport = () => {
    if (validateStepOne()) {
      setCurrentSection('transport');
    }
  };

  const handleTransportSelect = (type: RideType) => {
    updateField('rideType', type);
    setPaymentSource(balance >= estimatedPrice ? 'wallet' : 'card');
  };

  // --- 9. SUBMISSION ---
  const handleSubmit = async () => {
    if (!user) { toast.error("Please login"); return; }
    if (paymentSource === 'card' && !selectedPayment) { toast.error("Select payment method"); return; }
    if (paymentSource === 'wallet' && !hasSufficientFunds) { toast.error("Insufficient funds"); return; }

    setLoading(true);
    try {
      if (paymentSource === 'wallet') {
        const success = await deductFunds(estimatedPrice, `Ride to ${formData.dropoffAddress}`);
        if (!success) { setLoading(false); return; }
      }

      const payload = {
        userId: user.id,
        userName: formData.pickupName,
        status: 'pending',
        createdAt: serverTimestamp(),
        ...formData,
        distance,
        duration,
        estimatedPrice,
        paymentMethodId: paymentSource === 'card' ? selectedPayment?.id : 'WALLET_BALANCE',
        serviceType: 'rides'
      };

      const docRef = await addDoc(collection(db, 'rideRequests'), payload);
      localStorage.removeItem(DRAFT_KEY);
      navigate(`/find-ride-driver/${docRef.id}`);
    } catch (err: any) {
      toast.error(err.message || "Request failed");
    } finally {
      setLoading(false);
    }
  };

  const hasCoordinates = formData.pickupLat && formData.dropoffLat;

  // Continued with return JSX...
  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Back Button */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
          <Button variant="ghost" onClick={onBack || (() => navigate('/'))} className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </motion.div>

        {/* Progress Bar */}
        <motion.div layout className="mb-8">
          <div className="flex items-center justify-between">
            {/* Step 1 */}
            <div className={`flex-1 ${currentSection === "details" ? "text-emerald-600" : "text-muted-foreground"}`}>
              <div className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentSection === "details" ? "bg-emerald-600 text-white" : "bg-muted"}`}>1</div>
                <span className="ml-2">Ride Details</span>
              </div>
            </div>
            <div className="flex-1 h-1 bg-muted mx-2"><div className={`h-full ${currentSection !== "details" ? "bg-emerald-600" : "bg-muted"}`} /></div>
            {/* Step 2 */}
            <div className={`flex-1 ${currentSection === "transport" ? "text-emerald-600" : "text-muted-foreground"}`}>
              <div className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentSection === "transport" ? "bg-emerald-600 text-white" : "bg-muted"}`}>2</div>
                <span className="ml-2">Vehicle</span>
              </div>
            </div>
            <div className="flex-1 h-1 bg-muted mx-2"><div className={`h-full ${currentSection === "confirm" ? "bg-emerald-600" : "bg-muted"}`} /></div>
            {/* Step 3 */}
            <div className={`flex-1 ${currentSection === "confirm" ? "text-emerald-600" : "text-muted-foreground"}`}>
              <div className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentSection === "confirm" ? "bg-emerald-600 text-white" : "bg-muted"}`}>3</div>
                <span className="ml-2">Confirm</span>
              </div>
            </div>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
            {/* ====== STEP 1: DETAILS ====== */}
            {currentSection === 'details' && (
                <motion.div key="details" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }} className="space-y-6">
                    {/* Locations */}
                    <Card>
                        <CardHeader className="pb-3">
                            <div className="flex justify-between items-center">
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <MapPin className="w-5 h-5 text-emerald-600" /> Route Details
                                </CardTitle>
                                <div className="flex gap-2">
                                  <AddressSelector
                                    label="Pickup Saved"
                                    onSelectAddress={(res: SelectedAddressResult) => {
                                        handleGoogleSelect('pickup', res);
                                        // AUTOFILL from saved address if provided
                                        if (res.name) updateField('pickupName', res.name);
                                        if (res.phone) updateField('pickupPhone', res.phone);
                                    }}
                                  />
                                  <AddressSelector
                                    label="Drop-off Saved"
                                    onSelectAddress={(res) => handleGoogleSelect('dropoff', res)}
                                  />
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <Label>Pickup Location</Label>
                                <GoogleAddressInput 
                                    id="pickup" 
                                    name="pickup"
                                    placeholder="Where are you?"
                                    defaultValue={formData.pickupAddress}
                                    onAddressSelect={(res) => handleGoogleSelect('pickup', res)}
                                    onInputChange={(v) => {
                                        // Only update state if they clear the field entirely
                                        if (v === "") {
                                            updateField('pickupAddress', '');
                                            updateField('pickupLat', 0);
                                            updateField('pickupLng', 0);
                                        }
                                    }}
                                    className="bg-muted/30 border-emerald-100 focus:border-emerald-500 rounded-xl h-11"
                                />
                            </div>
                            <div>
                                <Label>Destination</Label>
                                <GoogleAddressInput 
                                    id="dropoff" 
                                    name="dropoff"
                                    placeholder="Where to?"
                                    defaultValue={formData.dropoffAddress}
                                    onAddressSelect={(res) => handleGoogleSelect('dropoff', res)}
                                    onInputChange={(v) => {
                                        // Only update state if they clear the field entirely
                                        if (v === "") {
                                            updateField('dropoffAddress', '');
                                            updateField('dropoffLat', 0);
                                            updateField('dropoffLng', 0);
                                        }
                                    }}
                                    className="bg-muted/30 border-emerald-100 focus:border-emerald-500 rounded-xl h-11"
                                />
                            </div>
                            
                            {distance > 0 && (
                                <div className="flex gap-4 text-sm font-medium text-emerald-600 bg-emerald-100 p-3 rounded-lg border border-emerald-100">
                                    <span className="flex items-center gap-1"><MapPin className="w-4 h-4"/> {distance} miles</span>
                                    <span className="flex items-center gap-1"><Clock className="w-4 h-4"/> ~{duration} min</span>
                                </div>
                            )}
                            <Separator />

                            {/* Passenger Info */}
                            <div className="space-y-4 pt-2">
                              <div className="flex items-center justify-between">
                                <Label className="text-sm font-bold uppercase text-muted-foreground">Passenger Information</Label>
                                <div className="flex items-center gap-2">
                                  <input
                                    type="checkbox"
                                    id="bookForOther"
                                    checked={bookingForOther}
                                    onChange={() => {
                                      setBookingForOther(!bookingForOther);
                                      if (bookingForOther) {
                                        updateField('pickupName', user?.name || '');
                                        updateField('pickupPhone', user?.phone || '');
                                      } else {
                                        updateField('pickupName', '');
                                        updateField('pickupPhone', '');
                                      }
                                    }}
                                    className="w-4 h-4 rounded border-emerald-300 text-emerald-600"
                                  />
                                  <Label htmlFor="bookForOther" className="text-xs cursor-pointer">Booking for someone else</Label>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                  <Label>Full Name *</Label>
                                  <Input
                                    value={formData.pickupName}
                                    onChange={e => updateField('pickupName', e.target.value)}
                                    placeholder={bookingForOther ? "Passenger's Name" : "Your Name"}
                                    className="h-11"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <Label>Phone Number *</Label>
                                  <Input
                                    value={formData.pickupPhone}
                                    onChange={e => handlePhoneChange(e.target.value)}
                                    placeholder="(555) 000-0000"
                                    className="h-11"
                                  />
                                </div>
                              </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Preferences */}
                    <Card>
                        <CardHeader className="pb-3"><CardTitle>Preferences</CardTitle></CardHeader>
                        <CardContent>
                          <div className="mb-4 p-4 rounded-xl border flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Users className="w-5 h-5 text-emerald-600" />
                              <div>
                                <p className="font-semibold">Passengers</p>
                                <p className="text-xs text-muted-foreground">Max 6 passengers</p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <Button
                                size="icon"
                                variant="outline"
                                disabled={formData.passengers <= 1}
                                onClick={() =>
                                  updateField('passengers', Math.max(1, formData.passengers - 1))
                                }
                              >
                                -
                              </Button>

                              <span className="w-6 text-center font-bold">
                                {formData.passengers}
                              </span>

                              <Button
                                size="icon"
                                variant="outline"
                                disabled={formData.passengers >= 6}
                                onClick={() =>
                                  updateField('passengers', Math.min(6, formData.passengers + 1))
                                }
                              >
                                +
                              </Button>
                            </div>
                          </div>
                          {/* Preferences */}
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {[
                                    { id: 'luggage', label: 'Extra Luggage', icon: Luggage, active: formData.luggage, action: () => updateField('luggage', !formData.luggage) },
                                    { id: 'petFriendly', label: 'Pet Friendly', icon: Dog, active: formData.petFriendly, action: () => updateField('petFriendly', !formData.petFriendly) },
                                    { id: 'accessibility', label: 'Wheelchair', icon: Accessibility, active: formData.accessibility, action: () => updateField('accessibility', !formData.accessibility) },
                                ].map((pref: any) => (
                                    <div 
                                        key={pref.id}
                                        onClick={pref.action}
                                        className={`
                                            cursor-pointer p-3 rounded-xl border flex flex-col items-center justify-center gap-2 text-center transition-all
                                            ${pref.active ? 'bg-emerald-100 border-emerald-600 text-emerald-600' : 'hover:bg-muted'}
                                        `}
                                    >
                                        <pref.icon className="w-5 h-5" />
                                        <span className="text-xs font-semibold">{pref.label}</span>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <Button size="lg" className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={handleContinueToTransport}>
                        Continue to Vehicle Selection
                    </Button>
                </motion.div>
            )}

            {/* ====== STEP 2: VEHICLE ====== */}
            {currentSection === 'transport' && (
                <motion.div key="transport" 
                  initial={{ opacity: 0, x: 20 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  exit={{ opacity: 0, x: -20 }} 
                  transition={{ duration: 0.25 }} 
                  className="space-y-6">
                    <Card>
                        <CardHeader>
                          <CardTitle>Choose Your Ride</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <RideTypeSelector 
                                selected={formData.rideType} 
                                onSelect={handleTransportSelect} 
                            />
                        </CardContent>
                    </Card>
                    <div className="flex gap-4 pt-4 border-t">
                        <Button variant="outline" className="flex-1" onClick={() => setCurrentSection("details")}>Back</Button>
                          <Button 
                              size="lg" 
                              className="flex-1 bg-emerald-600 hover:bg-emerald-700 shadow-md"
                              onClick={() => setCurrentSection('confirm')} 
                              // FIX 2: Disable if no ride type is selected
                              disabled={!formData.rideType}
                            >
                              Continue to Payment
                          </Button>
                      </div>
                </motion.div>
            )}

            {/* ====== STEP 3: CONFIRM ====== */}
            {currentSection === 'confirm' && (
                <motion.div key="confirm" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }} className="space-y-6">
                    <Card className="border-emerald-200 shadow-lg">
                        <CardHeader className="bg-emerald-500 text-white rounded-t-xl py-4">
                            <CardTitle className="text-lg flex justify-between items-center">
                                <span>Ride Summary</span>
                                <span>${estimatedPrice.toFixed(2)}</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6 space-y-6">
                          {hasCoordinates && (
                            <div className="rounded-xl overflow-hidden border mb-4 h-64 w-full relative">
                              <Map
                                initialViewState={{
                                  longitude: (formData.pickupLng + formData.dropoffLng) / 2 || -122.4,
                                  latitude: (formData.pickupLat + formData.dropoffLat) / 2 || 37.8,
                                  zoom: 12
                                }}
                                style={{width: '100%', height: '100%'}}
                                mapStyle="https://tiles.openfreemap.org/styles/liberty"
                              >
                                <Marker longitude={formData.pickupLng} latitude={formData.pickupLat} color="#10b981" />
                                <Marker longitude={formData.dropoffLng} latitude={formData.dropoffLat} color="#ef4444" />
                                
                                {/* PRIORITY: Show routeGeometry (Roads). 
                                   FALLBACK: Show fallbackLineData (Straight Line).
                                */}
                                {/* Define a narrowed constant for the route data */}
                                {(() => {
                                  const activeRoute = routeGeometry || fallbackLineData;
                                  if (!activeRoute) return null;

                                  return (
                                    <Source id="route-source" type="geojson" data={activeRoute}>
                                      <Layer
                                        id="route-layer"
                                        type="line"
                                        layout={{ 'line-join': 'round', 'line-cap': 'round' }}
                                        paint={{
                                          'line-color': '#10b981',
                                          'line-width': 5,
                                          'line-opacity': 0.8
                                        }}
                                      />
                                    </Source>
                                  );
                                })()}
                              </Map>
                              <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-bold shadow-sm border">
                                {distance} mi • ~{duration} mins
                              </div>
                            </div>
                          )}
                            {/* Trip Info */}
                            <div className="space-y-3">
                                <div>
                                    <p className="text-xs text-muted-foreground uppercase font-bold">Pickup</p>
                                    <p className="text-sm font-medium">{formData.pickupAddress}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-muted-foreground uppercase font-bold">Dropoff</p>
                                    <p className="text-sm font-medium">{formData.dropoffAddress}</p>
                                </div>
                                <div className="flex justify-between text-sm pt-2 border-t">
                                    <span className="text-muted-foreground">Vehicle: <span className="font-bold text-foreground capitalize">{formData.rideType}</span></span>
                                    <span className="text-muted-foreground">Distance: <span className="font-bold text-foreground">{distance} mi</span></span>
                                </div>
                            </div>

                            {/* Payment Method */}
                            <div className="border-t pt-4">
                                <Label className="text-lg font-semibold mb-3 block">Payment Method</Label>
                                <Tabs value={paymentSource} onValueChange={(v) => setPaymentSource(v as 'wallet' | 'card')} className="w-full">
                                    <TabsList className="grid w-full grid-cols-2 mb-4">
                                        <TabsTrigger value="wallet" className="flex items-center gap-2">
                                            <Wallet className="w-4 h-4" /> 
                                            Wallet
                                        </TabsTrigger>
                                        <TabsTrigger value="card" className="flex items-center gap-2">
                                            <CreditCard className="w-4 h-4" /> 
                                            Card
                                        </TabsTrigger>
                                    </TabsList>

                                    <TabsContent value="wallet" className="space-y-4">
                                        <div className={`p-4 rounded-lg border-2 transition-all ${paymentSource === 'wallet' ? 'border-emerald-500 bg-emerald-50/50' : 'border-border'}`}>
                                            <div className="flex justify-between items-center mb-2">
                                                <span className="font-medium flex items-center gap-2">
                                                    <Wallet className="w-5 h-5 text-emerald-600" />
                                                    Balance
                                                </span>
                                                <span className="text-xl font-bold">{getFormattedBalance()}</span>
                                            </div>
                                            
                                            {hasSufficientFunds ? (
                                                <div className="mt-3 flex items-center gap-2 text-emerald-700 text-sm font-medium bg-emerald-100 p-2 rounded">
                                                    <PlusCircle className="w-4 h-4" />
                                                    Sufficient balance.
                                                </div>
                                            ) : (
                                                <div className="mt-3">
                                                    <div className="flex items-center gap-2 text-red-600 text-sm font-medium bg-red-50 p-2 rounded mb-3">
                                                        <PlusCircle className="w-4 h-4" />
                                                        Insufficient funds. Need ${ (estimatedPrice - balance).toFixed(2) } more.
                                                    </div>
                                                    <Button 
                                                        variant="outline" 
                                                        size="sm" 
                                                        className="w-full border-emerald-200 hover:bg-emerald-50 text-emerald-600"
                                                        onClick={() => navigate('/wallet')} 
                                                    >
                                                        Add Funds
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    </TabsContent>

                                    <TabsContent value="card" className="space-y-4">
                                        <PaymentSelector
                                            onSelectPayment={setSelectedPayment}
                                            selectedId={selectedPayment?.id}
                                            onAddNew={() => setIsAddPaymentOpen(true)}
                                        />
                                    </TabsContent>
                                </Tabs>
                            </div>

                            <div className="flex gap-4 pt-4 border-t">
                                <Button variant="outline" className="flex-1" onClick={() => setCurrentSection("transport")}>Back</Button>
                                <Button 
                                    size="lg" 
                                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 shadow-md"
                                    onClick={handleSubmit} 
                                    disabled={loading || (paymentSource === 'wallet' && !hasSufficientFunds)}
                                >
                                    {loading ? "Processing..." : "Confirm Ride"}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            )}
        </AnimatePresence>
      </div>
      
      {/* Payment Dialog Reuse */}
      <AddPaymentMethodDialog open={isAddPaymentOpen} onOpenChange={setIsAddPaymentOpen} userId={user?.id} onSuccess={() => toast.success("Card added!")} />
    </div>
  );
}