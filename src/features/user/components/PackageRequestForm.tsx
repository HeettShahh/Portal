// PackageRequestForm.tsx

// --- React & Navigation ---
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

// --- Firebase ---
import {
  addDoc,
  collection,
  doc,
  getDocs,
  increment,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where
} from "firebase/firestore";
import { auth, db } from "../../../firebaseConfig";

// --- UI & Animation ---
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ArrowLeft, Check, CreditCard, Gift, MapPin, Package as PackageIcon, PlusCircle, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "../../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../../../components/ui/dialog";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../../components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../../components/ui/tabs";
import { Textarea } from "../../../components/ui/textarea";

// --- Phone Formatting Library ---
import { AsYouType, isValidPhoneNumber, type CountryCode } from 'libphonenumber-js';

// --- Custom Components ---
import { AddressSelector, type SelectedAddressResult } from "../../shared/components/AddressSelector";
import { GoogleAddressInput, type GoogleAddressResult } from "../../shared/components/GoogleAddressInput";
import { AddPaymentMethodDialog } from "./AddPaymentMethodDialog";
import { PaymentSelector } from './PaymentSelector';
import { TransportSelector } from "./TransportSelector";

// --- Hooks ---
import { useDelivery } from "../../shared/hooks/useDelivery";
import { useOffers } from "../../user/hooks/useOffers";
import { useWallet } from "../hooks/useWallet";

import type { DeliveryRequest } from "../../../App";
import type { PaymentMethod } from '../hooks/usePaymentMethods';

// --- Types ---
type PackageRequestFormProps = {
  onSubmit?: (request: DeliveryRequest) => void;
  onBack?: () => void;
  userId?: string;
};

const DRAFT_KEY = 'portal_package_draft';
type TransportMode = "bike" | "small-car" | "car" | "suv" | "van" | "mini-truck" | "truck" | "";

