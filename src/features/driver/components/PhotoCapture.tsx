import { AnimatePresence, motion } from 'framer-motion';
import { Camera, Check, RotateCw, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';

type PhotoCaptureProps = {
  onPhotoCapture: (photoUrl: string) => void;
  title?: string;
  description?: string;
};

export function PhotoCapture({ onPhotoCapture, title = "Delivery Proof Photo", description = "Take a photo of the package at the drop-off location" }: PhotoCaptureProps) {
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Image must be less than 10MB');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const imageUrl = event.target?.result as string;
        setCapturedPhoto(imageUrl);
        toast.success('Photo captured successfully!');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCameraClick = () => {
    fileInputRef.current?.click();
  };

  const handleRetake = () => {
    setCapturedPhoto(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleConfirm = () => {
    if (capturedPhoto) {
      onPhotoCapture(capturedPhoto);
    }
  };

  const handleUsePlaceholder = () => {
    // Generate a placeholder delivery photo using Unsplash
    const placeholderUrl = 'https://images.unsplash.com/photo-1566576721346-d4a3b4eaeb55?w=800&h=600&fit=crop';
    setCapturedPhoto(placeholderUrl);
    toast.success('Using sample delivery photo');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Camera className="w-5 h-5" />
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <AnimatePresence mode="wait">
          {!capturedPhoto ? (
            <motion.div
              key="capture"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-4"
            >
              {/* Camera Preview Area */}
              <div className="relative aspect-[4/3] bg-muted rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center gap-4">
                <Camera className="w-16 h-16 text-muted-foreground" />
                <p className="text-sm text-muted-foreground text-center px-4">
                  Click below to capture or upload a delivery photo
                </p>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <Button
                  onClick={handleCameraClick}
                  className="gap-2"
                  size="lg"
                >
                  <Camera className="w-4 h-4" />
                  Take Photo
                </Button>
                <Button
                  onClick={handleUsePlaceholder}
                  variant="outline"
                  className="gap-2"
                  size="lg"
                >
                  <Upload className="w-4 h-4" />
                  Use Sample
                </Button>
              </div>

              {/* Hidden File Input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileSelect}
                className="hidden"
              />
            </motion.div>
          ) : (
            <motion.div
              key="preview"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-4"
            >
              {/* Photo Preview */}
              <div className="relative aspect-[4/3] rounded-lg overflow-hidden border-2 border-green-500">
                <img
                  src={capturedPhoto}
                  alt="Delivery proof"
                  className="w-full h-full object-cover"
                />
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-3 right-3 bg-green-500 text-white rounded-full p-2"
                >
                  <Check className="w-5 h-5" />
                </motion.div>
              </div>

              {/* Photo Metadata */}
              <div className="bg-muted p-3 rounded-lg text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Timestamp:</span>
                  <span>{new Date().toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-muted-foreground">Status:</span>
                  <span className="text-green-600 flex items-center gap-1">
                    <Check className="w-4 h-4" />
                    Ready to Submit
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <Button
                  onClick={handleRetake}
                  variant="outline"
                  className="gap-2"
                  size="lg"
                >
                  <RotateCw className="w-4 h-4" />
                  Retake
                </Button>
                <Button
                  onClick={handleConfirm}
                  className="gap-2 bg-green-600 hover:bg-green-700"
                  size="lg"
                >
                  <Check className="w-4 h-4" />
                  Confirm
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
