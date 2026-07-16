import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useNotifications } from "../hooks/useNotifications";

export function StatusNotification() {
  const { notifications } = useNotifications();
  
  // We use a ref to track the ID of the latest notification we've already toasted
  // This prevents the toast from showing again on page refresh
  const lastToastedIdRef = useRef<string | null>(null);
  const isFirstMount = useRef(true);

  useEffect(() => {
    // 1. If no notifications, nothing to do
    if (notifications.length === 0) return;

    // 2. Get the most recent notification
    const latest = notifications[0];

    // 3. Skip toasting on the very first load (so we don't spam users with old history)
    if (isFirstMount.current) {
        lastToastedIdRef.current = latest.id;
        isFirstMount.current = false;
        return;
    }

    // 4. If this is a NEW notification we haven't toasted yet...
    if (latest.id !== lastToastedIdRef.current) {
      
      // Update ref so we don't toast it again
      lastToastedIdRef.current = latest.id;

      // 5. Trigger the Toast based on Type
      switch (latest.type) {
        case 'delivery':
          toast.success("Delivery Update", { 
            description: latest.message,
            duration: 5000,
            icon: '📦'
          });
          break;
        case 'driver':
          toast.info("New Message from Driver", {
            description: latest.message,
            duration: 6000,
            icon: '💬'
          });
          break;
        case 'promotion':
          toast("Special Offer!", {
            description: latest.message,
            icon: '🎉'
          });
          break;
        case 'system':
          toast.warning("System Alert", {
            description: latest.message
          });
          break;
        default:
          toast(latest.title, {
            description: latest.message
          });
      }
      
      // Optional: Play a sound here
      // new Audio('/sounds/notification.mp3').play().catch(() => {});
    }
  }, [notifications]);

  // Headless component - renders nothing visually
  return null;
}