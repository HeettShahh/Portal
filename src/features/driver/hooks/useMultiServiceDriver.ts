/**
 * PURPOSE & SUMMARY:
 * This file handles the state and logic for Tier 3 Multi-Service Drivers. It exports a 
 * custom React hook (`useMultiServiceDriver`) that acts as the control center for drivers 
 * who juggle different types of gigs (packages, ride-sharing, and food delivery).
 * * WHAT IT ACTUALLY DOES:
 * - Service Toggling: Allows drivers to turn specific gig types on or off (e.g., accepting 
 * rides and packages, but ignoring food delivery).
 * - Stat Tracking: Separates and tracks earnings, ratings, and total completed trips for 
 * each individual service type.
 * - Global Rollups: Combines those individual stats to calculate the driver's total 
 * aggregate earnings and overall average rating across all active services.
 * - UI Helpers: Provides built-in methods to grab the right labels, icons, and theme 
 * colors for each service.
 * - Data Saving: Automatically persists the driver's toggles and earnings to `localStorage` 
 * so their dashboard stays accurate between app reloads.
 * * LINKS & DEPENDENCIES:
 * - Relies on strictly typed interfaces from `../../../types/driver-tier3`.
 */

import { useState, useEffect } from 'react';
import type { ServicePreferences, ServiceEarnings, ServiceType } from '../../../types/driver-tier3';

const STORAGE_KEY_PREFERENCES = 'portal_driver_service_preferences';
const STORAGE_KEY_EARNINGS = 'portal_driver_service_earnings';

const initialPreferences: ServicePreferences = {
  packages: {
    enabled: true,
    rating: 4.8,
    totalDeliveries: 342,
  },
  rides: {
    enabled: true,
    rating: 4.7,
    totalRides: 156,
  },
  food: {
    enabled: false,
    rating: 0,
    totalDeliveries: 0,
  },
};

const initialEarnings: ServiceEarnings = {
  packages: {
    today: 85.50,
    week: 512.25,
    month: 1950.75,
    total: 9542.30,
  },
  rides: {
    today: 57.00,
    week: 344.50,
    month: 1295.05,
    total: 6290.10,
  },
  food: {
    today: 0,
    week: 0,
    month: 0,
    total: 0,
  },
};

export function useMultiServiceDriver() {
  const [preferences, setPreferences] = useState<ServicePreferences>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_PREFERENCES);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading service preferences:', error);
    }
    return initialPreferences;
  });

  const [earnings, setEarnings] = useState<ServiceEarnings>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_EARNINGS);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading service earnings:', error);
    }
    return initialEarnings;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PREFERENCES, JSON.stringify(preferences));
    } catch (error) {
      console.error('Error saving service preferences:', error);
    }
  }, [preferences]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_EARNINGS, JSON.stringify(earnings));
    } catch (error) {
      console.error('Error saving service earnings:', error);
    }
  }, [earnings]);

  const toggleService = (service: ServiceType) => {
    setPreferences((prev) => ({
      ...prev,
      [service]: {
        ...prev[service],
        enabled: !prev[service].enabled,
      },
    }));
  };

  const updateServiceRating = (service: ServiceType, rating: number) => {
    setPreferences((prev) => ({
      ...prev,
      [service]: {
        ...prev[service],
        rating,
      },
    }));
  };

  const incrementServiceDeliveries = (service: ServiceType) => {
    setPreferences((prev) => {
      const key = service === 'rides' ? 'totalRides' : 'totalDeliveries';
      return {
        ...prev,
        [service]: {
          ...prev[service],
          [key]: (prev[service] as any)[key] + 1,
        },
      };
    });
  };

  const addServiceEarnings = (service: ServiceType, amount: number) => {
    setEarnings((prev) => ({
      ...prev,
      [service]: {
        today: prev[service].today + amount,
        week: prev[service].week + amount,
        month: prev[service].month + amount,
        total: prev[service].total + amount,
      },
    }));
  };

  const getEnabledServices = (): ServiceType[] => {
    return (Object.keys(preferences) as ServiceType[]).filter(
      (service) => preferences[service].enabled
    );
  };

  const getTotalDeliveries = () => {
    return (
      preferences.packages.totalDeliveries +
      preferences.rides.totalRides +
      preferences.food.totalDeliveries
    );
  };

  const getAverageRating = () => {
    const enabledServices = getEnabledServices();
    if (enabledServices.length === 0) return 0;

    const totalRating = enabledServices.reduce((sum, service) => {
      return sum + preferences[service].rating;
    }, 0);

    return parseFloat((totalRating / enabledServices.length).toFixed(1));
  };

  const getTotalEarnings = () => {
    return {
      today: earnings.packages.today + earnings.rides.today + earnings.food.today,
      week: earnings.packages.week + earnings.rides.week + earnings.food.week,
      month: earnings.packages.month + earnings.rides.month + earnings.food.month,
      total: earnings.packages.total + earnings.rides.total + earnings.food.total,
    };
  };

  const getServiceLabel = (service: ServiceType): string => {
    const labels = {
      packages: 'Package Specialist',
      rides: 'Ride Specialist',
      food: 'Food Courier',
    };
    return labels[service];
  };

  const getServiceIcon = (service: ServiceType): string => {
    const icons = {
      packages: 'package',
      rides: 'car',
      food: 'utensils',
    };
    return icons[service];
  };

  const getServiceColor = (service: ServiceType): string => {
    const colors = {
      packages: 'from-blue-600 to-blue-800',
      rides: 'from-green-600 to-green-800',
      food: 'from-orange-600 to-orange-800',
    };
    return colors[service];
  };

  const isMultiServicePro = () => {
    return getEnabledServices().length === 3;
  };

  const canEnableService = (service: ServiceType): { canEnable: boolean; reason?: string } => {
    // Check if driver meets requirements for this service
    // For demo purposes, we'll allow all services
    return { canEnable: true };
  };

  const getServiceStats = (service: ServiceType) => {
    const pref = preferences[service];
    const earn = earnings[service];
    
    return {
      enabled: pref.enabled,
      rating: pref.rating,
      deliveries: service === 'rides' ? (pref as any).totalRides : (pref as any).totalDeliveries,
      earnings: earn,
    };
  };

  return {
    preferences,
    earnings,
    toggleService,
    updateServiceRating,
    incrementServiceDeliveries,
    addServiceEarnings,
    getEnabledServices,
    getTotalDeliveries,
    getAverageRating,
    getTotalEarnings,
    getServiceLabel,
    getServiceIcon,
    getServiceColor,
    isMultiServicePro,
    canEnableService,
    getServiceStats,
  };
}