export function PackageRequestForm({ onSubmit, onBack, userId }: PackageRequestFormProps) {
  const navigate = useNavigate(); 
  const { balance, deductFunds, getFormattedBalance } = useWallet();
  const { createSocketOrder } = useDelivery('user');

  // --- Promo / Offers Hook ---
  const { validateCode, recordUsage, lastCopiedCode, offers: allOffers, usage } = useOffers();
  const [isPromoListOpen, setIsPromoListOpen] = useState(false);

  const initialFormState = {
    pickupAddress: "", pickupName: "", pickupPhone: "", pickupLat: 0, pickupLng: 0,
    dropoffAddress: "", dropoffName: "", dropoffPhone: "", dropoffLat: 0, dropoffLng: 0,
    packageDescription: "", packageWeight: "", packageSize: "", packageValue: "",
    isScheduled: false, scheduledDate: "", scheduledTime: ""
  };

  const [formData, setFormData] = useState(initialFormState);
  
  // --- Country Codes for Phone Formatting ---
  const [pickupCountry, setPickupCountry] = useState<CountryCode>('US');
  const [dropoffCountry, setDropoffCountry] = useState<CountryCode>('US');

  // 1. DRAFT LOADING (On Mount)
  useEffect(() => {
    const savedDraft = localStorage.getItem(DRAFT_KEY);
    if (savedDraft) {
        try {
            const parsed = JSON.parse(savedDraft);
            setFormData(prev => ({ ...prev, ...parsed }));
            toast.info("Resumed your previous request.");
        } catch (e) {
            console.error("Failed to load draft");
        }
    }
  }, []);

  // 2. DRAFT SAVING (On Change)
  useEffect(() => {
    const timeoutId = setTimeout(() => {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(formData));
    }, 500); 
    return () => clearTimeout(timeoutId);
  }, [formData]);

  const [transportMode, setTransportMode] = useState<TransportMode>("");
  const [currentSection, setCurrentSection] = useState<"details" | "transport" | "confirm">("details");
  const [estimatedPrice, setEstimatedPrice] = useState<number>(0);
  const [distance, setDistance] = useState<number>(0);
  
  // Promo / Insurance State
  const [promoCode, setPromoCode] = useState<string>("");
  const [promoApplied, setPromoApplied] = useState<boolean>(false);
  const [discount, setDiscount] = useState<number>(0);
  const [needsInsurance, setNeedsInsurance] = useState<boolean>(false);
  const [insuranceCost, setInsuranceCost] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false); 
  
  // Payment State
  const [paymentSource, setPaymentSource] = useState<'wallet' | 'card'>('wallet'); 
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod | null>(null);
  const [isAddPaymentOpen, setIsAddPaymentOpen] = useState(false);
  
  // Calculations
  const totalPrice = Math.max(0, estimatedPrice + (needsInsurance ? insuranceCost : 0) - discount);
  const hasSufficientFunds = balance >= totalPrice;

  const handleInputChange = (field: string, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // --- SMART PHONE INPUT HANDLER ---
  const handlePhoneChange = (type: 'pickup' | 'dropoff', rawValue: string) => {
    const country = type === 'pickup' ? pickupCountry : dropoffCountry;
    const formatted = new AsYouType(country).input(rawValue);
    handleInputChange(`${type}Phone`, formatted);
  };

  const handleManualEntryRequest = () => {
    toast.info("Start typing in the address field to search Google Maps.");
  };

  // --- Helper to update state when Google Prediction is clicked ---
  const handleGoogleSelection = (type: 'pickup' | 'dropoff', result: GoogleAddressResult) => {
    handleInputChange(`${type}Address`, result.address);
    handleInputChange(`${type}Lat`, result.lat);
    handleInputChange(`${type}Lng`, result.lng);
    if (result.countryCode) {
        const code = result.countryCode as CountryCode;
        if(type === 'pickup') setPickupCountry(code);
        else setDropoffCountry(code);
    }
    toast.success(`${type === 'pickup' ? 'Pickup' : 'Dropoff'} location set!`);
  };

  // --- STRICT VALIDATION FOR STEP 1 ---
  const validateStepOne = () => {
    const missingFields: string[] = [];
    // Pickup
    if (!formData.pickupAddress || formData.pickupAddress.length < 5) missingFields.push("Pickup Address");
    if (!formData.pickupName) missingFields.push("Pickup Contact Name");
    if (!formData.pickupPhone) missingFields.push("Pickup Phone");
    else if (!isValidPhoneNumber(formData.pickupPhone, pickupCountry)) missingFields.push("Valid Pickup Phone");
    // Dropoff
    if (!formData.dropoffAddress || formData.dropoffAddress.length < 5) missingFields.push("Dropoff Address");
    if (!formData.dropoffName) missingFields.push("Recipient Name");
    if (!formData.dropoffPhone) missingFields.push("Recipient Phone");
    else if (!isValidPhoneNumber(formData.dropoffPhone, dropoffCountry)) missingFields.push("Valid Recipient Phone");
    // Package
    if (!formData.packageDescription) missingFields.push("Package Description");
    if (!formData.packageWeight) missingFields.push("Package Weight");
    if (!formData.packageSize) missingFields.push("Package Size");
    if (formData.packageValue === "") missingFields.push("Estimated Value");

    if (missingFields.length > 0) {
      toast.error(`Missing or Invalid: ${missingFields[0]}`, {
        description: `Please complete all fields correctly to continue.`,
        icon: <AlertCircle className="w-5 h-5 text-red-500" />
      });
      return false;
    }
    return true;
  };

  const calculatePrice = (mode: TransportMode, dist: number, weight: string) => {
    if (!mode) return 0;
    const baseRates: Record<string, number> = { bike: 5, "small-car": 8, car: 12, suv: 15, van: 18, "mini-truck": 22, truck: 25 };
    const distanceRates: Record<string, number> = { bike: 0.8, "small-car": 1.2, car: 1.5, suv: 1.8, van: 2, "mini-truck": 2.5, truck: 3 };
    const weightMultiplier = weight === "light" ? 1 : weight === "medium" ? 1.2 : 1.5;
    return Math.round(baseRates[mode] + dist * distanceRates[mode] * weightMultiplier);
  };

  const calculateInsurance = (value: string) => {
    const packageValue = parseFloat(value) || 0;
    return packageValue <= 100 ? 0 : packageValue <= 500 ? 2.99 : packageValue <= 1000 ? 5.99 : Math.round(packageValue * 0.01);
  };

  const validateAddress = (address: string) => {
    return address && address.trim().length >= 5;
  };

  const handleContinueToTransport = () => {
    if (!validateStepOne()) return;

    let simulatedDistance = 0;
    if (formData.pickupLat && formData.dropoffLat && formData.pickupLng && formData.dropoffLng) {
        const R = 6371; 
        const dLat = (formData.dropoffLat - formData.pickupLat) * Math.PI / 180;
        const dLon = (formData.dropoffLng - formData.pickupLng) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(formData.pickupLat * Math.PI / 180) * Math.cos(formData.dropoffLat * Math.PI / 180) *
                Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        simulatedDistance = Math.max(1, Math.round(R * c));
        toast.success(`Route calculated: ~${simulatedDistance} km`);
    } else {
        simulatedDistance = Math.floor(Math.random() * 15) + 2;
        toast.info("Using estimated distance.");
    }
    
    setDistance(simulatedDistance);
    setCurrentSection("transport");
  };

  const handleTransportSelect = (mode: TransportMode) => {
    setTransportMode(mode);
    const price = calculatePrice(mode, distance, formData.packageWeight);
    setEstimatedPrice(price);
    
    if (formData.packageValue) {
      const insurance = calculateInsurance(formData.packageValue);
      setInsuranceCost(insurance);
      if (insurance > 0) setNeedsInsurance(true);
    }
    
    if (balance >= price) {
        setPaymentSource('wallet');
    } else {
        setPaymentSource('card');
    }

    setCurrentSection("confirm");
  };

  // --- NEW PROMO HANDLERS ---
  const handleApplyPromo = () => {
    const result = validateCode(promoCode);
    if (!result.valid) {
        toast.error(result.msg);
        return;
    }
    const amount = Math.round((estimatedPrice * (result.discount || 0)) / 100);
    setDiscount(amount);
    setPromoApplied(true);
    toast.success(result.msg);
  };

  const handleRemovePromo = () => {
    setPromoCode("");
    setPromoApplied(false);
    setDiscount(0);
    toast.success("Promo removed");
  };

  const handleUseCopiedCode = () => {
    if (lastCopiedCode) {
        setPromoCode(lastCopiedCode);
        toast.info(`Pasted ${lastCopiedCode}`);
    }
  };

  // --- REFERRAL PROGRESS TRACKER HELPER ---
  const incrementReferralCount = async (currentUserId: string) => {
    try {
        // Find the referral record where I am the "referredUserId"
        const q = query(collection(db, 'referrals'), where('referredUserId', '==', currentUserId));
        const snapshot = await getDocs(q);

        if (!snapshot.empty) {
            const referralDoc = snapshot.docs[0];
            const currentCount = referralDoc.data().orderCount || 0;
            const newCount = currentCount + 1;
            const isAlreadyRewarded = referralDoc.data().rewarded;

            // 1. Update the count
            const updates: any = { orderCount: newCount };

            // 2. Check Goal (e.g., 10 orders)
            // If hit 10 AND not rewarded yet -> Trigger Reward
            if (newCount >= 10 && !isAlreadyRewarded) {
                 updates.status = 'rewarded';
                 updates.rewarded = true;
                 
                 // REWARD THE REFERRER (Add $10 to their wallet)
                 const referrerId = referralDoc.data().referrerId;
                 const referrerWalletRef = doc(db, 'users', referrerId, 'wallet', 'info');
                 
                 // Use set with merge to ensure doc exists
                 await setDoc(referrerWalletRef, { 
                     balance: increment(10), // Give $10
                     updatedAt: serverTimestamp()
                 }, { merge: true });
                 
                 console.log("Referral Bonus Awarded to", referrerId);
            }

            await updateDoc(doc(db, 'referrals', referralDoc.id), updates);
        }
    } catch (e) {
        console.error("Failed to update referral stats", e);
    }
  };

  // --- Validation ---
  const validateFormBeforeSubmit = () => {
    if (!transportMode) {
      toast.error("Please choose a transport option first.");
      return false;
    }
    if (!formData.pickupAddress || !formData.dropoffAddress || !formData.packageDescription) {
      toast.error("Please complete all required fields.");
      return false;
    }
    if (paymentSource === 'card' && !selectedPayment) {
      toast.error("Please select a payment method.");
      return false;
    }
    return true;
  };

  // --- Submit Handler ---
  const handleSubmit = async () => {
    if (!validateFormBeforeSubmit()) return;
    if (!transportMode) return toast.error("Choose transport first");
    if (paymentSource === 'card' && !selectedPayment) return toast.error("Please select a card.");
    if (paymentSource === 'wallet' && !hasSufficientFunds) return toast.error("Insufficient wallet balance.");

    setLoading(true);

    if (paymentSource === 'wallet') {
        const success = await deductFunds(totalPrice, `Payment for delivery to ${formData.dropoffAddress}`);
        if (!success) {
            setLoading(false);
            return;
        }
    }

    // Record usage of promo code if applied
    if (promoApplied) {
        recordUsage(promoCode);
    }

    // Ensure we have a user ID
    const currentUserId = userId || auth.currentUser?.uid;
    if (!currentUserId) {
        toast.error("You must be logged in to place an order.");
        setLoading(false);
        return;
    }
    
    const payload = {
      pickupAddress: formData.pickupAddress || "",
      pickupName: formData.pickupName || "",
      pickupPhone: formData.pickupPhone || "",
      dropoffAddress: formData.dropoffAddress || "",
      dropoffName: formData.dropoffName || "",
      dropoffPhone: formData.dropoffPhone || "",
      packageDescription: formData.packageDescription || "",
      packageWeight: formData.packageWeight || "light",
      packageSize: formData.packageSize || "small",
      packageValue: formData.packageValue || "0",
      transportMode: transportMode,
      estimatedPrice: Number(estimatedPrice) || 0,
      distance: Number(distance) || 0,
      userId: currentUserId,
      status: "pending",
      paymentMethodId: paymentSource === 'card' ? (selectedPayment?.id || 'CARD') : 'WALLET_BALANCE',
      createdAt: serverTimestamp(),
      promoCode: promoApplied ? promoCode : null,
      discount: Number(discount) || 0,
      needsInsurance: Boolean(needsInsurance),
      insuranceCost: Number(insuranceCost) || 0,
      pickupLat: formData.pickupLat,
      pickupLng: formData.pickupLng,
      dropoffLat: formData.dropoffLat,
      dropoffLng: formData.dropoffLng,
    };

    console.log("Attempting to submit payload:", payload);

    try {
      const colRef = collection(db, "packageRequests");
      const docRef = await addDoc(colRef, payload);
      
      // ✅ Update Referral Stats
      await incrementReferralCount(currentUserId);

      try {
          const socketPayload = {
            id: docRef.id,
            orderId: `#ORD-${docRef.id.slice(0, 4).toUpperCase()}`,
            customerId: payload.userId,
            customerName: payload.pickupName,
            pickupLocation: payload.pickupAddress,
            dropoffLocation: payload.dropoffAddress,
            price: payload.estimatedPrice,
            status: 'pending',
            packageSize: payload.packageSize,
            distance: payload.distance
          };
          createSocketOrder(socketPayload);
      } catch (socketErr) {
          console.error("Socket failed, but DB saved:", socketErr);
      }

      localStorage.removeItem(DRAFT_KEY);
      setFormData(initialFormState);
      toast.success("Request submitted — finding a driver...");
      
      navigate(`/find-driver/${docRef.id}`);
      
    } catch (err: any) {
      console.error("FULL ERROR DETAILS:", err);
      toast.error(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Back Button */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
          <Button variant="ghost" onClick={() => (onBack ? onBack() : navigate("/"))} className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </motion.div>

        {/* Progress Bar */}
        <motion.div layout className="mb-8">
          <div className="flex items-center justify-between">
            {/* Step 1 */}
            <div className={`flex-1 ${currentSection === "details" ? "text-blue-600" : "text-muted-foreground"}`}>
              <div className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentSection === "details" ? "bg-blue-600 text-white" : "bg-muted"}`}>1</div>
                <span className="ml-2">Package Details</span>
              </div>
            </div>
            <div className="flex-1 h-1 bg-muted mx-2"><div className={`h-full ${currentSection !== "details" ? "bg-blue-600" : "bg-muted"}`} /></div>
            {/* Step 2 */}
            <div className={`flex-1 ${currentSection === "transport" ? "text-blue-600" : "text-muted-foreground"}`}>
              <div className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentSection === "transport" ? "bg-blue-600 text-white" : "bg-muted"}`}>2</div>
                <span className="ml-2">Transport</span>
              </div>
            </div>
            <div className="flex-1 h-1 bg-muted mx-2"><div className={`h-full ${currentSection === "confirm" ? "bg-blue-600" : "bg-muted"}`} /></div>
            {/* Step 3 */}
            <div className={`flex-1 ${currentSection === "confirm" ? "text-blue-600" : "text-muted-foreground"}`}>
              <div className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentSection === "confirm" ? "bg-blue-600 text-white" : "bg-muted"}`}>3</div>
                <span className="ml-2">Confirm</span>
              </div>
            </div>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {/* ====== DETAILS ====== */}
          {currentSection === "details" && (
            <motion.div key="details" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }} className="space-y-6">
              
              {/* Pickup Card */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2"><MapPin className="w-5 h-5" />Pickup Information</CardTitle>
                    <AddressSelector
                      label="Use Saved Address"
                      onManualEntry={handleManualEntryRequest}
                      onSelectAddress={(res: SelectedAddressResult) => {
                        handleInputChange('pickupAddress', res.address);
                            if (res.name) handleInputChange('pickupName', res.name);
                            if (res.phone) handleInputChange('pickupPhone', res.phone);
                            handleInputChange('pickupLat', res.lat);
                            handleInputChange('pickupLng', res.lng);
                            toast.success(`Autofilled Pickup: ${res.label}`);
                      }}
                    />
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="pickupAddress">Pickup Address *</Label>
                    
                    {/* --- REPLACED WITH GOOGLE INPUT --- */}
                    <GoogleAddressInput 
                        id="pickupAddress"
                        name="pickupAddress"
                        placeholder="Start typing pickup address..."
                        defaultValue={formData.pickupAddress}
                        className="rounded-xl h-11"
                        required
                        // 1. Updates text while typing
                        onInputChange={(val) => handleInputChange("pickupAddress", val)}
                        // 2. Updates full data when clicked
                        onAddressSelect={(res) => handleGoogleSelection('pickup', res)}
                    />

                    <p className="text-xs text-gray-500 mt-1">
                      Enter a complete address including street, city, state, and ZIP code for accurate delivery.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="pickupName">Contact Name *</Label>
                      <Input id="pickupName" placeholder="John Doe" value={formData.pickupName} onChange={(e) => handleInputChange("pickupName", e.target.value)} required />
                    </div>
                    <div>
                      <Label htmlFor="pickupPhone">Phone Number *</Label>
                      <Input id="pickupPhone" placeholder="(555) 123-4567" value={formData.pickupPhone} onChange={(e) => handleInputChange("pickupPhone", e.target.value)} required />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Dropoff Card */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2"><MapPin className="w-5 h-5" />Dropoff Information</CardTitle>
                    <AddressSelector
                      label="Use Saved Address"
                      onManualEntry={handleManualEntryRequest}
                      onSelectAddress={(res: SelectedAddressResult) => {
                        handleInputChange('dropoffAddress', res.address);
                            if (res.name) handleInputChange('dropoffName', res.name);
                            if (res.phone) handleInputChange('dropoffPhone', res.phone);
                            handleInputChange('dropoffLat', res.lat);
                            handleInputChange('dropoffLng', res.lng);
                            toast.success(`Autofilled Dropoff: ${res.label}`);
                      }}
                    />
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="dropoffAddress">Dropoff Address *</Label>
                    
                     {/* --- REPLACED WITH GOOGLE INPUT --- */}
                     <GoogleAddressInput 
                        id="dropoffAddress"
                        name="dropoffAddress"
                        placeholder="Start typing dropoff address..."
                        defaultValue={formData.dropoffAddress}
                        className="rounded-xl h-11"
                        required
                        // 1. Updates text while typing
                        onInputChange={(val) => handleInputChange("dropoffAddress", val)}
                        // 2. Updates full data when clicked
                        onAddressSelect={(res) => handleGoogleSelection('dropoff', res)}
                    />

                    <p className="text-xs text-gray-900 mt-1">
                      Enter a complete address including street, city, state, and ZIP code for accurate delivery.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="dropoffName">Recipient Name *</Label>
                      <Input id="dropoffName" placeholder="Jane Smith" value={formData.dropoffName} onChange={(e) => handleInputChange("dropoffName", e.target.value)} required />
                    </div>
                    <div>
                      <Label htmlFor="dropoffPhone">Phone Number *</Label>
                      <Input id="dropoffPhone" placeholder="(555) 987-6543" value={formData.dropoffPhone} onChange={(e) => handleInputChange("dropoffPhone", e.target.value)} required />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Package Card */}
              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2"><PackageIcon className="w-5 h-5" />Package Details</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="packageDescription">What are you sending? *</Label>
                    <Textarea id="packageDescription" placeholder="e.g., Documents, electronics, clothing..." value={formData.packageDescription} onChange={(e) => handleInputChange("packageDescription", e.target.value)} rows={3} required />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="packageWeight">Weight *</Label>
                      <Select value={formData.packageWeight} onValueChange={(value) => handleInputChange("packageWeight", value)}>
                        <SelectTrigger id="packageWeight">
                          <SelectValue placeholder="Select weight" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="light">Light (under 5 lbs)</SelectItem>
                          <SelectItem value="medium">Medium (5-20 lbs)</SelectItem>
                          <SelectItem value="heavy">Heavy (over 20 lbs)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="packageSize">Size *</Label>
                      <Select value={formData.packageSize} onValueChange={(value) => handleInputChange("packageSize", value)}>
                        <SelectTrigger id="packageSize">
                          <SelectValue placeholder="Select size" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="small">Small (envelope/small box)</SelectItem>
                          <SelectItem value="medium">Medium (standard box)</SelectItem>
                          <SelectItem value="large">Large (large box/bag)</SelectItem>
                          <SelectItem value="xlarge">Extra Large (multiple boxes)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="packageValue">Estimated Value (optional)</Label>
                    <Input id="packageValue" type="number" placeholder="$0" value={formData.packageValue} onChange={(e) => {
                      handleInputChange("packageValue", e.target.value);
                      const ins = calculateInsurance(e.target.value);
                      setInsuranceCost(ins);
                    }} />
                    <p className="text-sm text-muted-foreground mt-1">For insurance purposes. Items over $100 may require additional insurance.</p>
                    {formData.packageValue && parseFloat(formData.packageValue) > 100 && (
                      <div className="mt-2 p-3 bg-blue-600 border border-blue-600 rounded text-sm">
                        <p className="text-blue-900">💡 Insurance recommended: ${insuranceCost.toFixed(2)}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Button size="lg" className="w-full" onClick={handleContinueToTransport} disabled={!formData.pickupAddress || !formData.dropoffAddress || !formData.packageDescription || !formData.packageWeight || !formData.packageSize}>
                Continue to Transport Selection
              </Button>
            </motion.div>
          )}

          {/* ====== TRANSPORT (Identical) ====== */}
          {currentSection === "transport" && (
            <motion.div key="transport" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
              <TransportSelector packageSize={formData.packageSize} packageWeight={formData.packageWeight} distance={distance} onSelect={handleTransportSelect} onBack={() => setCurrentSection("details")} />
            </motion.div>
          )}

          {/* ====== CONFIRM (Merged) ====== */}
          {currentSection === "confirm" && (
            <motion.div key="confirm" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }} className="space-y-6">
              <Card>
                <CardHeader><CardTitle>Review Your Request</CardTitle></CardHeader>
                <CardContent className="space-y-6">
                  {/* Review Details */}
                  <div>
                    <h3 className="mb-2">Pickup</h3>
                    <p className="text-muted-foreground">{formData.pickupAddress}</p>
                    <p className="text-sm text-muted-foreground/70">{formData.pickupName} - {formData.pickupPhone}</p>
                  </div>
                  <div>
                    <h3 className="mb-2">Dropoff</h3>
                    <p className="text-muted-foreground">{formData.dropoffAddress}</p>
                    <p className="text-sm text-muted-foreground/70">{formData.dropoffName} - {formData.dropoffPhone}</p>
                  </div>
                  <div>
                    <h3 className="mb-2">Package</h3>
                    <p className="text-muted-foreground">{formData.packageDescription}</p>
                    <p className="text-sm text-muted-foreground/70">Weight: {formData.packageWeight} | Size: {formData.packageSize}{formData.packageValue ? ` | Value: $${formData.packageValue}` : ""}</p>
                  </div>
                  <div>
                    <h3 className="mb-2">Transport</h3>
                    <p className="text-muted-foreground capitalize">{transportMode.replace("-", " ")}</p>
                    <p className="text-sm text-muted-foreground/70">Distance: ~{distance} km</p>
                  </div>

                  {/* Payment Section */}
                  <div className="border-t pt-4">
                    <Label className="text-lg font-semibold mb-3 block">Payment Method</Label>
                    
                    <Tabs value={paymentSource} onValueChange={(v) => setPaymentSource(v as 'wallet' | 'card')} className="w-full">
                      <TabsList className="grid w-full grid-cols-2 mb-4">
                        <TabsTrigger value="wallet" className="flex items-center gap-2">
                            <Wallet className="w-4 h-4" /> 
                            Wallet Balance
                        </TabsTrigger>
                        <TabsTrigger value="card" className="flex items-center gap-2">
                            <CreditCard className="w-4 h-4" /> 
                            Card / Pay Later
                        </TabsTrigger>
                      </TabsList>

                      {/* 1. WALLET TAB */}
                      <TabsContent value="wallet" className="space-y-4">
                        <div className={`p-4 rounded-lg border-2 transition-all ${paymentSource === 'wallet' ? 'border-blue-500 bg-blue-50/50' : 'border-border'}`}>
                            <div className="flex justify-between items-center mb-2">
                                <span className="font-medium flex items-center gap-2">
                                    <Wallet className="w-5 h-5 text-blue-600" />
                                    Current Balance
                                </span>
                                <span className="text-xl font-bold">{getFormattedBalance()}</span>
                            </div>
                            
                            <div className="flex justify-between text-sm mt-2 pt-2 border-t border-blue-200">
                                <span>Order Total:</span>
                                <span className="font-bold">-${totalPrice.toFixed(2)}</span>
                            </div>

                            {hasSufficientFunds ? (
                                <div className="mt-3 flex items-center gap-2 text-green-600 text-sm font-medium bg-green-50 p-2 rounded">
                                    <PlusCircle className="w-4 h-4" />
                                    Enough balance available.
                                </div>
                            ) : (
                                <div className="mt-3">
                                    <div className="flex items-center gap-2 text-red-600 text-sm font-medium bg-red-50 p-2 rounded mb-3">
                                        <PlusCircle className="w-4 h-4" />
                                        Insufficient funds. Need ${ (totalPrice - balance).toFixed(2) } more.
                                    </div>
                                    <Button 
                                        variant="outline" 
                                        size="sm" 
                                        className="w-full border-blue-200 hover:bg-blue-50 text-blue-600"
                                        onClick={() => navigate('/wallet')} 
                                    >
                                        Load Funds to Wallet
                                    </Button>
                                </div>
                            )}
                        </div>
                      </TabsContent>

                      {/* 2. CARD TAB */}
                      <TabsContent value="card" className="space-y-4">
                        <PaymentSelector
                            onSelectPayment={setSelectedPayment}
                            selectedId={selectedPayment?.id}
                            onAddNew={() => setIsAddPaymentOpen(true)}
                        />
                        <p className="text-xs text-muted-foreground mt-2">
                            Secure payment processing via Stripe.
                        </p>
                      </TabsContent>
                    </Tabs>
                  </div>

                  {/* Insurance Toggle */}
                  {insuranceCost > 0 && (
                      <div className="mb-4 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold text-sm">Add Insurance Protection</h4>
                            <p className="text-xs text-muted-foreground">Cover package (valued at ${formData.packageValue})</p>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <span className="text-sm font-bold">${insuranceCost.toFixed(2)}</span>
                            <div className="flex items-center space-x-2">
                                <Label htmlFor="insurance-mode" className="text-xs cursor-pointer">Add</Label>
                                <input 
                                    id="insurance-mode"
                                    type="checkbox" 
                                    checked={needsInsurance} 
                                    onChange={(e) => setNeedsInsurance(e.target.checked)} 
                                    className="w-4 h-4 rounded border-gray-300 text-blue-600" 
                                />
                            </div>
                          </div>
                        </div>
                      </div>
                  )}

                  {/* Promo Code */}
                  <div className="mb-4 pt-4 border-t">
                        <div className="flex justify-between items-center mb-1">
                            <Label htmlFor="promoCode" className="text-xs uppercase font-bold text-muted-foreground">Promo Code</Label>
                            
                            {/* View All Offers Modal Trigger */}
                            <Dialog open={isPromoListOpen} onOpenChange={setIsPromoListOpen}>
                                <DialogTrigger asChild>
                                    <Button variant="link" className="h-auto p-0 text-xs text-blue-600">
                                        View Available Offers
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
                                    <DialogHeader><DialogTitle>Your Offers</DialogTitle></DialogHeader>
                                    <div className="space-y-3 mt-2">
                                        {allOffers.map(offer => {
                                            const used = usage[offer.code] || 0;
                                            const isMaxed = used >= offer.maxUses;
                                            return (
                                                <div key={offer.id} className={`p-3 border rounded-lg flex justify-between items-center ${isMaxed ? 'opacity-50 bg-gray-50' : 'hover:border-blue-300 cursor-pointer'}`}
                                                    onClick={() => {
                                                        if(!isMaxed) {
                                                            setPromoCode(offer.code);
                                                            setIsPromoListOpen(false);
                                                        }
                                                    }}
                                                >
                                                    <div>
                                                        <p className="font-bold text-sm">{offer.code}</p>
                                                        <p className="text-xs text-muted-foreground">{offer.description}</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <span className="text-xs font-bold block">{offer.discountPercent}% OFF</span>
                                                        <span className="text-[10px] text-muted-foreground">{used}/{offer.maxUses} uses</span>
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </DialogContent>
                            </Dialog>
                        </div>

                        <div className="flex gap-2 relative">
                            <Input 
                                id="promoCode" 
                                placeholder="ENTER CODE" 
                                value={promoCode} 
                                onChange={(e) => setPromoCode(e.target.value.toUpperCase())} 
                                disabled={promoApplied} 
                                className="uppercase" 
                            />
                            {promoApplied ? (
                                <Button variant="outline" onClick={handleRemovePromo}>Remove</Button>
                            ) : (
                                <Button variant="default" onClick={handleApplyPromo} disabled={!promoCode}>Apply</Button>
                            )}
                        </div>

                        {/* Smart Suggestion: "Paste Copied Code" */}
                        {!promoApplied && !promoCode && lastCopiedCode && (
                            <motion.div 
                                initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
                                className="mt-2"
                            >
                                <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="text-xs text-blue-600 bg-blue-50 hover:bg-blue-100 w-full justify-start h-8"
                                    onClick={handleUseCopiedCode}
                                >
                                    <Gift className="w-3 h-3 mr-2" />
                                    Tap to apply copied code: <strong>{lastCopiedCode}</strong>
                                </Button>
                            </motion.div>
                        )}

                        {promoApplied && <p className="text-xs text-green-600 mt-1 flex items-center"><Check className="w-3 h-3 mr-1"/> Code applied! You saved ${discount}</p>}
                    </div>
                   
                   {/* Total Calculation Display */}
                   <div className="bg-muted/30 p-4 rounded-lg space-y-2">
                       <div className="flex justify-between text-sm"><span>Base Fare</span><span>${estimatedPrice.toFixed(2)}</span></div>
                       {needsInsurance && <div className="flex justify-between text-sm"><span>Insurance</span><span>${insuranceCost.toFixed(2)}</span></div>}
                       {promoApplied && <div className="flex justify-between text-sm text-green-600"><span>Discount</span><span>-${discount.toFixed(2)}</span></div>}
                       <div className="flex justify-between font-bold text-lg pt-2 border-t"><span>Total</span><span>${totalPrice.toFixed(2)}</span></div>
                   </div>
                </CardContent>
               </Card>
               <div className="flex gap-4">
                  <Button variant="outline" className="flex-1" onClick={() => setCurrentSection("transport")}>Back</Button>
                  <Button size="lg" className="flex-1" onClick={handleSubmit} disabled={loading}>{loading ? "Processing..." : "Confirm Order"}</Button>
               </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <AddPaymentMethodDialog open={isAddPaymentOpen} onOpenChange={setIsAddPaymentOpen} userId={userId} onSuccess={() => toast.success("Card added!")} />
    </div>
  );
}

export default PackageRequestForm;