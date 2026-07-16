
/**
 * PURPOSE & SUMMARY:
 * This file handles the critical "Incoming Gig" alert for drivers. It exports an animated, 
 * time-sensitive React component (`DriverRequestPopup`) that forces the driver to accept 
 * or decline a new delivery/ride before the timer runs out.
 * * WHAT IT ACTUALLY DOES:
 * - Urgency Engine: Runs a real-time countdown timer. If the driver doesn't click "Accept" 
 * before it hits zero, it automatically fires the `onDecline` callback to pass the gig to someone else.
 * - Dynamic UI: Automatically changes themes, icons, and gradient colors based on whether 
 * the request is a package delivery (blue), ride-share (purple), or food order (orange).
 * - Instant Math: Calculates and displays the total earnings (base + tip + surge) and 
 * breaks down the value into an "earnings per minute" metric so the driver can make a fast decision.
 * - Contextual Details: Conditionally renders specific data blocks depending on the gig 
 * (e.g., showing package dimensions, number of passengers for rides, or item counts for food).
 * * LINKS & DEPENDENCIES:
 * - Animations: Powered heavily by `framer-motion` (`AnimatePresence`, `motion`).
 * - Types: Pulls the `DriverRequest` interface from `../hooks/driverRequestService`.
 * - UI: Uses standard local components (`Card`, `Button`, `Badge`, `Avatar`) and `lucide-react` icons.
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Avatar } from '../../../components/ui/avatar';
import { 
  Package, 
  MapPin, 
  Clock, 
  DollarSign, 
  TrendingUp, 
  Star, 
  Navigation,
  X,
  CheckCircle,
  AlertCircle,
  Timer,
  Zap,
  Award,
  ShoppingBag,
  Utensils,
  Car
} from 'lucide-react';
import { DriverRequest } from '../hooks/driverRequestService';
import { useNotificationSound } from '../../shared/hooks/useNotificationSound';

interface DriverRequestPopupProps {
  request: DriverRequest | null;
  onAccept: (requestId: string) => void;
  onDecline: (requestId: string) => void;
  onClose: () => void;
}

const getServiceIcon = (type: string) => {
  switch (type) {
    case 'package': return Package;
    case 'ride': return Car;
    case 'food': return Utensils;
    default: return Package;
  }
};

const getServiceColor = (type: string) => {
  switch (type) {
    case 'package': return 'from-blue-500 to-cyan-500';
    case 'ride': return 'from-purple-500 to-pink-500';
    case 'food': return 'from-orange-500 to-red-500';
    default: return 'from-blue-500 to-cyan-500';
  }
};

const getServiceBadgeColor = (type: string) => {
  switch (type) {
    case 'package': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
    case 'ride': return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
    case 'food': return 'bg-orange-500/20 text-orange-300 border-orange-500/30';
    default: return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
  }
};

export function DriverRequestPopup({ request, onAccept, onDecline, onClose }: DriverRequestPopupProps) {
  const [timeLeft, setTimeLeft] = useState(request?.acceptanceDeadline || 15);
  const [isAccepting, setIsAccepting] = useState(false);
  const { playSound } = useNotificationSound('/notification.mp3');

  useEffect(() => {
    if (!request) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          onDecline(request.id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [request, onDecline]);

  useEffect(() => {
    if (request) {
      setTimeLeft(request.acceptanceDeadline);
      setIsAccepting(false);
      
      playSound();
    }
  }, [request, playSound]);

  if (!request) return null;

  const ServiceIcon = getServiceIcon(request.type);
  const serviceColor = getServiceColor(request.type);
  const serviceBadgeColor = getServiceBadgeColor(request.type);
  const progressPercentage = (timeLeft / request.acceptanceDeadline) * 100;

  const handleAccept = () => {
    setIsAccepting(true);
    setTimeout(() => {
      onAccept(request.id);
    }, 500);
  };

  // Calculate earnings carefully to avoid NaN
  const safePayout = request.payout || 0;
  const safeTip = request.tip || 0;
  const safeSurge = request.surge || 0;
  const totalEarnings = safePayout + safeTip + safeSurge;

  // Determine display title
  const displayTitle = request.customTitle 
    ? request.customTitle 
    : `New ${request.type.charAt(0).toUpperCase() + request.type.slice(1)} Request`;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[9999] flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0, y: 50 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0, y: 50 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-2xl"
        >
          <Card className="relative overflow-hidden border-2 border-white/10 bg-linear-to-br from-gray-900 via-gray-800 to-gray-900 shadow-2xl">
            {/* Animated background gradient */}
            <div className={`absolute inset-0 bg-linear-to-br ${serviceColor} opacity-5`} />
            
            {/* Timer Progress Bar */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gray-800">
              <motion.div
                className={`h-full bg-linear-to-r ${serviceColor}`}
                initial={{ width: '100%' }}
                animate={{ width: `${progressPercentage}%` }}
                transition={{ duration: 0.1, ease: 'linear' }}
              />
            </div>

            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-gray-800/50 hover:bg-gray-700/50 transition-colors"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>

            <div className="p-6 pt-8 space-y-6">
              {/* Header with timer */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className={`p-4 rounded-2xl bg-linear-to-br ${serviceColor} shadow-lg`}
                  >
                    <ServiceIcon className="w-8 h-8 text-white" />
                  </motion.div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">New {request.type.charAt(0).toUpperCase() + request.type.slice(1)} Request</h2>
                    <Badge className={serviceBadgeColor}>
                      {request.priority === 'express' && <Zap className="w-3 h-3 mr-1" />}
                      {request.priority.toUpperCase()}
                    </Badge>
                  </div>
                </div>

                {/* Timer */}
                <motion.div
                  animate={timeLeft <= 5 ? { scale: [1, 1.15, 1] } : {}}
                  transition={{ duration: 0.5, repeat: timeLeft <= 5 ? Infinity : 0 }}
                  className="text-center"
                >
                  <div className={`text-4xl font-bold ${timeLeft <= 5 ? 'text-red-400' : 'text-green-400'}`}>
                    {timeLeft}s
                  </div>
                  <div className="text-sm text-gray-400 flex items-center gap-1">
                    <Timer className="w-3 h-3" />
                    Time to accept
                  </div>
                </motion.div>
              </div>

              {/* Earnings highlight */}
              <motion.div
                animate={{ scale: [1, 1.02, 1] }}
                transition={{ repeat: Infinity, duration: 3 }}
                className={`p-4 rounded-xl bg-linear-to-br ${serviceColor} shadow-lg`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-white/20">
                      <DollarSign className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <div className="text-sm text-white/80">Total Earnings</div>
                      <div className="text-3xl font-bold text-white">${totalEarnings.toFixed(2)}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-white/80">Base: ${safePayout.toFixed(2)}</div>
                    {safeTip > 0 && (
                      <div className="text-sm text-white/80">Tip: +${safeTip.toFixed(2)}</div>
                    )}
                    {safeSurge > 0 && (
                      <div className="text-sm text-white flex items-center justify-end gap-1">
                        <TrendingUp className="w-3 h-3" />
                        Surge: +${safeSurge.toFixed(2)}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>

              {/* Customer info - Show Sender & Receiver */}
              <div className="grid grid-cols-2 gap-3">
                {/* Sender Info */}
                {request.senderName && (
                  <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20">
                    <div className="text-xs text-green-400 mb-2 font-semibold">SENDER</div>
                    <div className="flex items-center gap-3">
                      <Avatar className="w-10 h-10 border-2 border-green-500/30">
                        <div className="w-full h-full bg-linear-to-br from-green-500 to-emerald-500 flex items-center justify-center text-white font-bold">
                          {request.senderName.charAt(0)}
                        </div>
                      </Avatar>
                      <div>
                        <div className="font-semibold text-white text-sm">{request.senderName}</div>
                        {request.senderPhone && (
                          <div className="text-xs text-gray-400">{request.senderPhone}</div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Receiver Info */}
                {request.receiverName && (
                  <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20">
                    <div className="text-xs text-red-400 mb-2 font-semibold">RECEIVER</div>
                    <div className="flex items-center gap-3">
                      <Avatar className="w-10 h-10 border-2 border-red-500/30">
                        <div className="w-full h-full bg-linear-to-br from-red-500 to-rose-500 flex items-center justify-center text-white font-bold">
                          {request.receiverName.charAt(0)}
                        </div>
                      </Avatar>
                      <div>
                        <div className="font-semibold text-white text-sm">{request.receiverName}</div>
                        {request.receiverPhone && (
                          <div className="text-xs text-gray-400">{request.receiverPhone}</div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Fallback: Show customer info if sender/receiver not available */}
                {!request.senderName && !request.receiverName && (
                  <div className="col-span-2 flex items-center justify-between p-4 rounded-xl bg-gray-800/50 border border-white/5">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-12 h-12 border-2 border-white/10">
                        <div className="w-full h-full bg-linear-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold">
                          {request.customerName.charAt(0)}
                        </div>
                      </Avatar>
                      <div>
                        <div className="font-semibold text-white">{request.customerName}</div>
                        <div className="flex items-center gap-1 text-sm text-gray-400">
                          <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                          <span>{request.customerRating.toFixed(1)}</span>
                          {request.customerTripCount !== undefined && (
                            <>
                              <span className="mx-1">•</span>
                              <span>{request.customerTripCount} trips</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    {request.priority === 'express' && (
                      <Badge className="bg-yellow-500/20 text-yellow-300 border-yellow-500/30">
                        <Zap className="w-3 h-3 mr-1" />
                        Priority Customer
                      </Badge>
                    )}
                  </div>
                )}
              </div>

              {/* Trip details grid */}
              <div className="grid grid-cols-3 gap-4">
                <div className="p-3 rounded-lg bg-gray-800/50 border border-white/5 text-center">
                  <Navigation className="w-5 h-5 text-blue-400 mx-auto mb-2" />
                  <div className="text-xl font-bold text-white">{request.distance.toFixed(1)} mi</div>
                  <div className="text-xs text-gray-400">Distance</div>
                </div>
                <div className="p-3 rounded-lg bg-gray-800/50 border border-white/5 text-center">
                  <Clock className="w-5 h-5 text-green-400 mx-auto mb-2" />
                  <div className="text-xl font-bold text-white">{request.estimatedTime} min</div>
                  <div className="text-xs text-gray-400">Est. Time</div>
                </div>
                <div className="p-3 rounded-lg bg-gray-800/50 border border-white/5 text-center">
                  <Award className="w-5 h-5 text-yellow-400 mx-auto mb-2" />
                  <div className="text-xl font-bold text-white">${(totalEarnings / request.estimatedTime).toFixed(2)}</div>
                  <div className="text-xs text-gray-400">Per Minute</div>
                </div>
              </div>

              {/* Service-specific details */}
              {request.packageDetails && (
                <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Package className="w-4 h-4 text-blue-400" />
                    <span className="text-sm font-semibold text-blue-300">Package Details</span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-sm">
                    <div>
                      <span className="text-gray-400">Size:</span>
                      <span className="text-white ml-2">{request.packageDetails.size}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">Weight:</span>
                      <span className="text-white ml-2">{request.packageDetails.weight}</span>
                    </div>
                    {request.packageDetails.fragile && (
                      <div className="flex items-center gap-1 text-orange-400">
                        <AlertCircle className="w-3 h-3" />
                        <span>Fragile</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {request.rideDetails && (
                <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Car className="w-4 h-4 text-purple-400" />
                    <span className="text-sm font-semibold text-purple-300">Ride Details</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-gray-400">Passengers:</span>
                      <span className="text-white ml-2">{request.rideDetails.passengers}</span>
                    </div>
                    {request.rideDetails.luggageCount && (
                      <div>
                        <span className="text-gray-400">Luggage:</span>
                        <span className="text-white ml-2">{request.rideDetails.luggageCount}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {request.foodDetails && (
                <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Utensils className="w-4 h-4 text-orange-400" />
                    <span className="text-sm font-semibold text-orange-300">Food Order Details</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-gray-400">Restaurant:</span>
                      <span className="text-white ml-2">{request.foodDetails.restaurant}</span>
                    </div>
                    <div>
                      <span className="text-gray-400">Items:</span>
                      <span className="text-white ml-2">{request.foodDetails.itemCount}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Locations */}
              <div className="space-y-3">
                <div className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <div className="w-0.5 h-full bg-linear-to-b from-green-500 to-red-500" />
                  </div>
                  <div className="flex-1 space-y-3">
                    <div className="p-3 rounded-lg bg-gray-800/50 border border-green-500/20">
                      <div className="text-xs text-green-400 mb-1">PICKUP</div>
                      <div className="text-sm text-white font-medium">{request.pickup.address}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-gray-800/50 border border-red-500/20">
                      <div className="text-xs text-red-400 mb-1">DROPOFF</div>
                      <div className="text-sm text-white font-medium">{request.dropoff.address}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-3 pt-2">
                <Button
                  onClick={() => onDecline(request.id)}
                  variant="outline"
                  className="flex-1 h-14 text-base border-red-500/30 hover:bg-red-500/10 hover:border-red-500/50 text-red-300"
                  disabled={isAccepting}
                >
                  <X className="w-5 h-5 mr-2" />
                  Decline
                </Button>
                <Button
                  onClick={handleAccept}
                  className={`flex-1 h-14 text-base bg-linear-to-r ${serviceColor} hover:opacity-90 text-white shadow-lg relative overflow-hidden`}
                  disabled={isAccepting}
                >
                  {isAccepting && (
                    <motion.div
                      initial={{ x: '-100%' }}
                      animate={{ x: '100%' }}
                      transition={{ duration: 0.5 }}
                      className="absolute inset-0 bg-white/20"
                    />
                  )}
                  <CheckCircle className="w-5 h-5 mr-2" />
                  {isAccepting ? 'Accepting...' : 'Accept Request'}
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}