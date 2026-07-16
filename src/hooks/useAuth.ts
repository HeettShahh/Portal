import { useState, useEffect } from 'react';

export type UserRole = 'user' | 'driver';

export type AuthUser = {
  id: string;
  name: string;
  phone:string;
  email: string;
  photo?: string;
  roles: UserRole[]; // Can be both user and driver
  currentRole: UserRole;
  isAuthenticated: boolean;
};

const STORAGE_KEY_AUTH = 'portal_auth';

const initialAuthState: AuthUser = {
  id: 'user-001',
  name: 'Alex Johnson',
  phone: '555-555-5555',
  email: 'alex.johnson@example.com',
  photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop',
  roles: ['user', 'driver'], // User has both roles
  currentRole: 'user', // Default to user mode
  isAuthenticated: true,
};

// --- Safety Utilities from File 2 ---

const safeGetItem = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return null;
  }
};

const safeSetItem = (key: string, value: string): boolean => {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (error) {
    console.error('Error writing to localStorage:', error);
    return false;
  }
};

const parseAuthUser = (json: string): AuthUser | null => {
  try {
    const parsed = JSON.parse(json);
    // Validate required fields to ensure state integrity
    if (
      parsed &&
      typeof parsed === 'object' &&
      parsed.id &&
      parsed.email &&
      Array.isArray(parsed.roles) &&
      parsed.roles.length > 0
    ) {
      return parsed as AuthUser;
    }
    return null;
  } catch (error) {
    console.error('Error parsing auth data:', error);
    return null;
  }
};

// --- Hook Implementation ---

export function useAuth() {
  const [authUser, setAuthUser] = useState<AuthUser>(() => {
    // Uses the safe retrieval logic from File 2
    const stored = safeGetItem(STORAGE_KEY_AUTH);
    if (stored) {
      const parsed = parseAuthUser(stored);
      if (parsed) return parsed;
    }
    return initialAuthState;
  });

  // Sync state to localStorage whenever authUser changes
  useEffect(() => {
    safeSetItem(STORAGE_KEY_AUTH, JSON.stringify(authUser));
  }, [authUser]);

  const switchRole = (role: UserRole) => {
    if (authUser.roles.includes(role)) {
      setAuthUser((prev) => ({ ...prev, currentRole: role }));
      return true;
    }
    return false;
  };

  const addRole = (role: UserRole) => {
    if (!authUser.roles.includes(role)) {
      setAuthUser((prev) => ({
        ...prev,
        roles: [...prev.roles, role],
      }));
    }
  };

  const removeRole = (role: UserRole) => {
    setAuthUser((prev) => {
      const newRoles = prev.roles.filter((r) => r !== role);
      
      // Safety check from File 2: Ensure at least one role remains
      if (newRoles.length === 0) {
        console.warn('Cannot remove the last remaining role from user.');
        return prev;
      }

      return {
        ...prev,
        roles: newRoles,
        // If the role being removed was the active one, switch to the first available role
        currentRole: prev.currentRole === role ? newRoles[0] : prev.currentRole,
      };
    });
  };

  const login = (user: Omit<AuthUser, 'isAuthenticated'>) => {
    setAuthUser({ ...user, isAuthenticated: true });
  };

  const logout = () => {
    // Reset to initial state but marked as unauthenticated
    setAuthUser({
      ...initialAuthState,
      isAuthenticated: false,
      roles: [], // Clear specific roles on logout as per File 2
    });
  };

  const updateProfile = (updates: Partial<AuthUser>) => {
    setAuthUser((prev) => ({ ...prev, ...updates }));
  };

  // Helper getters
  const isUser = () => authUser.currentRole === 'user';
  const isDriver = () => authUser.currentRole === 'driver';
  const hasRole = (role: UserRole) => authUser.roles.includes(role);
  const canSwitchRole = () => authUser.roles.length > 1;

  return {
    authUser,
    isUser,
    isDriver,
    hasRole,
    canSwitchRole,
    switchRole,
    addRole,
    removeRole,
    login,
    logout,
    updateProfile,
  };
}