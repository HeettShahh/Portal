import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  orderBy, 
  limit, 
  updateDoc, 
  doc, 
  getDoc,
  Timestamp
} from 'firebase/firestore';
import { db } from '../../../firebaseConfig';

// ✅ FIX: Added rideDetails and foodDetails to the interface
export interface DriverRequest {
  id: string;
  type: 'package' | 'ride' | 'food';
  customTitle?: string;
  customerName: string;
  customerRating: number;
  customerTripCount?: number;
  senderName?: string;
  senderPhone?: string;
  receiverName?: string;
  receiverPhone?: string;
  pickup: {
    address: string;
    lat: number;
    lng: number;
  };
  dropoff: {
    address: string;
    lat: number;
    lng: number;
  };
  distance: number;
  estimatedTime: number;
  payout: number;
  surge?: number;
  tip?: number;
  priority: 'standard' | 'express' | 'scheduled';
  timestamp: Date;
  acceptanceDeadline: number;
  status: string;
  
  // Optional Specific Details
  packageDetails?: {
    size: string;
    weight: string;
    fragile?: boolean;
    description?: string;
  };
  rideDetails?: {
    passengers: number;
    luggageCount?: number;
  };
  foodDetails?: {
    restaurant: string;
    itemCount: number;
  };
}

const IGNORED_REQUESTS_KEY = 'driver_ignored_requests';

export class DriverRequestService {
  private unsubscribe: (() => void) | null = null;
  private ignoredRequestIds: Set<string>;

  constructor() {
    const stored = localStorage.getItem(IGNORED_REQUESTS_KEY);
    this.ignoredRequestIds = new Set(stored ? JSON.parse(stored) : []);
  }

  private saveIgnoredRequests() {
    localStorage.setItem(IGNORED_REQUESTS_KEY, JSON.stringify(Array.from(this.ignoredRequestIds)));
  }

  startListening(driverId: string, onNewRequest: (request: DriverRequest) => void) {
    if (this.unsubscribe) return;

    const q = query(
      collection(db, 'packageRequests'),
      where('status', '==', 'pending'),
      orderBy('createdAt', 'desc'), 
      limit(10) 
    );

    this.unsubscribe = onSnapshot(q, (snapshot) => {
      let foundRequest = false;

      snapshot.docs.forEach((docSnapshot) => {
        if (foundRequest) return; 

        const requestId = docSnapshot.id;
        const data = docSnapshot.data();

        if (this.ignoredRequestIds.has(requestId)) return;

        const createdAt = data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date();
        const now = new Date();
        if ((now.getTime() - createdAt.getTime()) > 30 * 60 * 1000) return;

        const pickupLat = data.pickup?.lat || data.pickupLocation?.latitude || 0;
        const pickupLng = data.pickup?.lng || data.pickupLocation?.longitude || 0;
        const dropoffLat = data.dropoff?.lat || data.dropoffLocation?.latitude || 0;
        const dropoffLng = data.dropoff?.lng || data.dropoffLocation?.longitude || 0;
        
        // --- ROBUST MAPPING ---
        
        // 1. Fix Price ($0 issue) - Check all possible price field names
        const rawPrice = data.price || data.estimatedPrice || data.total || data.amount || data.cost || data.offerAmount || 0;
        const payout = typeof rawPrice === 'string' ? parseFloat(rawPrice.replace('$', '')) : Number(rawPrice);

        // 2. Fix Name ("Valued Customer" issue) - Check nested user objects
        const customerName = 
          data.senderName || 
          data.userName || 
          data.contactName || 
          data.user?.name ||       // Nested user object
          data.sender?.name ||     // Nested sender object
          data.customer?.name || 
          'Valued Customer';

        // 2b. Get Sender and Receiver info explicitly
        const senderName = data.senderName || data.pickupName || data.sender?.name || null;
        const senderPhone = data.senderPhone || data.pickupPhone || data.sender?.phone || null;
        const receiverName = data.receiverName || data.dropoffName || data.recipient?.name || null;
        const receiverPhone = data.receiverPhone || data.dropoffPhone || data.recipient?.phone || null;

        // 3. Fix Title ("pkpk" issue)
        const customTitle = data.title || data.packageTitle || data.itemTitle || data.header || null;

        // Determine type safely
        const requestType = (data.type || 'package') as 'package' | 'ride' | 'food';

        const request: DriverRequest = {
          id: requestId,
          type: requestType,
          customTitle: customTitle,
          customerName: customerName,
          customerRating: data.userRating || 5.0,
          customerTripCount: data.userTripCount || data.completedTrips || data.totalTrips || undefined,
          senderName: senderName || undefined,
          senderPhone: senderPhone || undefined,
          receiverName: receiverName || undefined,
          receiverPhone: receiverPhone || undefined,
          pickup: {
            address: data.pickupAddress || data.pickup?.address || 'Pickup Location',
            lat: pickupLat,
            lng: pickupLng
          },
          dropoff: {
            address: data.dropoffAddress || data.dropoff?.address || 'Dropoff Location',
            lat: dropoffLat,
            lng: dropoffLng
          },
          distance: parseFloat(data.distance || 0),
          estimatedTime: parseFloat(data.duration || 15),
          payout: payout, // Now uses the robust check
          surge: data.surge || 0,
          tip: data.tip || 0,
          priority: data.priority || 'standard',
          timestamp: createdAt,
          acceptanceDeadline: 30,
          status: data.status,

          // ✅ FIX: Map specific details based on type
          packageDetails: requestType === 'package' ? {
            size: data.packageSize || 'Standard',
            weight: data.packageWeight || 'Medium',
            fragile: data.isFragile || false,
            description: data.description || data.notes || ''
          } : undefined,

          rideDetails: requestType === 'ride' ? {
            passengers: Number(data.passengers) || 1,
            luggageCount: Number(data.luggageCount) || 0
          } : undefined,

          foodDetails: requestType === 'food' ? {
            restaurant: data.restaurantName || 'Unknown Restaurant',
            itemCount: Number(data.itemCount) || 1
          } : undefined
        };

        foundRequest = true;
        onNewRequest(request);
      });
    });
  }

  stopListening() {
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }
  }

  async acceptRequest(requestId: string, driverId: string) {
    this.ignoredRequestIds.add(requestId);
    this.saveIgnoredRequests();

    const driverRef = doc(db, 'users', driverId);
    const driverSnap = await getDoc(driverRef);
    const driverData = driverSnap.exists() ? driverSnap.data() : {};

    await updateDoc(doc(db, 'packageRequests', requestId), {
      status: 'accepted',
      driverId: driverId,
      acceptedAt: new Date(),
      driverName: driverData.fullName || driverData.name || 'Driver',
      driverPhone: driverData.phoneNumber || '',
      driverVehicle: driverData.vehicleModel || 'Vehicle',
      driverPlate: driverData.licensePlate || ''
    });
  }

  async declineRequest(requestId: string) {
    this.ignoredRequestIds.add(requestId);
    this.saveIgnoredRequests();
  }
}

export const driverRequestService = new DriverRequestService();