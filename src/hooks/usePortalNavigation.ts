import { useState, useCallback } from 'react';

export function usePortalNavigation() {
  const [isPortalling, setIsPortalling] = useState(false);
  const [portalTrigger, setPortalTrigger] = useState(0);

  const navigateWithPortal = useCallback((callback: () => void) => {
    setIsPortalling(true);
    setPortalTrigger(prev => prev + 1);

    // Execute navigation after portal effect starts
    setTimeout(() => {
      callback();
    }, 400);

    // End portal effect
    setTimeout(() => {
      setIsPortalling(false);
    }, 800);
  }, []);

  return {
    isPortalling,
    portalTrigger,
    navigateWithPortal,
  };
}
