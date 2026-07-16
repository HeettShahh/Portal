import { Package, Car, UtensilsCrossed } from 'lucide-react';
import { motion } from 'framer-motion';
import { useServices } from '../../features/shared/hooks/useServices';
import type { ServiceType, ServiceConfig } from '../../types/services';

const serviceIcons = {
  packages: Package,
  rides: Car,
  eats: UtensilsCrossed,
};

export function ServiceSwitcher() {
  const { activeService, setActiveService, allServices } = useServices();

  return (
    <div className="flex items-center gap-2 bg-card border border-border rounded-full p-1 shadow-sm">
      {allServices.map((service) => {
        const Icon = serviceIcons[service.id];
        const isActive = activeService === service.id;

        return (
          <button
            key={service.id}
            onClick={() => setActiveService(service.id)}
            className={`
              relative px-4 py-2 rounded-full flex items-center gap-2 transition-all
              ${isActive 
                ? 'text-white' 
                : 'text-muted-foreground hover:text-foreground'
              }
            `}
          >
            {isActive && (
              <motion.div
                layoutId="activeService"
                className={`absolute inset-0 bg-linear-to-r ${service.gradient} rounded-full`}
                transition={{ type: 'spring', duration: 0.5, bounce: 0.2 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline font-medium">{service.displayName.split(' ')[1]}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function MobileServiceSwitcher() {
  const { activeService, setActiveService, allServices } = useServices();

  return (
    <div className="grid grid-cols-3 gap-2 p-2 bg-card border border-border rounded-lg">
      {allServices.map((service) => {
        const Icon = serviceIcons[service.id];
        const isActive = activeService === service.id;

        return (
          <button
            key={service.id}
            onClick={() => setActiveService(service.id)}
            className={`
              relative p-3 rounded-lg transition-all
              ${isActive 
                ? 'bg-linear-to-br text-white shadow-lg' 
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }
            `}
            style={{
              backgroundImage: isActive ? `linear-gradient(to bottom right, ${service.color}, ${service.color}dd)` : undefined,
            }}
          >
            <Icon className="w-6 h-6 mx-auto mb-1" />
            <p className="text-xs font-medium">{service.displayName.split(' ')[1]}</p>
          </button>
        );
      })}
    </div>
  );
}
