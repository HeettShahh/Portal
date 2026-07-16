import { useState, useEffect } from 'react';
import { Card, CardContent } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Progress } from '../../../components/ui/progress';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Check, X } from 'lucide-react';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';

// Sub-components
import { AddressSelector } from './package-flow/AddressSelector';
import { VisualPackageBuilder, PackageDetails } from './package-flow/VisualPackageBuilder';
import { DeliveryScheduler, ScheduleDetails } from './package-flow/DeliveryScheduler';
import { DynamicPricingDisplay } from './package-flow/DynamicPricingDisplay';
import { EnhancedRequestReview } from './package-flow/EnhancedRequestReview';

// Hooks & Types
import { SavedAddress } from '../hooks/useSavedAddresses';
import { PriceBreakdown, usePricingEngine } from '../hooks/usePricingEngine';

export type DeliveryRequestUI = {
  pickupAddress: SavedAddress;
  dropoffAddress: SavedAddress;
  packageDetails: PackageDetails;
  schedule: ScheduleDetails;
  pricing: PriceBreakdown;
};

type Props = {
  onSubmit: (request: DeliveryRequestUI) => void;
  onCancel: () => void;
};

type Step = 'pickup' | 'dropoff' | 'package' | 'pricing' | 'schedule' | 'review';

const STEPS: { id: Step; label: string; description: string }[] = [
  { id: 'pickup', label: 'Pickup', description: 'Where to pick up?' },
  { id: 'dropoff', label: 'Dropoff', description: 'Where to deliver?' },
  { id: 'package', label: 'Package', description: 'What are we delivering?' },
  { id: 'pricing', label: 'Pricing', description: 'Review costs' },
  { id: 'schedule', label: 'Schedule', description: 'When to deliver?' },
  { id: 'review', label: 'Review', description: 'Confirm details' }
];

