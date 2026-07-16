import { motion } from 'framer-motion';
import {
  AlertCircle,
  Bike, Car,
  DollarSign,
  FileText,
  Package,
  Shield,
  Truck,
  Truck as Van,
  Weight,
  Zap
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../components/ui/card';
import { Input } from '../../../../components/ui/input';
import { Label } from '../../../../components/ui/label';
import { Switch } from '../../../../components/ui/switch';
import { Textarea } from '../../../../components/ui/textarea';

// --- TYPES (Matching your project structure) ---
export type PackageSize = 'small' | 'medium' | 'large' | 'xlarge';
export type VehicleType = 'bike' | 'car' | 'van' | 'truck';

export type PackageDetails = {
  size: PackageSize;
  weight: string;
  description: string;
  vehicleType: VehicleType;
  isUrgent: boolean;
  isFragile: boolean;
  requiresSignature: boolean;
  category: string;
  value: string; // Crucial for insurance logic
  specialInstructions?: string;
};

// --- CONSTANTS ---
const PACKAGE_SIZES = [
  {
    id: 'small' as PackageSize,
    name: 'Small',
    dimensions: '< 12" x 12"',
    weightLimit: 'Up to 5 lbs',
    examples: 'Documents, keys, phone',
    icon: '📦',
    vehicle: 'bike' as VehicleType,
    color: 'bg-blue-100 dark:bg-blue-900/20 border-blue-500'
  },
  {
    id: 'medium' as PackageSize,
    name: 'Medium',
    dimensions: '< 18" x 18"',
    weightLimit: 'Up to 20 lbs',
    examples: 'Shoebox, laptop, books',
    icon: '📦📦',
    vehicle: 'car' as VehicleType,
    color: 'bg-purple-100 dark:bg-purple-900/20 border-purple-500'
  },
  {
    id: 'large' as PackageSize,
    name: 'Large',
    dimensions: '< 36" x 24"',
    weightLimit: 'Up to 50 lbs',
    examples: 'Monitor, suitcase, printer',
    icon: '📦📦📦',
    vehicle: 'van' as VehicleType,
    color: 'bg-orange-100 dark:bg-orange-900/20 border-orange-500'
  },
  {
    id: 'xlarge' as PackageSize,
    name: 'Extra Large',
    dimensions: '> 48"',
    weightLimit: 'Up to 100 lbs',
    examples: 'Furniture, TV, appliances',
    icon: '📦📦📦📦',
    vehicle: 'truck' as VehicleType,
    color: 'bg-red-100 dark:bg-red-900/20 border-red-500'
  }
];

const VEHICLE_TYPES = [
  { id: 'bike', name: 'Bike', icon: Bike, desc: 'Fast & eco-friendly' },
  { id: 'car', name: 'Car', icon: Car, desc: 'Most popular' },
  { id: 'van', name: 'Van', icon: Van, desc: 'Large items' },
  { id: 'truck', name: 'Truck', icon: Truck, desc: 'Extra large capacity' }
];

const CATEGORIES = [
  'Documents', 'Electronics', 'Clothing', 'Food', 'Gifts', 'Furniture', 'Other'
];

type Props = {
  initialDetails: PackageDetails | null;
  onComplete: (details: PackageDetails) => void;
};

export function VisualPackageBuilder({ initialDetails, onComplete }: Props) {
  // State Initialization
  const [size, setSize] = useState<PackageSize>(initialDetails?.size || 'medium');
  const [vehicle, setVehicle] = useState<VehicleType>(initialDetails?.vehicleType || 'car');
  const [weight, setWeight] = useState(initialDetails?.weight || '');
  const [description, setDescription] = useState(initialDetails?.description || '');
  const [category, setCategory] = useState(initialDetails?.category || '');
  const [value, setValue] = useState(initialDetails?.value || '');
  const [instructions, setInstructions] = useState(initialDetails?.specialInstructions || '');
  
  // Toggles
  const [isUrgent, setIsUrgent] = useState(initialDetails?.isUrgent || false);
  const [isFragile, setIsFragile] = useState(initialDetails?.isFragile || false);
  const [requiresSignature, setRequiresSignature] = useState(initialDetails?.requiresSignature || false);

  const handleSizeSelect = (selectedSize: PackageSize, defaultVehicle: VehicleType) => {
    setSize(selectedSize);
    setVehicle(defaultVehicle);
  };

  const handleSubmit = () => {
    onComplete({
      size,
      vehicleType: vehicle,
      weight,
      description,
      category,
      value,
      specialInstructions: instructions,
      isUrgent,
      isFragile,
      requiresSignature
    });
  };

  const isValid = description.trim().length > 0;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* 1. Package Size Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5 text-purple-600" />
            Package Size
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {PACKAGE_SIZES.map((s, index) => (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card
                  onClick={() => handleSizeSelect(s.id, s.vehicle)}
                  className={`cursor-pointer transition-all hover:scale-[1.02] ${
                    size === s.id 
                      ? `${s.color} border-2 shadow-md` 
                      : 'hover:border-purple-300'
                  }`}
                >
                  <CardContent className="p-4 text-center">
                    <div className="text-3xl mb-2">{s.icon}</div>
                    <h3 className="font-bold text-sm mb-1">{s.name}</h3>
                    <p className="text-[10px] text-muted-foreground">{s.dimensions}</p>
                    <p className="text-[10px] text-muted-foreground mb-2">{s.weightLimit}</p>
                    <p className="text-[10px] text-purple-700 font-medium truncate">
                      e.g., {s.examples}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 2. Vehicle Selection (Auto-selected but overrides allowed) */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Car className="w-5 h-5 text-purple-600" />
            Recommended Vehicle
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {VEHICLE_TYPES.map((v) => {
              const Icon = v.icon;
              return (
                <div
                  key={v.id}
                  onClick={() => setVehicle(v.id as VehicleType)}
                  className={`
                    flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all
                    ${vehicle === v.id ? 'border-purple-600 bg-purple-50 dark:bg-purple-900/20' : 'border-transparent bg-muted/50'}
                  `}
                >
                  <div className={`p-2 rounded-full ${vehicle === v.id ? 'bg-purple-100 text-purple-700' : 'bg-background'}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-sm">{v.name}</div>
                    <div className="text-[10px] text-muted-foreground">{v.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* 3. Details Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-purple-600" />
            Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          
          {/* Description & Weight */}
          <div className="grid gap-4">
            <div>
              <Label>Description *</Label>
              <Textarea 
                placeholder="What's inside? (e.g. Laptop in case)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Weight (lbs)</Label>
                <div className="relative mt-1">
                  <Weight className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input 
                    type="number" 
                    placeholder="e.g. 5"
                    className="pl-9"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <Label>Category</Label>
                <select 
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-1"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="">Select...</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            {/* Declared Value */}
            <div>
              <Label>Declared Value ($)</Label>
              <div className="relative mt-1">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  type="number" 
                  placeholder="0.00"
                  className="pl-9"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                />
              </div>
              <p className="text-[10px] text-muted-foreground mt-1">
                For insurance purposes. Items over $100 may incur a small fee.
              </p>
            </div>

            <div>
              <Label>Special Instructions (Optional)</Label>
              <Textarea 
                placeholder="Gate code, knock loudly, etc."
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                rows={2}
                className="mt-1"
              />
            </div>
          </div>

          {/* Options Toggles */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-full dark:bg-orange-900/30">
                  <AlertCircle className="w-4 h-4 text-orange-600" />
                </div>
                <div>
                  <p className="font-medium text-sm">Fragile Item</p>
                  <p className="text-[10px] text-muted-foreground">Handle with extra care</p>
                </div>
              </div>
              <Switch checked={isFragile} onCheckedChange={setIsFragile} />
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-100 rounded-full dark:bg-yellow-900/30">
                  <Zap className="w-4 h-4 text-yellow-600" />
                </div>
                <div>
                  <p className="font-medium text-sm">Urgent Delivery</p>
                  <p className="text-[10px] text-muted-foreground">Priority matching (+50%)</p>
                </div>
              </div>
              <Switch checked={isUrgent} onCheckedChange={setIsUrgent} />
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-full dark:bg-green-900/30">
                  <Shield className="w-4 h-4 text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-sm">Signature Required</p>
                  <p className="text-[10px] text-muted-foreground">Recipient must sign</p>
                </div>
              </div>
              <Switch checked={requiresSignature} onCheckedChange={setRequiresSignature} />
            </div>
          </div>

        </CardContent>
      </Card>

      <Button 
        className="w-full" 
        size="lg" 
        onClick={handleSubmit}
        disabled={!isValid}
      >
        Continue to Pricing
      </Button>
    </motion.div>
  );
}