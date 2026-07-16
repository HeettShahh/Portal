import { AnimatePresence, motion } from 'framer-motion';
import { Clock, DollarSign, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { DriverDelivery } from '../hooks/useDriverDeliveries';
import { DriverRouteMap } from './DriverRouteMap';

// --- PROPS DEFINITION ---
type JobOfferModalProps = {
  job: DriverDelivery | null;
  isOpen: boolean;
  onAccept: (id: string) => void;
  onDecline: () => void;
  onSnooze: () => void;
};

export function JobOfferModal({ job, isOpen, onAccept, onDecline, onSnooze }: JobOfferModalProps) {
  const [timeLeft, setTimeLeft] = useState(60); 
  
  // 1. Timer Logic
  useEffect(() => {
    if (!isOpen || !job) return;
    
    // Reset timer whenever a new job opens
    setTimeLeft(60); 
    
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onSnooze(); // Auto-snooze if time runs out
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, job, onSnooze]);

  // If closed or no job, render nothing
  if (!isOpen || !job) return null;

  // --- COORDINATE HANDLING ---
  // Safely extract coordinates. Defaults to New York (MapLibre needs valid numbers)
  // if your DB data is missing or incomplete.
  const pickupCoords = {
    lat: typeof job.pickupLat === 'number' ? job.pickupLat : 40.7484,
    lng: typeof job.pickupLng === 'number' ? job.pickupLng : -73.9857,
  };

  const dropoffCoords = {
    lat: typeof job.dropoffLat === 'number' ? job.dropoffLat : 40.7128,
    lng: typeof job.dropoffLng === 'number' ? job.dropoffLng : -74.0060,
  };


  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          className="fixed inset-0 z-50 flex flex-col bg-slate-900"
          initial={{ opacity: 0, y: 100 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 100 }}
        >
          {/* --- TOP HEADER (Floating Overlay) --- */}
          {/* This sits ON TOP of the map layer */}
          <div className="absolute top-0 left-0 right-0 z-20 p-6 flex justify-between items-start pointer-events-none">
            {/* Top Left: Timer Badge */}
            <div className="pointer-events-auto">
               <Badge 
                 className={`${
                    timeLeft < 15 ? 'bg-red-500 animate-pulse' : 'bg-white text-black'
                 } font-bold text-lg px-3 py-1 shadow-lg transition-colors border-0`}
               >
                  {timeLeft}s
               </Badge>
            </div>

            {/* Top Right: Decline Button */}
            <Button 
                variant="secondary" 
                onClick={onDecline} 
                className="pointer-events-auto rounded-full h-12 w-12 p-0 bg-black/40 text-white hover:bg-black/60 border border-white/10 backdrop-blur-md flex items-center justify-center shadow-lg"
            >
                <X className="w-6 h-6" />
            </Button>
          </div>

          {/* --- FREE MAP LAYER (OpenFreeMap + OSRM) --- */}
          <div className="flex-1 relative w-full h-full bg-slate-800">
             {/* This component handles drawing the route line (Blue),
                 the markers (Green/Red), and fitting the bounds automatically.
                 It costs $0. 
             */}
             <DriverRouteMap 
                pickup={pickupCoords}
                dropoff={dropoffCoords}
                className="h-full w-full"
                // Optional: Recalculate live stats here if you wish
                onRouteCalculated={(details) => {
                    // console.log("Live Route Stats:", details);
                }}
             />
             
             {/* Gradient fade at bottom to blend map seamlessly into the card */}
             <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
          </div>

          {/* --- BOTTOM SHEET (The Offer Card) --- */}
          <motion.div 
            className="bg-white dark:bg-zinc-900 pt-6 pb-8 px-6 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.5)] relative z-10 -mt-10"
            initial={{ y: 200 }}
            animate={{ y: 0 }}
            transition={{ type: "spring", damping: 20 }}
          >
            {/* Drag Handle Indicator */}
            <div className="w-12 h-1.5 bg-gray-300 dark:bg-gray-600 rounded-full mx-auto mb-6" />

            <div className="space-y-6">
                
                {/* 1. Header: Price & Distance Stats */}
                <div className="flex justify-between items-end">
                    <div>
                        <div className="flex items-center gap-2 text-emerald-600 font-bold mb-1">
                            <DollarSign className="w-5 h-5 fill-current" />
                            <span>High Pay Offer</span>
                        </div>
                        <h1 className="text-5xl font-black text-gray-900 dark:text-white tracking-tight">
                            ${job.payment?.toFixed(2) || "0.00"}
                        </h1>
                        <p className="text-sm text-gray-500 font-medium mt-1">Guaranteed (includes tip)</p>
                    </div>
                    <div className="text-right">
                        <p className="text-2xl font-bold text-gray-800 dark:text-gray-200">
                           {job.distance} mi
                        </p>
                        <p className="text-sm text-gray-500">
                           {job.estimatedTime} min est.
                        </p>
                    </div>
                </div>

                {/* 2. Visual Route Details (The "Timeline" Look) */}
                <div className="space-y-0 relative pl-2">
                    {/* Dashed Connecting Line */}
                    <div className="absolute left-[19px] top-3 bottom-3 w-0.5 border-l-2 border-dashed border-gray-300 dark:border-gray-700" />

                    {/* Pickup Section */}
                    <div className="flex gap-4 items-start relative z-10">
                        {/* Green Dot */}
                        <div className="w-4 h-4 mt-1 rounded-full bg-green-500 ring-4 ring-white dark:ring-zinc-900 shadow-sm shrink-0" />
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Pickup</p>
                            <h4 className="font-semibold text-lg text-gray-900 dark:text-white leading-tight truncate pr-4">
                                {job.pickupAddress}
                            </h4>
                        </div>
                    </div>

                    {/* Dropoff Section */}
                    <div className="flex gap-4 items-start relative z-10 pt-6">
                         {/* Red Dot */}
                         <div className="w-4 h-4 mt-1 rounded-full bg-red-500 ring-4 ring-white dark:ring-zinc-900 shadow-sm shrink-0" />
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Dropoff</p>
                            <h4 className="font-semibold text-lg text-gray-900 dark:text-white leading-tight truncate pr-4">
                                {job.dropoffAddress}
                            </h4>
                        </div>
                    </div>
                </div>

                {/* 3. Action Buttons Grid */}
                <div className="grid grid-cols-4 gap-3 pt-4">
                    {/* Snooze/Later Button */}
                    <Button 
                        variant="outline" 
                        className="col-span-1 h-14 flex flex-col items-center justify-center gap-0 rounded-xl border-2 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                        onClick={onSnooze}
                    >
                        <Clock className="w-5 h-5 mb-0.5" />
                        <span className="text-[10px] font-bold uppercase">Later</span>
                    </Button>
                    
                    {/* Big Accept Button */}
                    <Button 
                        className="col-span-3 h-14 text-xl font-black bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-transform"
                        onClick={() => onAccept(job.id)}
                    >
                        Accept Order
                    </Button>
                </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}