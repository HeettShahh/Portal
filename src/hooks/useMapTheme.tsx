import { createContext, ReactNode, useContext, useState, useEffect } from 'react';

export type MapIconTheme = 
  | 'default' 
  | 'spaceship' 
  | 'pizza' 
  | 'bicycle' 
  | 'rocket' 
  | 'horse-carriage'
  | 'drone'
  | 'skateboard';
  
type MapThemeContextType = {
  mapTheme: MapIconTheme;
  updateMapTheme: (theme: MapIconTheme) => void;
};

const MapThemeContext = createContext<MapThemeContextType | undefined>(undefined);

const STORAGE_KEY = 'portal_map_theme';

export function MapThemeProvider({ children }: { children: ReactNode }) {
  // Initialize state from localStorage, default to 'default'
  const [mapTheme, setMapTheme] = useState<MapIconTheme>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(STORAGE_KEY);
      // Validate that the stored value is a valid theme
      if (['default', 'spaceship', 'pizza', 'bicycle', 'rocket'].includes(stored as string)) {
        return stored as MapIconTheme;
      }
    }
    return 'default';
  });

  // Update function that saves to state AND localStorage
  const updateMapTheme = (theme: MapIconTheme) => {
    setMapTheme(theme);
    localStorage.setItem(STORAGE_KEY, theme);
  };

  return (
    <MapThemeContext.Provider 
      value= {{ mapTheme, updateMapTheme }}>
      {children}
    </MapThemeContext.Provider>
  );
}

// Custom Hook to use the context
export function useMapTheme() {
  const context = useContext(MapThemeContext);
  if (context === undefined) {
    throw new Error('useMapTheme must be used within a MapThemeProvider');
  }
  return context;
}