import { useEffect, useState } from "react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "../../../firebaseConfig";
import { Card, CardContent } from "../../../components/ui/card";
import { Button } from "../../../components/ui/button";
import { useNavigate } from "react-router-dom";
import { DeliveryRequest } from "../../../App";

type MyDeliveriesProps = {
  userId: string;
};

export function MyDeliveries({ userId }: MyDeliveriesProps) {
  const [deliveries, setDeliveries] = useState<DeliveryRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

useEffect(() => {
    // 1. Handle missing userId explicitly to stop loading immediately
    if (!userId) {
      setLoading(false);
      return;
    }

    setLoading(true); // Ensure loading state starts

    const q = query(collection(db, "requests"), where("userId", "==", userId));

    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const list: DeliveryRequest[] = [];
        snapshot.forEach((doc) => {
          list.push({ id: doc.id, ...doc.data() } as DeliveryRequest);
        });
        setDeliveries(list);
        setLoading(false); // 2. Ensure loading stops on success
      },
      (error) => {
        console.error("Error fetching deliveries:", error);
        setLoading(false); // 3. Ensure loading stops on error
      }
    );

    return () => unsubscribe();
  }, [userId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-gray-500">Loading your deliveries...</p>
      </div>
    );
  }

  if (deliveries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-center">
        <p className="text-gray-500 mb-4">You have no deliveries yet.</p>
        <Button onClick={() => navigate("/request")}>Start a Delivery</Button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-8 px-4">
      <h1 className="text-2xl font-semibold mb-6">My Deliveries</h1>
      <div className="grid gap-4">
        {deliveries.map((req) => (
          <Card key={req.id} className="hover:shadow-md transition">
            <CardContent className="p-4 flex justify-between items-center">
              <div>
                <p className="font-medium">
                  {req.pickupAddress} → {req.dropoffAddress}
                </p>
                <p className="text-sm text-gray-500 capitalize">
                  {req.transportMode} • {req.status}
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() =>
                    navigate(
                      req.status === "delivered"
                        ? `/confirmation/${req.id}`
                        : `/tracking/${req.id}`
                    )
                  }
                > {req.status === "delivered" ? "View" : "Track"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
