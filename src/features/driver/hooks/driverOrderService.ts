import { runTransaction, doc, serverTimestamp } from "firebase/firestore";
import { db } from "../../../firebaseConfig";

/**
 * Marks an order as delivered AND updates driver stats atomically.
 * This guarantees the driver gets paid if the order is marked complete.
 */
export async function completeDriverDelivery(
  orderId: string, 
  driverId: string, 
  earningsAmount: number,
  serviceType: 'packages' | 'rides'
) {

  // Map the service type to your actual Firestore collection names
  const collectionName = serviceType === 'rides' ? 'rideRequests' : 'packageRequests';

  // ADD THESE LOGS TO DEBUG:
  console.log("DEBUG: Attempting transaction with following parameters:");

  try {
    await runTransaction(db, async (transaction) => {
      // 1. Get Refs
      const orderRef = doc(db, collectionName, orderId); 
      const driverRef = doc(db, "drivers", driverId);

      // 2. READ BOTH DOCUMENTS
      const [orderDoc, driverDoc] = await Promise.all([
        transaction.get(orderRef),
        transaction.get(driverRef)
      ]);

      // 3. VALIDATE EXISTENCE
      if (!orderDoc.exists()) {
        throw new Error(`Order ${orderId} does not exist!`);
      }
      if (!driverDoc.exists()) {
        throw new Error(`Driver profile ${driverId} not found!`);
      }

      const driverData = driverDoc.data();
      const currentStats = driverData.lifetimeStats || { 
        totalEarnings: 0, 
        totalDeliveries: 0, 
        ratingSum: 5, 
        ratingCount: 1 
      };

      // 3. Calculate new totals
      const newStats = {
        ...currentStats,
        totalEarnings: (currentStats.totalEarnings || 0) + earningsAmount,
        totalDeliveries: (currentStats.totalDeliveries || 0) + 1
      };

      // 4. Update Order Status
      transaction.update(orderRef, {
        status: "delivered",
        updatedAt: serverTimestamp(), // Important for "Today's Earnings" calculation
        deliveredAt: serverTimestamp()
      });

      // 5. Update Driver Stats & Set Status to Online
      transaction.update(driverRef, {
        lifetimeStats: newStats,
        status: "online" // Driver is ready for next job
      });
    });

    console.log("Transaction success: Stats updated & Order delivered");
    return true;
  } catch (e) {
    console.error("Transaction failed: ", e);
    throw e;
  }
}