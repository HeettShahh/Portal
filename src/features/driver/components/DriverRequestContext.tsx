import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { toast } from 'sonner';
import { driverRequestService, DriverRequest } from '../hooks/driverRequestService';
import { DriverRequestPopup } from '../components/DriverRequestPopup'; // Adjust path if needed
import { auth } from '../../../firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';

interface ContextType { 
  activeRequest: DriverRequest | null;
  acceptRequest: () => void;
  declineRequest: () => void;
  isOnline: boolean;
  toggleOnline: () => void;
}

const DriverRequestContext = createContext<ContextType | undefined>(undefined);

export function useDriverRequest() {
  const context = useContext(DriverRequestContext);
  if (!context) throw new Error("useDriverRequest must be used within DriverRequestProvider");
  return context;
}

export function DriverRequestProvider({ children }: { children: React.ReactNode }) {
  const [activeRequest, setActiveRequest] = useState<DriverRequest | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [accountType, setAccountType] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // 1. Initialize Auth
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (!user) {
        driverRequestService.stopListening();
        setActiveRequest(null);
        setAccountType(null);
      } else {
        // Get account type from localStorage
        const storedType = localStorage.getItem('portal_account_type');
        setAccountType(storedType);
      }
    });
    return () => unsub();
  }, []);

  // 2. Initialize Audio
  useEffect(() => {
    audioRef.current = new Audio('/notification.mp3'); // Ensure this file exists in public folder
  }, []);

  // 3. Handle Listening Logic - ONLY FOR DRIVERS
  useEffect(() => {
    // Don't listen if: no user, not online, or not a driver account
    if (!currentUser || !isOnline || accountType !== 'driver') {
      driverRequestService.stopListening();
      return;
    }

    console.log("Starting Driver Listener for:", currentUser.uid);

    driverRequestService.startListening(currentUser.uid, (request) => {
      // Only set if we aren't already looking at a request
      setActiveRequest((prev) => {
        if (prev && prev.id === request.id) return prev; // No change
        if (prev && prev.id !== request.id) return prev; // Busy with another request
        
        // New Request found!
        try {
          audioRef.current?.play().catch(() => console.log("Audio play failed - user interaction needed"));
        } catch (e) {}
        
        return request;
      });
    });

    return () => driverRequestService.stopListening();
  }, [currentUser, isOnline, accountType]);

  const handleAccept = async (requestId: string) => {
    if (!currentUser || !activeRequest) return;
    
    const toastId = toast.loading("Accepting request...");
    
    try {
      // Optimistic update: Remove popup immediately
      const reqId = activeRequest.id;
      setActiveRequest(null);

      await driverRequestService.acceptRequest(reqId, currentUser.uid);
      
      toast.success("Request Accepted! Rerouting...", { id: toastId });
      
      // Optional: Redirect to navigation page
      // window.location.href = `/driver/delivery/${reqId}`;
    } catch (e) {
      console.error("Accept Error:", e);
      toast.error("Failed to accept request", { id: toastId });
      setActiveRequest(null); // Clear anyway if failed to avoid stuck UI
    }
  };

  const handleDecline = async (requestId: string) => {
    if (!activeRequest) return;
    
    // Remove from UI immediately
    setActiveRequest(null);
    
    // Add to ignored list
    await driverRequestService.declineRequest(requestId);
    toast.info("Request Skipped");
  };

  const toggleOnline = () => {
    setIsOnline(!isOnline);
    toast.info(isOnline ? "You are now Offline" : "You are now Online");
  };

  return (
    <DriverRequestContext.Provider value={{ 
      activeRequest, 
      acceptRequest: () => activeRequest && handleAccept(activeRequest.id), 
      declineRequest: () => activeRequest && handleDecline(activeRequest.id),
      isOnline,
      toggleOnline
    }}>
      {children}
      
      {/* Global Popup - Renders on top of everything when a request exists */}
      <DriverRequestPopup 
        request={activeRequest}
        onAccept={handleAccept}
        onDecline={handleDecline}
        onClose={() => activeRequest && handleDecline(activeRequest.id)}
      />
    </DriverRequestContext.Provider>
  );
}