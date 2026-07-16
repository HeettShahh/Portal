import { useState, useEffect } from "react";

type LocationState = {
  lat: number | null;
  lng: number | null;
  error: string | null;
  loaded: boolean;
};

// Added 'enabled' parameter to control when GPS starts
export function useGeoLocation(enabled: boolean = false) {
  const [location, setLocation] = useState<LocationState>({
    lat: null,
    lng: null,
    error: null,
    loaded: false,
  });

  useEffect(() => {
    // 1. Only run if geolocation is supported AND the hook is enabled
    if (!enabled) return;

    if (!("geolocation" in navigator)) {
      setLocation((prev) => ({ ...prev, error: "Geolocation not supported", loaded: true }));
      return;
    }

    const onSuccess = (position: GeolocationPosition) => {
      setLocation({
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        error: null,
        loaded: true,
      });
    };

    const onError = (error: GeolocationPositionError) => {
      console.warn("GeoLocation Error:", error.message, "(Code: " + error.code + ")");
      
      // If error is strictly about permission (Code 1), fail immediately
      if (error.code === 1) {
        setLocation((prev) => ({
            ...prev,
            error: "Location permission denied",
            loaded: true,
        }));
        return;
      }

      // If error is unavailable/timeout (Code 2 or 3), TRY AGAIN with lower accuracy
      // This often fixes the error on laptops/desktops
      navigator.geolocation.getCurrentPosition(
        onSuccess,
        (secondError) => {
            // If the fallback also fails, set default to New York (or your city) 
            // so the map doesn't crash with null
            setLocation({
                lat: 40.7128, 
                lng: -74.0060,
                error: secondError.message,
                loaded: true,
            });
        },
        { 
            enableHighAccuracy: false, // <--- The Fix: Accept rough location
            timeout: 10000,
            maximumAge: 30000 
        }
      );
    };

    // 1. Try High Accuracy First (Good for Drivers)
    const watcher = navigator.geolocation.watchPosition(onSuccess, onError, {
      enableHighAccuracy: true,
      timeout: 15000, // Increased timeout to give GPS time to warm up
      maximumAge: 0,
    });

    return () => navigator.geolocation.clearWatch(watcher);
  }, []);

  return location;
}