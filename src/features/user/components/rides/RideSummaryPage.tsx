import {
  doc,
  getDoc,
  onSnapshot,
  runTransaction,
  serverTimestamp
} from "firebase/firestore";
import { AnimatePresence, motion } from "framer-motion";
import jsPDF from "jspdf";
import {
  Car,
  CheckCircle,
  Clock,
  Download,
  FileText,
  Home,
  Loader2,
  MapPin,
  Share2,
  Star,
  Users
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { AnimatedCard, AnimatedSection } from "../../../../components/common/AnimatedSection";
import { Avatar, AvatarFallback, AvatarImage } from "../../../../components/ui/avatar";
import { Badge } from "../../../../components/ui/badge";
import { Button } from "../../../../components/ui/button";
import { CardContent } from "../../../../components/ui/card";
import { db } from "../../../../firebaseConfig";

// Define type for fetched driver data
type DriverData = {
  name: string;
  photoUrl?: string;
  rating?: number;
  ratingCount?: number; 
  vehicleModel?: string;
  vehicleColor?: string;
  vehiclePlate?: string;
};

export function RideSummaryPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [hoverRating, setHoverRating] = useState(0);
  
  // State for Data
  const [driverData, setDriverData] = useState<DriverData | null>(null);
  const [rideData, setRideData] = useState<any | null>(null); 
  const [loading, setLoading] = useState(true);

  // State for Rating System
  const [userRating, setUserRating] = useState<number>(0);
  const [feedback, setFeedback] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // 1. LISTEN TO REAL-TIME RIDE UPDATES 
  useEffect(() => {
    if (!id) {
        toast.error("Invalid ride ID");
        navigate('/');
        return;
    }
    
    // Listen to 'rideRequests'
    const orderRef = doc(db, "rideRequests", id);
    const unsubscribe = onSnapshot(orderRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = { id: docSnap.id, ...docSnap.data() } as any;
        setRideData(data);
        
        // If order is already rated, lock the UI
        if (data.isRated) {
            setReviewSubmitted(true);
            setUserRating(data.rating || 0);
        }
        setLoading(false);
      } else {
        toast.error("Ride not found");
        navigate('/');
      }
    });

    return () => unsubscribe();
  }, [id, navigate]);

  // 2. FETCH DRIVER DATA 
  useEffect(() => {
    const fetchDriver = async () => {
      if (!rideData?.driverId) return;

      try {
        let driverDocRef = doc(db, "drivers", rideData.driverId);
        let driverSnap = await getDoc(driverDocRef);

        if (!driverSnap.exists()) {
            driverDocRef = doc(db, "users", rideData.driverId);
            driverSnap = await getDoc(driverDocRef);
        }

        if (driverSnap.exists()) {
          const rawData = driverSnap.data();
          
          const stats = rawData.lifetimeStats || { ratingSum: 0, ratingCount: 0 };
          const calculatedRating = stats.ratingCount > 0 
            ? (stats.ratingSum / stats.ratingCount) 
            : (rawData.rating || 5.0);

          setDriverData({
            name: rawData.personalInfo ? `${rawData.personalInfo.firstName} ${rawData.personalInfo.lastName}` : (rawData.name || "Driver"),
            photoUrl: rawData.photoUrl,
            rating: calculatedRating,
            ratingCount: stats.ratingCount,
            vehicleModel: rawData.vehicleInfo?.vehicleModel || rawData.vehicleModel,
            vehicleColor: rawData.vehicleInfo?.vehicleColor || rawData.vehicleColor,
            vehiclePlate: rawData.vehicleInfo?.licensePlate || rawData.licensePlate
          });
        }
      } catch (error) {
        console.error("Error fetching driver details:", error);
      }
    };

    if (rideData && !driverData) {
        fetchDriver();
    }
  }, [rideData?.driverId]);

  // --- 3. THE FINAL ROBUST RATING SUBMISSION ---
  const handleSubmitFeedback = async () => {
    if (userRating === 0) {
      toast.error("Please select a star rating");
      return;
    }
    if (!rideData?.id || !rideData?.driverId) {
      toast.error("Missing ride information");
      return;
    }

    setIsSubmittingReview(true);

    try {
      const driverRef = doc(db, "users", rideData.driverId); // Assumes dual-role structure
      const orderRef = doc(db, "rideRequests", rideData.id);

      await runTransaction(db, async (transaction) => {
        // A. READ
        const driverDoc = await transaction.get(driverRef);
        const orderDoc = await transaction.get(orderRef);

        if (!orderDoc.exists()) throw "Ride not found!";
        if (orderDoc.data().isRated) throw "You have already rated this ride.";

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
                ratingSum: (currentStats.ratingSum || 0) + userRating,
                ratingCount: (currentStats.ratingCount || 0) + 1,
                totalDeliveries: currentStats.totalDeliveries || 0 
            };
        }

        // C. WRITE UPDATES
        transaction.update(orderRef, {
            rating: userRating,
            feedback: feedback,
            isRated: true,
            ratedAt: serverTimestamp()
        });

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

  // --- 4. DOWNLOAD RECEIPT (PDF) ---
  const handleDownloadReceipt = () => {
    if (!rideData) return;
    try {
      const doc = new jsPDF();
      const margin = 20;
      let yPos = 20;

      // Header
      doc.setFontSize(22);
      doc.setTextColor(40, 40, 40);
      doc.text("Ride Receipt", margin, yPos);
      
      yPos += 10;
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Ride ID: #${rideData.id?.slice(0, 8).toUpperCase() || 'N/A'}`, margin, yPos);
      doc.text(`Date: ${new Date().toLocaleDateString()}`, 150, yPos);

      yPos += 15;
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, yPos, 190, yPos);
      
      // Pickup / Dropoff
      yPos += 15;
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text("Trip Details", margin, yPos);
      
      yPos += 10;
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text("PICKUP:", margin, yPos);
      doc.setTextColor(0, 0, 0);
      doc.text(rideData.pickupAddress, margin + 25, yPos, { maxWidth: 145 });
      
      yPos += 15;
      doc.setTextColor(100, 100, 100);
      doc.text("DROPOFF:", margin, yPos);
      doc.setTextColor(0, 0, 0);
      doc.text(rideData.dropoffAddress, margin + 25, yPos, { maxWidth: 145 });

      // Ride Info
      yPos += 20;
      doc.setFontSize(14);
      doc.text("Ride Information", margin, yPos);
      yPos += 10;
      doc.setFontSize(10);
      doc.text(`Rider Name: ${rideData.pickupName}`, margin, yPos);
      yPos += 6;
      doc.text(`Passengers: ${rideData.passengers || 1}`, margin, yPos);
      yPos += 6;
      doc.text(`Vehicle Class: ${rideData.rideType}`, margin, yPos);
      yPos += 6;
      doc.text(`Distance: ${rideData.distance} miles`, margin, yPos);

      // Cost
      yPos += 20;
      doc.setDrawColor(200, 200, 200);
      doc.line(margin, yPos, 190, yPos);
      yPos += 15;
      
      doc.setFontSize(16);
      doc.text("Total Paid:", margin, yPos);
      doc.setTextColor(16, 185, 129); // Emerald color
      doc.setFont("helvetica", "bold");
      doc.text(`$${rideData.estimatedPrice?.toFixed(2)}`, 160, yPos);

      // Footer
      yPos += 30;
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.setFont("helvetica", "normal");
      doc.text("Thank you for riding with Portal.", margin, yPos);

      doc.save(`Ride_Receipt_${rideData.id?.slice(0, 8)}.pdf`);
      toast.success("Receipt downloaded successfully");
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate receipt");
    }
  };

  // --- 5. SHARE RIDE ---
  const handleShare = async () => {
    const shareData = {
      title: 'Portal Ride Receipt',
      text: `Just finished a great ride! Trip #${rideData?.id?.slice(0, 8).toUpperCase()}`,
      url: window.location.origin
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        toast.success("Shared successfully!");
      } catch (err) {
        console.log("Share dismissed by user");
      }
    } else {
      try {
        const shareText = `${shareData.text} \nView here: ${shareData.url}`;
        await navigator.clipboard.writeText(shareText);
        toast.success("Link copied to clipboard!");
      } catch (clipboardErr) {
        toast.error("Sharing failed. Please copy the URL manually.");
      }
    }
  };

  if (loading || !rideData) {
      return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center">
            <Loader2 className="w-10 h-10 animate-spin text-emerald-600 mb-4" />
            <p className="text-muted-foreground">Loading ride summary...</p>
        </div>
      );
  }

  // Fallback Logic
  const driverName = driverData?.name || "Your Driver";
  const driverPhoto = driverData?.photoUrl || `https://ui-avatars.com/api/?name=${driverName}&background=random`;
  const driverVehicle = driverData?.vehicleModel
    ? `${driverData.vehicleColor || ''} ${driverData.vehicleModel}`
    : "Ride Vehicle";

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="max-w-4xl mx-auto px-4">
        
        {/* Navigation Header */}
        <div className="flex justify-between mb-6">
            <Button variant="ghost" onClick={() => navigate('/')}>
                <Home className="w-4 h-4 mr-2" /> Home
            </Button>
            <Button variant="ghost" onClick={() => navigate('/order-history')}>
                <FileText className="w-4 h-4 mr-2" /> Ride History
            </Button>
        </div>

        {/* Success Header */}
        <AnimatedSection className="text-center mb-8">
          <motion.div
            className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
          >
            <CheckCircle className="w-16 h-16 text-emerald-600" />
          </motion.div>
          <h1 className="text-4xl mb-2 font-semibold">You've Arrived!</h1>
          <p className="text-lg text-muted-foreground">
            We hope you enjoyed your ride.
          </p>
        </AnimatedSection>

        {/* Delivery Summary */}
        <AnimatedCard className="mb-6">
          <CardContent className="p-0 overflow-hidden">
            {/* Delivery Details */}
            <div className="bg-slate-50 dark:bg-slate-900/20 p-8">
              <h3 className="mb-6 font-semibold text-lg flex items-center gap-2">
                 <MapPin className="w-5 h-5 text-emerald-600" /> Trip Summary
              </h3>
              
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  {/* From */}
                  <div className="flex items-start gap-4">
                    <div className="mt-1 flex flex-col items-center">
                        <div className="w-3 h-3 bg-emerald-500 rounded-full" />
                        <div className="w-0.5 h-20 bg-border mx-auto my-1" />
                        <div className="w-3 h-3 bg-red-500 rounded-full" />
                    </div>
                    <div className="space-y-6">
                        <div>
                            <p className="text-xs font-bold text-muted-foreground uppercase">Pickup</p>
                            <p className="text-sm font-medium mt-1">{rideData.pickupAddress}</p>
                        </div>
                        <div>
                            <p className="text-xs font-bold text-muted-foreground uppercase">Dropoff</p>
                            <p className="text-sm font-medium mt-1">{rideData.dropoffAddress}</p>
                        </div>
                    </div>
                  </div>
                </div>

                {/* Timeline + Ride Info */}
                <div className="space-y-3 bg-card shadow-sm p-5 rounded-xl h-fit">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Users className="w-4 h-4 text-emerald-600" /> Passengers
                    </div>
                    <span className="text-sm font-semibold">{rideData.passengers || 1} Rider(s)</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Car className="w-4 h-4 text-emerald-600" /> Vehicle
                    </div>
                    <span className="text-sm font-semibold capitalize">{rideData.rideType}</span>
                  </div>
                  <div className="flex items-center justify-between border-t pt-2">
                    <span className="font-bold">Total Paid</span>
                    <span className="font-bold text-emerald-600 text-lg">${rideData.estimatedPrice?.toFixed(2)}</span>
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
            {!driverData ? (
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
                          <Car className="w-3 h-3" />
                          <span className="capitalize">{driverVehicle}</span>
                          {driverData?.vehiclePlate && (
                            <span className="bg-muted px-2 py-0.5 rounded text-[10px] ml-1 border font-mono">
                                {driverData.vehiclePlate}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end">
                        <Badge variant="secondary" className="flex gap-1 items-center mb-1 bg-emerald-100 text-emerald-600">
                          <Star className="w-3 h-3 text-emerald-600 fill-emerald-600" />
                          {driverData?.ratingCount && driverData.ratingCount > 0 
                              ? driverData.rating?.toFixed(1) 
                              : "New"}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground">
                          {driverData?.ratingCount ? `${driverData.ratingCount} ratings` : 'New Driver'}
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
                      <p className="text-sm font-medium mb-3">How was your ride?</p>
                          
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
                              <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-600 animate-in fade-in slide-in-from-bottom-1">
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
                            className="w-full border border-border bg-background rounded-lg p-3 text-sm focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all resize-none"
                            placeholder={`Leave a compliment for ${driverName}...`}
                            rows={3}
                            value={feedback}
                            onChange={(e) => setFeedback(e.target.value)}
                            disabled={isSubmittingReview}
                          ></textarea>
                        </div>

                        <Button
                          className={`w-full ${userRating > 0 ? "bg-emerald-600 hover:bg-emerald-600 text-white" : ""}`}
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
                      <motion.div className="flex flex-col items-center justify-center py-4">
                          <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mb-3">
                              <CheckCircle className="w-6 h-6 text-emerald-600" />
                          </div>
                          <h4 className="font-semibold text-lg">Thank you for your feedback!</h4>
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
          <Button variant="outline" className="w-full h-12 hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-100" onClick={handleDownloadReceipt}>
            <Download className="w-4 h-4 mr-2" />
            Download Receipt
          </Button>
          <Button variant="outline" className="w-full h-12 hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-100" onClick={handleShare}>
            <Share2 className="w-4 h-4 mr-2" />
            Share Trip Details
          </Button>
        </div>

        {/* --- START NEW RIDE CALL TO ACTION --- */}
        <AnimatedCard className="bg-gradient-to-r from-emerald-500 to-teal-700 text-white shadow-xl transform transition-all hover:scale-[1.01]">
          <CardContent className="p-8 text-center relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
            <div className="absolute bottom-0 left-0 -mb-4 -ml-4 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
            
            <div className="relative z-10">
                <h3 className="text-2xl mb-2 font-semibold tracking-tight">
                Need another ride?
                </h3>
                <p className="mb-8 text-emerald-100 max-w-lg mx-auto">
                Our drivers are nearby and ready to get you to your next destination.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Button
                    size="lg"
                    variant="outline"
                    className="border-white/30 text-emerald-100 bg-transparent hover:bg-white/10 w-xl sm:w-auto font-semibold"
                    onClick={() => navigate('/ride-request')}
                >
                    <Car className="w-4 h-4 mr-2" />
                    Book a Ride
                </Button>
                <Button
                    size="lg"
                    variant="outline"
                    className="border-white/30 text-white bg-transparent hover:bg-white/10 w-xl sm:w-auto font-semibold"
                    onClick={() => navigate('/')}
                >
                    Back to Home
                </Button>
                </div>
            </div>
          </CardContent>
        </AnimatedCard>

        {/* Footer Info */}
        <div className="text-center mt-8 pb-8 text-sm text-muted-foreground">
          <p className="mt-2 font-mono text-xs opacity-50">
            Ride ID: {rideData.id?.slice(0, 8).toUpperCase() || 'UNKNOWN'}
          </p>
        </div>
      </div>
    </div>
  );
}