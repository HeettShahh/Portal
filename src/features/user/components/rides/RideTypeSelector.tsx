import { Car, Users, CarFront, UserPlus, CarIcon, CarTaxiFront } from 'lucide-react';
import { motion } from 'framer-motion';
import type { RideType, RideTypeOption } from '../../../../types/services';

const RIDE_TYPES: RideTypeOption[] = [
  {
    id: 'economy',
    name: 'Economy',
    description: 'Affordable rides for everyday',
    capacity: 4,
    priceMultiplier: 1,
    features: ['4 seats', 'Standard'],
    icon: 'Car',
    eta: '3 min',
  },
  {
    id: 'comfort',
    name: 'Comfort',
    description: 'Newer cars with extra legroom',
    capacity: 4,
    priceMultiplier: 1.5,
    features: ['Extra space', 'Top drivers'],
    icon: 'CarTaxiFront',
    eta: '5 min',
  },
  {
    id: 'xl',
    name: 'Portal XL',
    description: 'SUVs for groups up to 6',
    capacity: 6,
    priceMultiplier: 1.8,
    features: ['6 seats', 'Room for bags'],
    icon: 'Users',
    eta: '6 min',
  },
  {
    id: 'premium',
    name: 'Premium',
    description: 'Luxury vehicles for style',
    capacity: 4,
    priceMultiplier: 2.5,
    features: ['Luxury car', 'Professional'],
    icon: 'CarFront',
    eta: '8 min',
  },
  {
    id: 'shared',
    name: 'Shared',
    description: 'Split cost with others',
    capacity: 2,
    priceMultiplier: 0.7,
    features: ['Lowest price', 'Eco-friendly'],
    icon: 'UserPlus',
    eta: '10 min',
  },
];


const iconSizes: Record<RideType, { container: string; icon: string }> = {
  economy: { container: 'w-10 h-10', icon: 'w-10 h-10' },
  comfort: { container: 'w-10 h-10', icon: 'w-10 h-10' },
  xl: { container: 'w-10 h-10', icon: 'w-10 h-10' },
  premium: { container: 'w-10 h-10', icon: 'w-10 h-10' },
  shared: { container: 'w-10 h-10', icon: 'w-10 h-10' },
};


const iconMap: any = {
  Car,
  CarTaxiFront,
  Users,
  CarFront,
  UserPlus,
};

type Props = {
  selected: RideType;
  onSelect: (type: RideType) => void;
};

export function RideTypeSelector({ selected, onSelect }: Props) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-5 gap-4">
      {RIDE_TYPES.map((rideType) => {
        const Icon = iconMap[rideType.icon] || Car;
        const isSelected = selected === rideType.id;
        // Cast rideType.id to RideType for TypeScript
        const rideId = rideType.id as RideType;
        const { container: containerSize, icon: iconSize } = iconSizes[rideId];

        return (
          <motion.button
            key={rideType.id}
            type="button"
            onClick={() => onSelect(rideType.id)}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.95 }}
            className={`
              relative p-4 rounded-xl border-2 text-left transition-all flex flex-col justify-between h-full min-h-[140px]
              ${isSelected
                ? 'border-emerald-500 bg-gray-900 dark:bg-emerald-950 shadow-md'
                : 'border-border hover:border-emerald-200 bg-card'
              }
            `}
          >
            {isSelected && (
              <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            )}

            <div className={`${containerSize} rounded-full flex items-center justify-center mb-2
              ${isSelected ? 'bg-emerald-500 text-white' : 'bg-muted text-muted-foreground'}
            `}>
              <Icon className={iconSize} />
            </div>

            {/* Text Info */}
              <div className="flex flex-col">
                 <div className="flex items-center gap-2">
                    <h3 className="font-bold text-base leading-tight">{rideType.name}</h3>
                    <span className="flex items-center gap-1 text-[10px] font-medium bg-muted px-1.5 py-0.5 rounded text-muted-foreground">
                        <Users className="w-4 h-5 inline" /> {rideType.capacity}
                    </span>
                 </div>
                 <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{rideType.description}</p>
              </div>
            
            {/* RIGHT SIDE: Price + ETA */}
            <div className="mt-4 pt-2 border-t text-right shrink-0 ml-4">
                <p className="text-lg font-bold text-foreground">
                    ${(10 * rideType.priceMultiplier).toFixed(2)} 
                </p>
                <span className="text-right font-bold text-emerald-600">{rideType.eta} away</span>
            </div>

          </motion.button>
        );
      })}
    </div>
  );
}