// --- INTERNAL COMPONENT: MANUAL ENTRY MODAL ---
function ManualAddressModal({ 
  isOpen, 
  onClose, 
  onSave, 
  title 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onSave: (addr: SavedAddress) => void; 
  title: string; 
}) {
  const [form, setForm] = useState({
    street: '',
    city: '',
    state: '',
    zip: '',
    contactName: '',
    contactPhone: ''
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // FIX: Type casting to avoid strict type errors for now
    const manualAddress = {
      id: `manual_${Date.now()}`,
      label: 'Manual Entry',
      street: form.street,
      city: form.city,
      state: form.state,
      zipCode: form.zip, // Use zipCode to match SavedAddress type
      formattedAddress: `${form.street}, ${form.city}, ${form.state} ${form.zip}`,
      lat: 0, 
      lng: 0,
      contactName: form.contactName,
      contactPhone: form.contactPhone
    } as unknown as SavedAddress;

    onSave(manualAddress);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-gray-900 border border-gray-800 text-white w-full max-w-md rounded-xl shadow-2xl overflow-hidden"
      >
        <div className="flex justify-between items-center p-4 border-b border-gray-800">
          <h3 className="font-semibold text-lg">{title}</h3>
          <Button variant="ghost" size="icon" onClick={onClose} className="hover:bg-gray-800 rounded-full">
            <X className="w-5 h-5" />
          </Button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div className="space-y-2">
            <Label>Street Address</Label>
            <Input 
              required 
              placeholder="123 Main St"
              className="bg-gray-800 border-gray-700 text-white"
              value={form.street}
              onChange={e => setForm({...form, street: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>City</Label>
              <Input 
                required 
                placeholder="New York"
                className="bg-gray-800 border-gray-700 text-white"
                value={form.city}
                onChange={e => setForm({...form, city: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label>ZIP Code</Label>
              <Input 
                required 
                placeholder="10001"
                className="bg-gray-800 border-gray-700 text-white"
                value={form.zip}
                onChange={e => setForm({...form, zip: e.target.value})}
              />
            </div>
          </div>
          
          <div className="space-y-2">
             <Label>State</Label>
             <Input 
                required 
                placeholder="NY"
                className="bg-gray-800 border-gray-700 text-white"
                value={form.state}
                onChange={e => setForm({...form, state: e.target.value})}
              />
          </div>

          <div className="border-t border-gray-800 pt-4 mt-4 grid grid-cols-2 gap-4">
             <div className="space-y-2">
              <Label>Contact Name</Label>
              <Input 
                required 
                placeholder="John Doe"
                className="bg-gray-800 border-gray-700 text-white"
                value={form.contactName}
                onChange={e => setForm({...form, contactName: e.target.value})}
              />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input 
                required 
                placeholder="(555) 123-4567"
                className="bg-gray-800 border-gray-700 text-white"
                value={form.contactPhone}
                onChange={e => setForm({...form, contactPhone: e.target.value})}
              />
            </div>
          </div>

          <div className="pt-4">
            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white">
              Confirm Address
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

export function EnhancedPackageRequest({ onSubmit, onCancel }: Props) {
  const [currentStep, setCurrentStep] = useState<Step>('pickup');
  
  // --- Form State ---
  const [pickupAddress, setPickupAddress] = useState<SavedAddress | null>(null);
  const [dropoffAddress, setDropoffAddress] = useState<SavedAddress | null>(null);
  const [packageDetails, setPackageDetails] = useState<PackageDetails | null>(null);
  const [schedule, setSchedule] = useState<ScheduleDetails | null>(null);
  const [pricing, setPricing] = useState<PriceBreakdown | null>(null);

  // Manual Entry State
  const [isManualEntryOpen, setIsManualEntryOpen] = useState(false);
  const [manualEntryType, setManualEntryType] = useState<'pickup' | 'dropoff'>('pickup');

  // Pricing Engine
  const { calculatePrice } = usePricingEngine();

  const currentStepIndex = STEPS.findIndex(s => s.id === currentStep);
  const progress = ((currentStepIndex + 1) / STEPS.length) * 100;

  // --- Handlers ---
  const handlePickupSelected = (address: SavedAddress) => {
    setPickupAddress(address);
    setCurrentStep('dropoff');
  };

  const handleDropoffSelected = (address: SavedAddress) => {
    setDropoffAddress(address);
    setCurrentStep('package');
  };

  const handleManualEntryRequest = (type: 'pickup' | 'dropoff') => {
    setManualEntryType(type);
    setIsManualEntryOpen(true);
  };

  const handleManualEntrySave = (address: SavedAddress) => {
    if (manualEntryType === 'pickup') {
      handlePickupSelected(address);
    } else {
      handleDropoffSelected(address);
    }
  };

  const handlePackageComplete = (details: PackageDetails) => {
    setPackageDetails(details);
    setCurrentStep('pricing');
  };

  useEffect(() => {
    const updatePrice = async () => {
      if (pickupAddress && dropoffAddress && packageDetails) {
         const price = await calculatePrice(
           {
             packageSize: packageDetails.size,
             vehicleType: packageDetails.vehicleType,
             isUrgent: packageDetails.isUrgent,
             isScheduled: !!schedule,
             insuranceLevel: 'basic',
             distance: 0,
           },
           pickupAddress,
           dropoffAddress
         );
         setPricing(price);
      }
    };

    if (currentStep === 'pricing') {
      updatePrice();
    }
  }, [currentStep, pickupAddress, dropoffAddress, packageDetails, calculatePrice, schedule]);

  const handleScheduleComplete = (scheduleDetails: ScheduleDetails) => {
    setSchedule(scheduleDetails);
    setCurrentStep('review');
  };

  const handleFinalSubmit = () => {
    if (pickupAddress && dropoffAddress && packageDetails && schedule && pricing) {
      onSubmit({ pickupAddress, dropoffAddress, packageDetails, schedule, pricing });
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStep(STEPS[currentStepIndex - 1].id);
    } else {
      onCancel();
    }
  };

  const handleEditSection = (section: 'pickup' | 'dropoff' | 'package' | 'schedule') => {
    setCurrentStep(section);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-4xl mx-auto">
        
        {/* MANUAL ENTRY MODAL */}
        <ManualAddressModal 
          isOpen={isManualEntryOpen}
          onClose={() => setIsManualEntryOpen(false)}
          onSave={handleManualEntrySave}
          title={manualEntryType === 'pickup' ? "Enter Pickup Address" : "Enter Dropoff Address"}
        />

        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              onClick={handleBack}
              className="gap-2 pl-0 hover:bg-transparent text-slate-300 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </Button>
            <Button variant="ghost" onClick={onCancel} className="text-red-500 hover:text-red-600 hover:bg-red-50">
              Cancel
            </Button>
          </div>

          {/* Progress Bar & Step Indicator from File 2 */}
          <Card className="mb-4 bg-gray-900 border-gray-800">
            <CardContent className="p-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm text-slate-300">
                  <span className="font-semibold">{STEPS[currentStepIndex].label}</span>
                  <span className="text-muted-foreground">
                    Step {currentStepIndex + 1} of {STEPS.length}
                  </span>
                </div>
                <Progress value={progress} className="h-2 bg-gray-800" />
                <p className="text-sm text-slate-500">
                  {STEPS[currentStepIndex].description}
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="flex items-center justify-between mb-6 px-2">
            {STEPS.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                    index < currentStepIndex
                      ? 'bg-green-600 text-white'
                      : index === currentStepIndex
                      ? 'bg-purple-600 text-white ring-4 ring-purple-900'
                      : 'bg-gray-800 text-gray-500'
                  }`}
                >
                  {index < currentStepIndex ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    index + 1
                  )}
                </div>
                {index < STEPS.length - 1 && (
                  <div
                    className={`h-1 w-8 sm:w-12 ml-2 transition-all ${
                      index < currentStepIndex
                        ? 'bg-green-600'
                        : 'bg-gray-800'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Dynamic Content Area */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {currentStep === 'pickup' && (
              <Card className="bg-gray-900 border-gray-800">
                <CardContent className="p-6">
                  <AddressSelector 
                     type="pickup"
                     onSelect={handlePickupSelected}
                     onManualEntry={() => handleManualEntryRequest('pickup')} 
                     selectedAddress={pickupAddress}
                  />
                </CardContent>
              </Card>
            )}

            {currentStep === 'dropoff' && (
              <Card className="bg-gray-900 border-gray-800">
                <CardContent className="p-6">
                  <AddressSelector 
                     type="dropoff"
                     onSelect={handleDropoffSelected}
                     onManualEntry={() => handleManualEntryRequest('dropoff')} 
                     selectedAddress={dropoffAddress}
                  />
                </CardContent>
              </Card>
            )}

            {currentStep === 'package' && (
              <VisualPackageBuilder 
                initialDetails={packageDetails} 
                onComplete={handlePackageComplete} 
              />
            )}

            {currentStep === 'pricing' && pricing && (
              <DynamicPricingDisplay 
                pricing={pricing}
                onContinue={() => setCurrentStep('schedule')}
              />
            )}

            {currentStep === 'schedule' && (
              <DeliveryScheduler 
                initialSchedule={schedule || undefined}
                onComplete={handleScheduleComplete} 
              />
            )}

            {currentStep === 'review' && pickupAddress && dropoffAddress && packageDetails && schedule && pricing && (
              <EnhancedRequestReview 
                data={{ pickupAddress, dropoffAddress, packageDetails, schedule, pricing }}
                onEdit={handleEditSection}
                onConfirm={handleFinalSubmit}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}