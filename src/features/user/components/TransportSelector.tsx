import { Bike, Bus, Calendar, Car, Truck } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card, CardContent } from '../../../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';

const years = Array.from({ length: 30 }, (_, i) => (new Date().getFullYear() - i).toString());

type TransportMode =
  | 'bike'
  | 'small-car'
  | 'car'
  | 'suv'
  | 'van'
  | 'mini-truck'
  | 'truck';

type TransportSelectorProps = {
  packageSize: string;
  packageWeight: string;
  distance: number;
  onSelect: (mode: TransportMode) => void;
  onBack: () => void;
};

export function TransportSelector({
  packageSize,
  packageWeight,
  distance,
  onSelect,
  onBack,
}: TransportSelectorProps) {
  // --- Pricing Logic (Best from both versions)
  const [selectedYear, setSelectedYear] = useState<string>('');
  const currentYear = new Date().getFullYear();
  const calculatePrice = (mode: TransportMode) => {
    const baseRates = {
      bike: 5,
      'small-car': 8,
      car: 12,
      suv: 15,
      van: 18,
      'mini-truck': 22,
      truck: 25,
    };

    const distanceRates = {
      bike: 0.8,
      'small-car': 1.2,
      car: 1.5,
      suv: 1.8,
      van: 2,
      'mini-truck': 2.5,
      truck: 3,
    };

    const weightMultiplier =
      packageWeight === 'light'
        ? 1
        : packageWeight === 'medium'
        ? 1.2
        : 1.5;

    return Math.round(
      baseRates[mode] + distance * distanceRates[mode] * weightMultiplier
    );
  };

  // --- Recommendation System
  const isRecommended = (mode: TransportMode) => {
    if (packageSize === 'small' && packageWeight === 'light')
      return ['bike', 'small-car'].includes(mode);
    if (packageSize === 'medium' && packageWeight !== 'heavy')
      return ['car', 'suv'].includes(mode);
    if (packageSize === 'large' || packageWeight === 'heavy')
      return ['van'].includes(mode);
    if (packageSize === 'xlarge') return ['mini-truck', 'truck'].includes(mode);
    return false;
  };

  // --- Availability Logic
  const isAvailable = (mode: TransportMode) => {
    if (
      (packageSize === 'xlarge' || packageSize === 'large') &&
      ['bike', 'small-car'].includes(mode)
    )
      return false;
    if (packageSize === 'large' && packageWeight === 'heavy' && mode === 'bike')
      return false;
    return true;
  };

  // --- Transport Options
  const transportOptions = [
    {
      mode: 'bike' as const,
      name: '2-Wheeler (Bike/Scooter)',
      icon: Bike,
      description: 'Perfect for small, lightweight items',
      eta: '15-30 min',
      capacity: 'Up to 10 lbs, small packages',
    },
    {
      mode: 'small-car' as const,
      name: 'Compact Car',
      icon: Car,
      description: 'Ideal for documents and small boxes',
      eta: '20-40 min',
      capacity: 'Up to 20 lbs, medium packages',
    },
    {
      mode: 'car' as const,
      name: 'Sedan (4-Wheeler)',
      icon: Car,
      description: 'Standard delivery for most packages',
      eta: '25-45 min',
      capacity: 'Up to 50 lbs, large packages',
    },
    {
      mode: 'suv' as const,
      name: 'SUV / Large Car',
      icon: Car,
      description: 'For bigger items and multiple boxes',
      eta: '30-50 min',
      capacity: 'Up to 100 lbs, bulky packages',
    },
    {
      mode: 'van' as const,
      name: 'Mini Van',
      icon: Bus,
      description: 'For larger items and multiple packages',
      eta: '30-60 min',
      capacity: 'Up to 200 lbs, extra large packages',
    },
    {
      mode: 'mini-truck' as const,
      name: 'Mini Truck / Pickup',
      icon: Truck,
      description: 'For heavy loads and construction materials',
      eta: '40-75 min',
      capacity: 'Up to 350 lbs, large cargo',
    },
    {
      mode: 'truck' as const,
      name: 'Full-Size Truck',
      icon: Truck,
      description: 'Heavy or bulky items, furniture moving',
      eta: '45-90 min',
      capacity: 'Up to 500 lbs, furniture-sized items',
    },
  ];

  // --- UI Rendering
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-2">Choose Your Transport</h2>
        <p className="text-gray-600">
          Based on your package details (~{distance} mile delivery)
        </p>
      </div>

      {/* Year Selection */}
      <Card className="bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 flex-1">
              <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <label htmlFor="vehicle-year" className="text-gray-700 dark:text-gray-300">
                Vehicle Year <span className="text-red-500">*</span>
              </label>
            </div>
            <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger id="vehicle-year" className="w-[180px] bg-white dark:bg-gray-800">
                <SelectValue placeholder="Select year" />
              </SelectTrigger>
              <SelectContent>
                {years.map((year) => (
                  <SelectItem key={year} value={year}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {!selectedYear && (
            <p className="text-sm text-blue-600 dark:text-blue-400 mt-2">
              Please select your vehicle year to continue
            </p>
          )}
        </CardContent>
      </Card>
      <div className="grid md:grid-cols-2 gap-4">
        {transportOptions.map((option) => {
          const available = isAvailable(option.mode);
          const recommended = isRecommended(option.mode);
          const price = calculatePrice(option.mode);
          const Icon = option.icon;

          return (
            <Card
              key={option.mode}
              className={`relative transition-all duration-200 ${
                !available
                  ? 'opacity-50 cursor-not-allowed'
                  : 'hover:shadow-lg cursor-pointer'
              } ${recommended ? 'border-2 border-blue-500' : ''}`}
              onClick={() => available && onSelect(option.mode)}
            >
              {recommended && (
                <div className="absolute top-0 right-0 bg-blue-500 text-white px-3 py-1 text-sm rounded-bl-lg">
                  Recommended
                </div>
              )}

              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Icon className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-medium">{option.name}</h3>
                      <p className="text-sm text-gray-500">{option.eta}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-semibold text-blue-600">
                      ${price}
                    </div>
                  </div>
                </div>

                <p className="text-gray-600 text-sm mb-2">
                  {option.description}
                </p>
                <p className="text-xs text-gray-500">{option.capacity}</p>

                {!available && (
                  <div className="mt-3 text-sm text-red-600">
                    Not suitable for this package size/weight
                  </div>
                )}
                {!selectedYear && available && (
                  <div className="mt-3 text-sm text-amber-600 dark:text-amber-400">
                    Select vehicle year first
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Button variant="outline" onClick={onBack} className="w-full">
        Back to Package Details
      </Button>
    </div>
  );
}
