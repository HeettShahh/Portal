import { useState, useEffect } from 'react';
import type { ServiceType, ServiceConfig } from '../../../types/services';
import { create } from 'zustand';

const SERVICES: ServiceConfig[] = [
  {
    id: 'packages',
    name: 'packages',
    displayName: 'Portal Packages',
    description: 'Send packages from Point A to Point B',
    icon: 'Package',
    color: '#3b82f6',
    gradient: 'from-blue-500 to-blue-600',
    features: ['Real-time tracking', 'Flexible scheduling', 'Insurance options', 'Multiple vehicle types'],
    enabled: true,
  },
  {
    id: 'rides',
    name: 'rides',
    displayName: 'Portal Rides',
    description: 'Get a ride wherever you need to go',
    icon: 'Car',
    color: '#10b981',
    gradient: 'from-emerald-500 to-emerald-600',
    features: ['Multiple ride types', 'Upfront pricing', 'Safety features', 'Scheduled rides'],
    enabled: true,
  },
  {
    id: 'eats',
    name: 'eats',
    displayName: 'Portal Eats',
    description: 'Order food from local restaurants',
    icon: 'UtensilsCrossed',
    color: '#f59e0b',
    gradient: 'from-amber-500 to-amber-600',
    features: ['Thousands of restaurants', 'Real-time tracking', 'Group orders', 'Scheduled delivery'],
    enabled: true,
  },
];

type ServicesState = {
  activeService: ServiceType;
  setActiveService: (service: ServiceType) => void;
};

const useServicesStore = create<ServicesState>((set) => ({
  activeService: (() => {
    try {
      return (
        (localStorage.getItem('portal_active_service') as ServiceType) ||
        'packages'
      );
    } catch {
      return 'packages';
    }
  })(),
  setActiveService: (service) => set({ activeService: service }),
}));

export function useServices() {
  const { activeService, setActiveService } = useServicesStore();

  useEffect(() => {
    try {
      localStorage.setItem('portal_active_service', activeService);
    } catch (error) {
      console.error('Failed to save active service:', error);
    }
  }, [activeService]);

  const getService = (serviceType: ServiceType): ServiceConfig | undefined => {
    return SERVICES.find(s => s.id === serviceType);
  };

  const getAllServices = (): ServiceConfig[] => {
    return SERVICES.filter(s => s.enabled);
  };

  const switchService = (serviceType: ServiceType) => {
    const service = getService(serviceType);
    if (service && service.enabled) {
      setActiveService(serviceType);
    }
  };

  return {
    activeService,
    setActiveService: switchService,
    currentService: getService(activeService),
    allServices: getAllServices(),
    services: SERVICES,
  };
}
