import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  runTransaction,
  serverTimestamp
} from "firebase/firestore";
import { AnimatePresence, motion } from "framer-motion";
import jsPDF from "jspdf";
import {
  Camera,
  CheckCircle,
  Clock,
  Download,
  FileText,
  Home,
  Loader2,
  Package as PackageIcon,
  Share2,
  Star,
  Truck
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner"; // Assuming you have sonner or similar toast
import { DeliveryRequest } from "../../../App";
import { AnimatedCard, AnimatedSection } from "../../../components/common/AnimatedSection";
import { ImageWithFallback } from "../../../components/Image/ImageWithFallback";
import { Avatar, AvatarFallback, AvatarImage } from "../../../components/ui/avatar";
import { Badge } from "../../../components/ui/badge";
import { Button } from "../../../components/ui/button";
import { CardContent } from "../../../components/ui/card";
import { db } from "../../../firebaseConfig";

type DeliveryConfirmationProps = {
  request: DeliveryRequest;
  onStartNew: () => void;
};

// Define type for fetched driver data
type DriverData = {
  name: string;
  photoUrl?: string;
  rating?: number;
  ratingCount?: number; // Added to calculate average
  vehicleModel?: string;
  vehicleColor?: string;
  vehiclePlate?: string;
};

export function DeliveryConfirmation({
  request,
  onStartNew,
}: DeliveryConfirmationProps) {
  const navigate = useNavigate();
  const [hoverRating, setHoverRating] = useState(0);
  // State for Data
  const [driverData, setDriverData] = useState<DriverData | null>(null);
  const [liveOrderData, setLiveOrderData] = useState<DeliveryRequest>(request); // Holds real-time order updates
  const [loadingDriver, setLoadingDriver] = useState(true);

  // State for Rating System
  const [userRating, setUserRating] = useState<number>(0);
  const [feedback, setFeedback] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // 1. LISTEN TO REAL-TIME ORDER UPDATES (Photo & Rating Status)
  useEffect(() => {
    if (!request.id) return;
    
    // UPDATED: Listen to 'packageRequests' to match Driver App
    const orderRef = doc(db, "packageRequests", request.id);
    const unsubscribe = onSnapshot(orderRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setLiveOrderData((prev) => ({ ...prev, ...data }));
        
        // If order is already rated, lock the UI
        if (data.isRated) {
            setReviewSubmitted(true);
            setUserRating(data.rating || 0);
        }
      }
    });

    return () => unsubscribe();
  }, [request.id]);

  // 2. FETCH DRIVER DATA (Targeting 'drivers' collection)
  useEffect(() => {
    const fetchDriver = async () => {
      if (!request.driverId) {
        setLoadingDriver(false);
        return;
      }

      try {
        // UPDATED: Fetch from 'drivers' to get the public profile info
        const driverDocRef = doc(db, "drivers", request.driverId);
        const driverSnap = await getDoc(driverDocRef);

        if (driverSnap.exists()) {
          const rawData = driverSnap.data();
          
          // Calculate rating from lifetimeStats (matching useDriverProfile)
          const stats = rawData.lifetimeStats || { ratingSum: 0, ratingCount: 0 };
          const calculatedRating = stats.ratingCount > 0 
            ? (stats.ratingSum / stats.ratingCount) 
            : 5.0;

          setDriverData({
            name: rawData.personalInfo ? `${rawData.personalInfo.firstName} ${rawData.personalInfo.lastName}` : "Driver",
            photoUrl: rawData.photoUrl,
            rating: calculatedRating,
            ratingCount: stats.ratingCount,
            vehicleModel: rawData.vehicleInfo?.vehicleModel,
            vehicleColor: rawData.vehicleInfo?.vehicleColor,
            vehiclePlate: rawData.vehicleInfo?.licensePlate
          });
        }
      } catch (error) {
        console.error("Error fetching driver details:", error);
      } finally {
        setLoadingDriver(false);
      }
    };

    fetchDriver();
  }, [request.driverId]);

  // --- 3. THE FINAL ROBUST RATING SUBMISSION ---
  const handleSubmitFeedback = async () => {
    if (userRating === 0) {
      toast.error("Please select a star rating");
      return;
    }
    if (!request.id || !request.driverId) {
      toast.error("Missing order information");
      return;
    }

    setIsSubmittingReview(true);

    try {
      // REFERENCES - Pointing to the collections your Driver App uses
      const driverRef = doc(db, "drivers", request.driverId);
      const orderRef = doc(db, "packageRequests", request.id);

      await runTransaction(db, async (transaction) => {
        // A. READ
        const driverDoc = await transaction.get(driverRef);
        const orderDoc = await transaction.get(orderRef);

        if (!orderDoc.exists()) throw "Order not found!";
        if (orderDoc.data().isRated) throw "You have already rated this delivery.";

        // B. PREPARE DRIVER STATS
        let newStats = {
            ratingSum: userRating,
            ratingCount: 1,
            totalDeliveries: 1,
            totalEarnings: 0
        };

        if (driverDoc.exists()) {
            const data = driverDoc.data();
            const currentStats = data.lifetimeStats || { ratingSum: 0, ratingCount: 0, totalDeliveries: 0 };
            
            newStats = {
                ...currentStats,
                // Add new stars to the pile
                ratingSum: (currentStats.ratingSum || 0) + userRating,
                // Increment count
                ratingCount: (currentStats.ratingCount || 0) + 1,
                // totalDeliveries is usually handled by status changes, but safe to preserve
                totalDeliveries: currentStats.totalDeliveries || 0 
            };
        }

        // C. WRITE UPDATES

        // 1. Update Order (Triggers useDriverStats calculation)
        transaction.update(orderRef, {
            rating: userRating,
            feedback: feedback,
            isRated: true,
            ratedAt: serverTimestamp()
        });

        // 2. Update Driver Profile (Triggers useDriverProfile visual)
        transaction.set(driverRef, {
            lifetimeStats: newStats
        }, { merge: true });

      });

      // D. UI FEEDBACK
      setReviewSubmitted(true);
      toast.success("Feedback sent! Driver profile updated.");

      // Immediate Local Update for smooth UX
      setDriverData(prev => {
          if(!prev) return null;
          // Reverse engineer the previous sum to add the new rating locally
          const prevSum = (prev.rating || 5) * (prev.ratingCount || 0);
          const newCount = (prev.ratingCount || 0) + 1;
          const newAvg = (prevSum + userRating) / newCount;
          
          return {
              ...prev,
              rating: newAvg,
              ratingCount: newCount
          };
      });

    } catch (error) {
      console.error("Error submitting review:", error);
      toast.error(typeof error === 'string' ? error : "Failed to submit review.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  // --- 2. FUNCTIONAL: DOWNLOAD RECEIPT (PDF) ---
  const handleDownloadReceipt = () => {
    try {
      const doc = new jsPDF();
      const margin = 20;
      let yPos = 20;

      // Header
      doc.setFontSize(22);
      doc.setTextColor(40, 40, 40);
      doc.text("Delivery Receipt", margin, yPos);
      
      yPos += 10;
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Order ID: #${request.id?.slice(0, 8).toUpperCase() || 'N/A'}`, margin, yPos);
      doc.text(`Date: ${new Date().toLocaleDateString()}`, 150, yPos);

      yPos += 15;
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, yPos, 190, yPos);
      
      // Pickup / Dropoff
      yPos += 15;
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text("Route Details", margin, yPos);
      
      yPos += 10;
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text("FROM:", margin, yPos);
      doc.setTextColor(0, 0, 0);
      doc.text(request.pickupAddress, margin + 20, yPos, { maxWidth: 150 });
      
      yPos += 15;
      doc.setTextColor(100, 100, 100);
      doc.text("TO:", margin, yPos);
      doc.setTextColor(0, 0, 0);
      doc.text(request.dropoffAddress, margin + 20, yPos, { maxWidth: 150 });

      // Package Info
      yPos += 20;
      doc.setFontSize(14);
      doc.text("Package Details", margin, yPos);
      yPos += 10;
      doc.setFontSize(10);
      doc.text(`Recipient: ${request.dropoffName}`, margin, yPos);
      yPos += 6;
      doc.text(`Type: ${request.packageSize} (${request.packageWeight})`, margin, yPos);
      yPos += 6;
      doc.text(`Vehicle: ${request.vehicleType}`, margin, yPos);

      // Cost
      yPos += 20;
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, yPos, 190, yPos);
      yPos += 15;
      
      doc.setFontSize(16);
      doc.text("Total Paid:", margin, yPos);
      doc.setTextColor(22, 163, 74); // Green color
      doc.setFont("helvetica", "bold");
      doc.text(`$${request.estimatedPrice.toFixed(2)}`, 160, yPos);

      // Footer
      yPos += 30;
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.setFont("helvetica", "normal");
      doc.text("Thank you for using our delivery service.", margin, yPos);

      doc.save(`Receipt_${request.id?.slice(0, 8)}.pdf`);
      toast.success("Receipt downloaded successfully");
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate receipt");
    }
  };

  // --- 3. FUNCTIONAL: SHARE DELIVERY ---
  const handleShare = async () => {
    const shareData = {
      title: 'Delivery Receipt',
      text: `My package was delivered! Order #${request.id?.slice(0, 8).toUpperCase()}`,
      url: window.location.origin // Or a specific tracking link
    };

    // Check 1: Is the API even available?
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        toast.success("Shared successfully!");
      } catch (err) {
        // Logic for when the user opens the share sheet but clicks "Cancel"
        console.log("Share dismissed by user");
      }
    } else {
      // Check 2: Fallback to Clipboard for Desktop/Insecure connections
      try {
        const shareText = `${shareData.text} \nView here: ${shareData.url}`;
        await navigator.clipboard.writeText(shareText);
        toast.success("Link copied to clipboard! (Share API not supported)");
      } catch (clipboardErr) {
        console.error("Clipboard also failed:", clipboardErr);
        toast.error("Sharing failed. Please copy the URL manually.");
      }
    }
  };

  // Fallback Logic
  const driverName = driverData?.name || "Your Driver";
  const driverPhoto = driverData?.photoUrl || `https://ui-avatars.com/api/?name=${driverName}&background=random`;
  const driverRating = driverData?.rating || 5.0;
  const driverVehicle = driverData?.vehicleModel
    ? `${driverData.vehicleColor || ''} ${driverData.vehicleModel}`
    : "Delivery Vehicle";

  // Use liveOrderData for the photo, fallback to request prop
  const proofOfDeliveryUrl = liveOrderData.deliveryPhotoUrl || request.deliveryPhotoUrl;
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-4xl mx-auto px-4">
        
        {/* Navigation Header */}
        <div className="flex justify-between mb-6">
            <Button variant="ghost" onClick={() => navigate('/')}>
                <Home className="w-4 h-4 mr-2" /> Home
            </Button>
            <Button variant="ghost" onClick={() => navigate('/order-history')}>
                <FileText className="w-4 h-4 mr-2" /> Order History
            </Button>
        </div>

        {/* Success Header */}
        <AnimatedSection className="text-center mb-8">
          <motion.div
            className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
          >
            <CheckCircle className="w-16 h-16 text-green-600 dark:text-green-500" />
          </motion.div>
          <h1 className="text-4xl mb-2 font-semibold">Delivery Complete!</h1>
          <p className="text-lg text-muted-foreground">
            Your package has been successfully delivered
          </p>
        </AnimatedSection>

        {/* Delivery Summary */}
        <AnimatedCard className="mb-6">
          <CardContent className="p-8">
            <div className="grid md:grid-cols-2 gap-8 mb-6">
              
              {/* --- PROOF OF DELIVERY PHOTO --- */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 font-medium">
                  <Camera className="w-5 h-5 text-blue-500" />
                  Proof of Delivery
                </h3>
                <div className="relative h-64 bg-muted/30 rounded-lg overflow-hidden border-2 border-dashed border-gray-200 dark:border-gray-700 group">
                  {proofOfDeliveryUrl ? (
                    <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }} 
                        className="w-full h-full"
                    >
                        <ImageWithFallback
                        src={proofOfDeliveryUrl}
                        alt="Delivered package"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 cursor-pointer"
                        onClick={() => window.open(proofOfDeliveryUrl, '_blank')}
                        />
                         <Badge className="absolute top-3 right-3 bg-green-600 text-white shadow-md z-10">
                            Verified Photo
                        </Badge>
                    </motion.div>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground">
                      <Loader2 className="w-10 h-10 mb-2 animate-spin text-blue-500" />
                      <span className="text-sm font-medium">Waiting for driver photo...</span>
                    </div>
                  )}
                 
                </div>
              </div>

              {/* Recipient Signature / Info */}
              <div>
                <h3 className="mb-3 font-medium">Recipient Details</h3>
                <div className="h-64 bg-card border-2 border-border rounded-lg flex flex-col items-center justify-center p-6 text-center">
                  <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-4">
                     <CheckCircle className="w-8 h-8 text-blue-600" />
                  </div>
                  <h4 className="text-xl font-bold mb-1">{request.dropoffName}</h4>
                  <p className="text-sm text-muted-foreground mb-4">
                    Confirmed Recipient
                  </p>
                  <Badge variant="outline" className="px-4 py-1">
                    Delivered to Address
                  </Badge>
                </div>
              </div>
            </div>

            {/* Delivery Details */}
            <div className="border-t pt-6 bg-slate-50 dark:bg-slate-900/20 -mx-8 -mb-8 p-8 rounded-b-xl">
              <h3 className="mb-4 font-medium">Trip Summary</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  {/* From */}
                  <div className="flex items-start gap-3">
                    <div className="mt-1">
                        <div className="w-2 h-2 bg-blue-500 rounded-full" />
                        <div className="w-0.5 h-20 bg-border mx-auto my-1" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-muted-foreground uppercase">Pickup</p>
                      <p className="text-sm font-medium">{request.pickupAddress}</p>
                      <p className="text-xs text-muted-foreground">{request.pickupName}</p>
                    </div>
                  </div>

                  {/* To */}
                  <div className="flex items-start gap-3">
                    <div className="mt-1">
                        <div className="w-2 h-2 bg-red-500 rounded-full" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-muted-foreground uppercase">Dropoff</p>
                      <p className="text-sm font-medium">{request.dropoffAddress}</p>
                      <p className="text-xs text-muted-foreground">{request.dropoffName}</p>
                    </div>
                  </div>
                </div>

                {/* Timeline + Package Info */}
                <div className="space-y-3 bg-muted/20 p-4 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="w-4 h-4 text-blue-600" /> Time
                    </div>
                    <span className="text-sm font-medium">15 min</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <PackageIcon className="w-4 h-4 text-blue-600" /> Type
                    </div>
                    <span className="text-sm font-medium capitalize">{request.packageSize} ({request.packageWeight})</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t mt-2">
                    <span className="font-bold">Total Paid</span>
                    <span className="font-bold text-green-600 text-lg">${request.estimatedPrice.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </AnimatedCard>

        {/* --- REAL DRIVER INFO & RATING CARD --- */}
        <AnimatedCard className="mb-6">
          <CardContent className="p-6">
            <h3 className="mb-4 font-medium">Your Driver</h3>
            {loadingDriver ? (
              <div className="flex items-center gap-4 animate-pulse">
                <div className="w-12 h-12 bg-gray-200 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/3" />
                  <div className="h-3 bg-gray-200 rounded w-1/4" />
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-4 mb-6">
                  <Avatar className="w-16 h-16 border-2 border-background shadow-sm">
                    <AvatarImage src={driverPhoto} alt={driverName} />
                    <AvatarFallback>{driverName.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-lg">{driverName}</h4>
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Truck className="w-3 h-3" />
                          <span>{driverVehicle}</span>
                          {driverData?.vehiclePlate && (
                            <span className="bg-muted px-2 py-0.5 rounded text-[10px] ml-1 border font-mono">
                                {driverData.vehiclePlate}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end">
                        <Badge variant="secondary" className="flex gap-1 items-center mb-1">
                          <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                          {/* LOGIC: If count exists and is > 0, show rating (1 decimal). Else show 'New' */}
                          {driverData?.ratingCount && driverData.ratingCount > 0 
                              ? driverData.rating?.toFixed(1) 
                              : "New"}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground">
                          {/* Logic: Show count or 'No trips yet' */}
                          {driverData?.ratingCount 
                              ? `${driverData.ratingCount} ratings` 
                              : 'New Driver'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-slate-900 rounded-xl p-6 border border-slate-100 dark:border-slate-800">
              <AnimatePresence mode="wait">
                {!reviewSubmitted ? (
                  <motion.div
                    key="rating-form"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-4"
                  >
                    <div className="text-center">
                      <p className="text-sm font-medium mb-3">How was your delivery experience?</p>
                      
                      {/* STAR INTERACTION AREA */}
                      <div className="flex justify-center gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            className="focus:outline-none transition-transform hover:scale-110 active:scale-95 p-1"
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() => setUserRating(star)}
                          >
                            <Star
                              // Logic: Fill if star is less than what we are hovering OR what we have clicked
                              className={`w-9 h-9 transition-colors duration-200 ${
                                star <= (hoverRating || userRating)
                                  ? "text-yellow-500 fill-yellow-500 drop-shadow-sm" // GOLDEN STATE
                                  : "text-gray-300 dark:text-gray-600 fill-transparent" // EMPTY STATE
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                      
                      {/* Dynamic Text feedback based on rating */}
                      <div className="h-6">
                        {(hoverRating || userRating) > 0 && (
                          <span className="text-xs font-semibold text-blue-600 dark:text-yellow-500 animate-in fade-in slide-in-from-bottom-1">
                            {hoverRating === 5 ? "Excellent!" : 
                            hoverRating === 4 ? "Good" : 
                            hoverRating === 3 ? "Average" : 
                            hoverRating === 2 ? "Poor" : "Terrible"}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="relative">
                      <textarea
                        className="w-full border border-border bg-background rounded-lg p-3 text-sm focus:ring-2 focus:ring-yellow-500/50 outline-none transition-all resize-none"
                        placeholder={`Write a compliment for ${driverName}...`}
                        rows={3}
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        disabled={isSubmittingReview}
                      ></textarea>
                    </div>

                    <Button
                      className={`w-full ${userRating > 0 ? "bg-blue-600 hover:bg-blue-600 text-white" : ""}`}
                      variant={userRating > 0 ? "default" : "secondary"}
                      disabled={isSubmittingReview || userRating === 0}
                      onClick={handleSubmitFeedback}
                    >
                      {isSubmittingReview ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting...
                        </>
                      ) : (
                        "Submit Feedback"
                      )}
                    </Button>
                  </motion.div>
                ) : (
                  // Success message code...
                  <motion.div className="flex flex-col items-center justify-center py-4">
                      <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-3">
                          <CheckCircle className="w-6 h-6 text-green-600" />
                      </div>
                      <h4 className="font-semibold text-lg">Thank you!</h4>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
              </>
            )}
          </CardContent>
        </AnimatedCard>

        {/* FUNCTIONAL BUTTONS: Download & Share */}
        <div className="grid md:grid-cols-2 gap-4 mb-8">
          <Button variant="outline" className="w-full h-12" onClick={handleDownloadReceipt}>
            <Download className="w-4 h-4 mr-2" />
            Download Receipt
          </Button>
          <Button variant="outline" className="w-full h-12" onClick={handleShare}>
            <Share2 className="w-4 h-4 mr-2" />
            Share Delivery Status
          </Button>
        </div>

        {/* --- START NEW DELIVERY CALL TO ACTION --- */}
        <AnimatedCard className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white shadow-xl transform transition-all hover:scale-[1.01]">
          <CardContent className="p-8 text-center relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
            <div className="absolute bottom-0 left-0 -mb-4 -ml-4 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
            
            <div className="relative z-10">
                <h3 className="text-2xl mb-2 font-semibold tracking-tight">
                Need to Send Another Package?
                </h3>
                <p className="mb-8 text-blue-100 max-w-lg mx-auto">
                Our drivers are nearby and ready to help you with your next delivery immediately.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Button
                    size="lg"
                    className="bg-white text-blue-600 hover:bg-blue-50 hover:scale-105 transition-all w-xl sm:w-auto font-semibold shadow-lg border-0"
                    onClick={onStartNew}
                >
                    <PackageIcon className="w-4 h-4 mr-2" />
                    Start New Delivery
                </Button>
                <Button
                    size="lg"
                    variant="outline"
                    className="border-white/30 text-white bg-transparent hover:bg-white/10 w-xl sm:w-auto"
                    onClick={() => navigate('/')}
                >
                    Back to Dashboard
                </Button>
                </div>
            </div>
          </CardContent>
        </AnimatedCard>

        {/* Footer Info */}
        <div className="text-center mt-8 pb-8 text-sm text-muted-foreground">
          <p className="mt-2 font-mono text-xs opacity-50">
            Order ID: {request.id?.slice(0, 8).toUpperCase() || 'UNKNOWN'}
          </p>
        </div>
      </div>
    </div>
  );
}