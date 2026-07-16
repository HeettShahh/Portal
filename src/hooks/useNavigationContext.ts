/**
 * Navigation Context Hook
 * Tracks where the user came from to enable smart "back" navigation
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type NavigationMode = 'user' | 'driver';
type ServiceType = 'package' | 'ride' | 'food' | null;

interface NavigationState {
  mode: NavigationMode;
  serviceType: ServiceType;
  returnPage: string;
  setMode: (mode: NavigationMode) => void;
  setServiceType: (service: ServiceType) => void;
  setReturnPage: (page: string) => void;
  getHomePage: () => string;
}

export const useNavigationContext = create<NavigationState>()(
  persist(
    (set, get) => ({
      mode: 'user',
      serviceType: null,
      returnPage: 'landing',
      
      setMode: (mode) => set({ mode }),
      setServiceType: (service) => set({ serviceType: service }),
      setReturnPage: (page) => set({ returnPage: page }),
      
      getHomePage: () => {
        const state = get();
        
        // If driver mode, always return to driver dashboard
        if (state.mode === 'driver') {
          return 'driver-dashboard';
        }
        
        // If user mode, return to main landing
        return 'landing';
      },
    }),
    {
      name: 'portal-navigation-context',
    }
  )
);
