import { CardContent } from "../../../components/ui/card";
import { Button } from "../../../components/ui/button";
import { CheckCircle, ArrowRight, MapPin, Clock } from "lucide-react";
import { DeliveryRequest } from "../../../App";
import { motion } from "framer-motion";
import { AnimatedSection, AnimatedCard } from "../../../components/common/AnimatedSection";

type DriverJobSuccessProps = {
  request: DeliveryRequest;
  earnings: number;
  onBackToBoard: () => void;
};

export function DriverJobSuccess({ request, earnings, onBackToBoard }: DriverJobSuccessProps) {
  // Safe defaults if fields are missing (though they shouldn't be with "Real" data)
  const distance = request.distance || 0;
  const basePrice = earnings * 0.6;
  const bonusPrice = earnings * 0.4;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        
        {/* Success Animation */}
        <AnimatedSection className="text-center">
          <motion.div
            className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
          >
            <CheckCircle className="w-12 h-12 text-green-600" />
          </motion.div>
          <motion.h1 
            className="text-4xl font-bold text-gray-900 dark:text-white mb-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            Delivered!
          </motion.h1>
          <motion.p 
            className="text-muted-foreground"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            Job completed successfully.
          </motion.p>
        </AnimatedSection>

        {/* Earnings Card */}
        <AnimatedCard className="border-green-200 dark:border-green-900 shadow-lg bg-green-50/50 dark:bg-green-950/20" delay={0.2}>
          <CardContent className="p-8 text-center">
            <p className="text-sm font-semibold text-green-700 dark:text-green-400 uppercase tracking-widest mb-1">Total Earnings</p>
            <div className="flex items-center justify-center text-green-700 dark:text-green-400">
               <span className="text-6xl font-black">${earnings.toFixed(2)}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Added to wallet balance</p>
          </CardContent>
        </AnimatedCard>

        {/* Details Card */}
        <AnimatedCard delay={0.4}>
          <CardContent className="p-6 space-y-4">
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide border-b pb-2">Trip Summary</h3>
            
            <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                        <MapPin className="w-3 h-3" /> Distance
                    </div>
                    <span className="font-bold text-lg">{distance.toFixed(1)} mi</span>
                </div>
                <div className="flex flex-col p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                        <Clock className="w-3 h-3" /> Estimate
                    </div>
                    <span className="font-bold text-lg">Completed</span>
                </div>
            </div>

            <div className="space-y-2 pt-2">
                <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Base Fare</span>
                    <span>${basePrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Distance & Demand</span>
                    <span>${bonusPrice.toFixed(2)}</span>
                </div>
                <div className="border-t pt-2 mt-2 flex justify-between font-bold">
                    <span>Total</span>
                    <span>${earnings.toFixed(2)}</span>
                </div>
            </div>
          </CardContent>
        </AnimatedCard>

        {/* Action Button */}
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
        >
            <Button 
            size="lg" 
            className="w-full h-14 text-lg bg-blue-600 hover:bg-blue-700 shadow-xl rounded-xl"
            onClick={onBackToBoard}
            >
            Find Next Job <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
        </motion.div>

      </div>
    </div>
  );
}