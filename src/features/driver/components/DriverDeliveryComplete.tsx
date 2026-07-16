import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { DeliveryRequest } from '../../../App';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { useDeliveryPhotos } from '../../shared/hooks/useDeliveryPhotos';
import { PhotoCapture } from '../components/PhotoCapture';

type DriverDeliveryCompleteProps = {
  request: DeliveryRequest;
  deliveryId: string;
  onComplete: (photoUrl: string) => void;
  onBack: () => void;
};

export function DriverDeliveryComplete({ request, deliveryId, onComplete, onBack }: DriverDeliveryCompleteProps) {
  const [step, setStep] = useState<'info' | 'photo' | 'confirm'>('info');
  const [capturedPhotoUrl, setCapturedPhotoUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { savePhoto } = useDeliveryPhotos();

  const handlePhotoCapture = (photoUrl: string) => {
    setCapturedPhotoUrl(photoUrl);
    setStep('confirm');
  };

  const handleConfirmDelivery = () => {
    if (!capturedPhotoUrl) return;

    setIsSubmitting(true);

    // 1. Get Geolocation
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          finalizeDelivery(position.coords.latitude, position.coords.longitude);
        },
        (error) => {
          console.error("Geo error:", error);
          toast.warning("Could not fetch precise location, using estimation.");
          finalizeDelivery(0, 0); // Fallback
        }
      );
    } else {
      finalizeDelivery(0, 0);
    }
  };

  const finalizeDelivery = async (lat: number, lng: number) => {
    if (!capturedPhotoUrl) return;

    try {
      // 2. Upload Proof
      await savePhoto(deliveryId, capturedPhotoUrl, { lat, lng });
      
      toast.success('Delivery Completed!', {
        description: 'Proof of delivery sent to customer.',
      });
      
      onComplete(capturedPhotoUrl);
    } catch (error) {
      toast.error("Failed to upload proof. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Button variant="ghost" onClick={onBack} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Tracking
          </Button>
          <h1 className="text-3xl mb-2 font-bold">Complete Delivery</h1>
          <p className="text-muted-foreground">Finalize the delivery by taking a proof photo</p>
        </div>

        {/* Step 1: Info */}
        {step === 'info' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Delivery Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-muted rounded-lg space-y-2">
                    <p className="text-sm font-medium">Dropoff Address</p>
                    <p className="text-lg">{request.dropoffAddress}</p>
                </div>
                
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg">
                  <p className="text-sm text-blue-700">
                    <strong>Instructions:</strong> Take a clear photo of the package at the door. Ensure the house number is visible if possible.
                  </p>
                </div>

                <Button onClick={() => setStep('photo')} className="w-full h-12 text-lg">
                  Capture Photo
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Step 2: Photo */}
        {step === 'photo' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <PhotoCapture 
              onPhotoCapture={handlePhotoCapture}
              title="Proof of Delivery"
              description="Ensure package is clearly visible"
            />
          </motion.div>
        )}

        {/* Step 3: Confirm */}
        {step === 'confirm' && capturedPhotoUrl && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <Card>
              <CardContent className="p-6 space-y-4">
                <div className="relative aspect-video rounded-lg overflow-hidden border-2 border-green-500">
                  <img src={capturedPhotoUrl} alt="Proof" className="w-full h-full object-cover" />
                  <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white p-2 text-xs text-center">
                    Proof of Delivery
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Button variant="outline" onClick={() => setStep('photo')} disabled={isSubmitting}>
                    Retake
                  </Button>
                  <Button onClick={handleConfirmDelivery} className="bg-green-600 hover:bg-green-700" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="animate-spin mr-2" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                    Submit
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}