import { useState } from 'react';
import { 
  ArrowLeft, 
  MapPin, 
  Package, 
  Clock, 
  Navigation, 
  Zap, 
  CheckCircle, 
  Power, 
  Clock4, 
  Loader2, 
  EyeOff,
  Car,
  Users
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
// UI Components
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Separator } from '../../../components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../../../components/ui/dialog';
import { AnimatedSection } from '../../../components/common/AnimatedSection';
// Hooks & Logic
import { useDriverDeliveries, DriverDelivery } from '../hooks/useDriverDeliveries';
import { useDelivery } from '../../shared/hooks/useDelivery';
import { useDriverProfile } from '../hooks/useDriverProfile';
// MAP COMPONENT
import { DriverRouteMap } from '../components/DriverRouteMap'; 

type DriverJobsPageProps = {
  onBack: () => void;
  onNavigate: (page: string) => void;
};

export function DriverJobsPage({ onBack, onNavigate }: DriverJobsPageProps) {
  const [selectedJob, setSelectedJob] = useState<DriverDelivery | null>(null);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [isAccepting, setIsAccepting] = useState(false);
  const navigate = useNavigate();
  
  // 1. Get Hook Data
  const { 
    getAvailableDeliveries, 
    loading: jobsLoading,
    acceptDelivery, 
    rejectDelivery,
    snoozeDelivery,
    getPriorityColor,
    getPriorityLabel,
    getPackageSizeIcon
  } = useDriverDeliveries();

  const { acceptSocketOrder } = useDelivery('driver');
  const { profile, toggleOnline, loading: profileLoading } = useDriverProfile();

  // 2. Compute the list for rendering
  const availableJobs = getAvailableDeliveries();

  // Handlers
  const handleViewDetails = (job: DriverDelivery) => {
    setSelectedJob(job);
    setShowDetailsDialog(true);
  };

  // 2. Updated parameter type to match your hooks exactly
  const handleAcceptJob = async (jobId: string, serviceType: 'packages' | 'rides') => {
    if (profile?.status !== 'online') {
      toast.error("You must be ONLINE to accept jobs.");
      return;
    }

    setIsAccepting(true);

    try {
      const driverName = profile?.personalInfo 
        ? `${profile.personalInfo.firstName} ${profile.personalInfo.lastName}`.trim()
        : 'Driver';

      // 3. FIX: Provided 3rd argument (serviceType) to acceptSocketOrder
      acceptSocketOrder(jobId, driverName, serviceType);
      
      // 4. FIX: Passed the correctly typed serviceType to Firestore hook
      await acceptDelivery(jobId, serviceType); 
      
      setShowDetailsDialog(false);
      toast.success('Job accepted! Connecting to customer...');
      navigate('/driver-active-deliveries', { state: { orderId: jobId } });
    } catch (error) {
      console.error("Error accepting job:", error);
      toast.error("Failed to accept job. It may have been taken.");
    } finally {
      setIsAccepting(false);
    }
  };

  const handleDeclineJob = () => {
    if (selectedJob) {
      rejectDelivery(selectedJob.id);
      setShowDetailsDialog(false);
      toast.info('Job declined');
    }
  };

  const handleSnoozeJob = () => {
    if (selectedJob) {
      snoozeDelivery(selectedJob.id);
      setShowDetailsDialog(false);
      toast.info('Job snoozed for 5 minutes');
    }
  };

  if (profileLoading || jobsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950">
        <Loader2 className="animate-spin w-8 h-8 text-green-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950">
      {/* Header */}
      <motion.nav 
        className="border-b bg-gradient-to-r from-green-600 to-emerald-600 text-white sticky top-0 z-40 shadow-lg"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={onBack}
                className="text-gray-200 hover:bg-emerald-700 hover:text-white transition-colors"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back
              </Button>
              <h1 className="h-3 text-xl font-bold tracking-tight text-white drop-shadow-sm">Job Board</h1>
            </div>

            {/* Status Toggle Area */}
            <div className="flex items-center gap-4">
              {profile?.status === 'online' && (
                <Badge className="bg-white text-green-600 hidden sm:flex shadow-sm">
                  {availableJobs.length} jobs available
                </Badge>
              )}
              
              <div className="flex items-center gap-3 bg-black/10 dark:bg-black/30 px-4 py-1.5 rounded-full backdrop-blur-md border border-white/10 shadow-sm transition-all">
                <div className="text-right flex flex-col items-end mr-1">
                  <p className="text-[10px] text-white/80 uppercase font-bold tracking-widest leading-tight">Status</p>
                  <p className="text-xs font-black leading-none text-white tracking-narrow shadow-black/10 drop-shadow-sm">
                    {profile?.status === 'online' ? 'ONLINE' : 'OFFLINE'}
                  </p>
                </div>
                
                <Button 
                  size="icon"
                  className={`h-9 w-9 rounded-full shadow-md border-2 border-white/20 transition-all duration-300 ${
                    profile?.status === 'online' 
                      ? 'bg-white text-green-600 hover:bg-gray-100 hover:scale-105'
                      : 'bg-red-500 hover:bg-red-600 text-white hover:scale-105'
                  }`}
                  onClick={() => toggleOnline()}
                >
                  <Power className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        
        {/* Offline Warning */}
        {profile?.status !== 'online' && (
           <AnimatedSection className="mb-6">
             <Card className="bg-slate-800 text-white border-none shadow-xl">
               <CardContent className="flex items-center justify-between p-6">
                 <div className="flex items-center gap-4">
                   <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                   <div>
                     <h3 className="font-bold text-lg">You are currently OFFLINE</h3>
                     <p className="text-slate-300 text-sm">Go online to start receiving requests.</p>
                   </div>
                 </div>
                 <Button onClick={() => toggleOnline()} className="bg-green-600 text-white hover:bg-green-700 font-bold">
                   Go Online
                 </Button>
               </CardContent>
             </Card>
           </AnimatedSection>
        )}

        {/* Jobs List */}
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {profile?.status === 'online' && availableJobs.length > 0 ? (
              availableJobs.map((job, index) => {
                const isRide = job.serviceType === 'rides'; // Check if it's a ride
                
                return (
                <motion.div
                  key={job.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ delay: index * 0.05 }}
                  layout
                >
                  <Card 
                    className={`hover:shadow-lg transition-all cursor-pointer border-l-4 bg-black dark:bg-slate-900 dark:border-slate-800 ${job.isResurfaced ? 'border-l-yellow-500' : isRide ? 'border-l-emerald-500' : 'border-l-blue-500'}`}
                    onClick={() => handleViewDetails(job)}
                  >
                    <CardContent className="pt-6">
                      
                      {job.isResurfaced && (
                        <div className="mb-3 flex items-center gap-2 text-yellow-800 dark:text-yellow-300 bg-yellow-50 dark:bg-yellow-900/30 w-fit px-2 py-1 rounded text-xs font-bold shadow-sm border border-yellow-100 dark:border-yellow-900/50">
                            <Clock4 className="w-3 h-3" /> Still Interested?
                        </div>
                      )}

                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          {/* DYNAMIC ICON: Car for Rides, Package for Packages */}
                          <div className={`text-3xl p-2 rounded-lg border border-gray-100 dark:border-slate-700 ${isRide ? 'bg-emerald-50 dark:bg-emerald-900/20' : 'bg-blue-50 dark:bg-blue-900/20'}`}>
                            {isRide ? <Car className="w-6 h-6 text-emerald-600" /> : getPackageSizeIcon(job.packageSize || 'medium')}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <Badge className={`${isRide ? 'bg-emerald-100 text-emerald-700' : getPriorityColor(job.priority)}`}>
                                {isRide ? 'Passenger Ride' : getPriorityLabel(job.priority)}
                              </Badge>
                              <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1 font-medium">
                                <Clock className="w-3 h-3" />
                                {new Date(job.requestedTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                              </span>
                            </div>
                            {/* DYNAMIC TEXT: Passenger count vs Package size */}
                            <p className="text-sm text-gray-600 dark:text-gray-400 capitalize font-medium">
                              {isRide ? `${job.passengers || 1} Rider(s) • ${job.rideType}` : `${job.packageSize} package`}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`text-2xl font-bold ${isRide ? 'text-emerald-600' : 'text-blue-600'} dark:text-green-500`}>${job.payment.toFixed(2)}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide">Est. payout</p>
                        </div>
                      </div>

                      <Separator className="my-4 dark:bg-slate-800" />

                      <div className="space-y-3">
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-green-600 mt-1 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider">PICKUP</p>
                            <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 line-clamp-1">{job.pickupAddress}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-red-600 mt-1 flex-shrink-0" />
                          <div className="flex-1">
                            <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider">DROPOFF</p>
                            <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 line-clamp-1">{job.dropoffAddress}</p>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex items-center justify-between text-sm bg-muted dark:bg-slate-800 p-3 rounded-lg border border-gray-100 dark:border-slate-700">
                        <div className="flex items-center gap-6">
                          <div className="flex items-center gap-1.5">
                            <Navigation className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            <span className="font-bold text-gray-700 dark:text-gray-200">{job.distance} mi</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                            <span className="font-bold text-gray-700 dark:text-gray-200">{job.estimatedTime} min</span>
                          </div>
                        </div>
                        <Button 
                          size="sm" 
                          className="bg-gradient-to-r bg-green-500 hover:from-green-500 hover:to-blue-600 text-white font-medium shadow-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewDetails(job);
                          }}
                        >
                          View Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )})
            ) : (
              <Card className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-dashed dark:border-slate-700">
                <CardContent className="pt-12 pb-12 text-center">
                  <div className="flex justify-center gap-4 mb-4 text-green-200 dark:text-green-900/50">
                    <Car className="w-16 h-16" />
                    <Package className="w-16 h-16" />
                  </div>
                  <h3 className="text-xl mb-2 font-bold text-gray-700 dark:text-gray-200">No Jobs Available</h3>
                  <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
                    {profile?.status === 'online' 
                      ? "Searching for nearby rides and deliveries. Hang tight!" 
                      : "You are currently offline. Go online to view available jobs."}
                  </p>
                </CardContent>
              </Card>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* --- JOB DETAILS MODAL --- */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-2xl p-3 gap-0 rounded-xl bg-muted dark:bg-slate-950 dark:border-slate-800">
          
          <DialogHeader className="p-4 pb-2">
            <div className="flex items-center justify-between">
               <div className="flex items-center gap-3">
                 <DialogTitle className="text-xl font-bold dark:text-white">Job Details</DialogTitle>
                 {selectedJob && (
                   <Badge className={selectedJob.serviceType === 'rides' ? 'bg-emerald-100 text-emerald-700' : getPriorityColor(selectedJob.priority)}>
                     {selectedJob.serviceType === 'rides' ? 'Passenger Ride' : getPriorityLabel(selectedJob.priority)}
                   </Badge>
                 )}
               </div>
            </div>
            <DialogDescription className="dark:text-gray-400">
              Review details before accepting
            </DialogDescription>
          </DialogHeader>

          {selectedJob && (
            <div className="flex flex-col">
              
              <div className="mx-1 mb-1 rounded-xl dark:bg-green-600/30 p-3 flex items-center justify-between shadow-sm border border-green-500 dark:border-green-500/50">
                <div>
                  <p className="text-xs font-bold text-gray-400 dark:text-emerald-400/60 uppercase tracking-widest mb-1">Payout</p>
                  <p className="text-4xl font-black text-[#22c55e] tracking-tight">
                    ${selectedJob.payment.toFixed(2)}
                  </p>
                </div>
                
                <div className="flex gap-8 text-right">
                   <div>
                      <p className="text-xs font-bold text-gray-400 dark:text-emerald-400/60 uppercase tracking-widest mb-1">Distance</p>
                      <p className="text-xl font-bold text-slate-700 dark:text-slate-200">{selectedJob.distance} mi</p>
                   </div>
                   <div>
                      <p className="text-xs font-bold text-gray-400 dark:text-emerald-400/60 uppercase tracking-widest mb-1">Time</p>
                      <p className="text-xl font-bold text-slate-700 dark:text-slate-200">{selectedJob.estimatedTime} min</p>
                   </div>
                </div>
              </div>

              <div className="w-full h-64 bg-gray-100 dark:bg-slate-900 relative border-y border-gray-100 dark:border-slate-800 mb-6 overflow-hidden rounded-md">
                 <DriverRouteMap 
                    pickup={{
                      lat: selectedJob.pickupLat || 40.7484, 
                      lng: selectedJob.pickupLng || -73.9857 
                    }} 
                    dropoff={{
                      lat: selectedJob.dropoffLat || 40.7128, 
                      lng: selectedJob.dropoffLng || -74.0060
                    }}
                 />
              </div>

              <div className="px-6 space-y-4">
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin className="w-4 h-4 text-green-600 fill-green-600" />
                      <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">Pickup Location</p>
                    </div>
                    <p className="text-base font-medium ml-6 leading-relaxed dark:text-gray-100">
                      {selectedJob.pickupAddress}
                    </p>
                  </div>
                  
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin className="w-4 h-4 text-red-500 fill-red-500" />
                      <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">Dropoff Location</p>
                    </div>
                    <p className="text-base font-medium ml-6 leading-relaxed dark:text-gray-100">
                      {selectedJob.dropoffAddress}
                    </p>
                  </div>
                </div>

                <Separator className="bg-gray-200 dark:bg-gray-400" />

                <div className="grid grid-cols-2 gap-4 pb-2">
                  {/* DYNAMIC DETAILS: Ride vs Package */}
                  {selectedJob.serviceType === 'rides' ? (
                     <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold mb-2 tracking-wide">Ride Request</p>
                        <div className="flex items-center gap-3">
                          <div className="bg-emerald-50 dark:bg-slate-900 p-2 rounded-md border border-emerald-100 dark:border-slate-800">
                            <Car className="w-6 h-6 text-emerald-600" />
                          </div>
                          <div>
                            <p className="capitalize font-bold text-lg dark:text-white">{selectedJob.rideType}</p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1">
                                <Users className="w-3 h-3" /> {selectedJob.passengers} Passengers
                            </p>
                          </div>
                        </div>
                      </div>
                  ) : (
                     <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold mb-2 tracking-wide">Package Size</p>
                        <div className="flex items-center gap-3">
                          <div className="bg-gray-50 dark:bg-slate-900 p-2 rounded-md border border-gray-100 dark:border-slate-800">
                            <span className="text-xl">
                              {getPackageSizeIcon(selectedJob.packageSize || 'medium')}
                            </span>
                          </div>
                          <p className="capitalize font-bold text-lg dark:text-white">{selectedJob.packageSize}</p>
                        </div>
                      </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="p-6 pt-4 gap-3 sm:gap-0 bg-gray-50/50 dark:bg-slate-900/50">
             <div className="flex flex-col gap-3 w-full">
                <Button 
                  className="w-full bg-green-600 dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 font-bold py-6 text-base mt-2 shadow-lg"
                  onClick={() => selectedJob && handleAcceptJob(selectedJob.id, selectedJob.serviceType)}
                  disabled={isAccepting}
                >
                  {isAccepting ? (
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  ) : (
                    <CheckCircle className="w-5 h-5 mr-2" />
                  )}
                  Accept Job
                </Button>

                <Button 
                  variant="secondary" 
                  onClick={handleSnoozeJob}
                  className="w-full bg-gray dark:bg-gray-200 text-gray-200 dark:text-gray-300 border border-gray-800 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-700 py-6 text-base"
                >
                  <Clock4 className="w-4 h-4 mr-2" />
                  Later
                </Button>

                <Button 
                  variant="outline" 
                  onClick={handleDeclineJob}
                  className="w-full border-red-500 dark:border-red-900/30 text-red-600 hover:text-red-700 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 hover:border-red-300 py-6 text-base"
                >
                  <EyeOff className="w-4 h-4 mr-2" />
                  Decline
                </Button>
             </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}