import { useState, useEffect, useCallback } from 'react';
import io, { Socket } from 'socket.io-client';
import { toast } from 'sonner';
import { auth } from '../../../firebaseConfig';

// Ensure this matches your server port
const socket = io({
  path: '/socket.io',
  transports: ['websocket'],
  autoConnect: true,
});

export type OrderStatus = 'pending' | 'accepted' | 'picked_up' | 'in_transit' | 'delivered' | 'cancelled';

export interface Location {
  lat: number;
  lng: number;
}

export interface Order {
  id: string; // Internal Room ID (socket room)
  orderId: string; // Readable ID (#ORD-123)
  customerId: string;
  customerName: string;
  driverId?: string;
  driverName?: string;
  pickupLocation: string; // Mapped from address
  dropoffLocation: string; // Mapped from address
  price: number;
  status: OrderStatus;
  pickupPhoto?: string;
  dropoffPhoto?: string;
  driverLocation?: Location;
  
  // Extra fields from your form
  packageSize?: string;
  packageDescription?: string;
  distance?: number;
  estimatedTime?: string;
}

export function useDelivery(role: 'user' | 'driver') {
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [availableJobs, setAvailableJobs] = useState<Order[]>([]);
  const [driverLocation, setDriverLocation] = useState<Location | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    socket.connect();
    setIsConnected(true);

    if (role === 'driver') {
      socket.emit("driver_online");
    }

    // --- LISTENERS ---

    // 1. User: Order Created
    socket.on("order_created_success", (order: Order) => {
      console.log("Order created:", order);
      setCurrentOrder(order);
      // If user, join the chat room
      socket.emit("join_chat", order.id);
    });

    // 2. Driver: Receive Job List
    socket.on("sync_pending_jobs", (orders: Order[]) => {
      setAvailableJobs(orders);
    });

    socket.on("new_job_available", (order: Order) => {
      setAvailableJobs(prev => [...prev, order]);
      if (role === 'driver') toast.info("New Job Available!");
    });

    socket.on("job_taken", (takenRoomId: string) => {
      setAvailableJobs(prev => prev.filter(o => o.id !== takenRoomId));
    });

    // 3. Driver: Acceptance Success
    socket.on("order_accepted_success", (order: Order) => {
      setCurrentOrder(order);
      // Join chat room
      socket.emit("join_chat", order.id);
    });

    // 4. Both: Status Updates
    socket.on("order_status_updated", (order: Order) => {
      setCurrentOrder(order);
      if (role === 'user') {
        toast.info(`Order Status: ${order.status.replace('_', ' ').toUpperCase()}`);
      }
    });

    // 5. User: Tracking
    socket.on("track_driver", (loc: Location) => {
      setDriverLocation(loc);
    });

    // Error Handling
    socket.on("error", (msg: string) => toast.error(msg));

    return () => {
      socket.off("order_created_success");
      socket.off("sync_pending_jobs");
      socket.off("new_job_available");
      socket.off("job_taken");
      socket.off("order_accepted_success");
      socket.off("order_status_updated");
      socket.off("track_driver");
      socket.off("error");
    };
  }, [role]);

  // --- ACTIONS ---

  const createSocketOrder = useCallback((details: any) => {
    // Map form data to server expected structure
    const payload = {
        customerId: details.userId || 'user-1',
        customerName: details.pickupName || 'Valued Customer',
        pickupLocation: details.pickupAddress,
        dropoffLocation: details.dropoffAddress,
        price: details.estimatedPrice,
        // Add these to support both
        serviceType: details.serviceType || 'packages', 
        rideType: details.rideType,
        packageSize: details.packageSize,
        distance: details.distance,
        ...details
    };
    socket.emit("create_order", payload);
  }, []);

  const acceptSocketOrder = useCallback((orderId: string, driverName: string, serviceType: string) => {
    socket.emit("accept_order", { 
      orderId,
      driverId: auth.currentUser?.uid || 'driver-1',
      driverName,
      serviceType // Pass this through
    });
  }, []);

  const updateOrderStatus = useCallback((orderId: string, status: OrderStatus, photo?: string) => {
    socket.emit("update_order_status", { orderId, status, photo });
  }, []);

  const sendLocation = useCallback((orderId: string, location: Location) => {
    socket.emit("share_driver_location", { orderId, location });
  }, []);

  return {
    socket,
    isConnected,
    currentOrder,
    availableJobs,
    driverLocation,
    createSocketOrder,
    acceptSocketOrder,
    updateOrderStatus,
    sendLocation
  };
}