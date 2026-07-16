import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { toast } from "sonner";

// --- Types ---
type Theme = 'light' | 'dark';

type ThemeContextType = {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
};

// --- Context ---
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// --- Provider ---
export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  // 1. Force initial state to 'dark' regardless of storage
  //    (We ignore local storage to prevent any flashes of light mode)
  const [theme, setThemeState] = useState<Theme>('dark');

  // 2. Force apply 'dark' class to <html> on mount
  useEffect(() => {
    const root = window.document.documentElement;
    
    // Ensure clean state: remove 'light', force 'dark'
    root.classList.remove('light');
    root.classList.add('dark');
    
    // Optional: Overwrite storage so next reload is faster
    localStorage.setItem('Portal-theme', 'dark');
  }, []);

  // 3. Intercept Toggle Actions
  const toggleTheme = () => {
    toast.info("Light Mode Under Development 🚧", {
      description: "We're currently polishing the light theme. Staying in Dark Mode for the best experience!",
      duration: 3000,
    });
    // Do NOT update state
  };

  // 4. Intercept Set Actions (e.g. from settings pages)
  const setTheme = (newTheme: Theme) => {
    if (newTheme === 'light') {
      toggleTheme(); // Reuse the notification logic
      return;
    }
    setThemeState('dark'); // Only allow setting to dark
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// --- Hook ---
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}