// Photo Verification System - Delivery proof with photo capture
import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Check, X, Upload, Image as ImageIcon, RefreshCw, Download } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { toast } from 'sonner';

interface PhotoData {
  id: string;
  url: string;
  timestamp: Date;
  location?: { lat: number; lng: number };
  notes?: string;
}

export function PhotoVerification({
  orderId,
  onPhotoSubmit,
  onClose,
}: {
  orderId: string;
  onPhotoSubmit: (photo: PhotoData) => void;
  onClose: () => void;
}) {
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [notes, setNotes] = useState('');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = async () => {
    try {
      setIsCapturing(true);
      // In real implementation, use:
      // const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
      // setStream(mediaStream);
      // if (videoRef.current) {
      //   videoRef.current.srcObject = mediaStream;
      // }
      
      // Mock camera for demo
      toast.success('📷 Camera ready');
    } catch (error) {
      toast.error('Failed to access camera');
      setIsCapturing(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsCapturing(false);
  };

  const capturePhoto = () => {
    // In real implementation, capture from video stream
    // const canvas = canvasRef.current;
    // const video = videoRef.current;
    // if (canvas && video) {
    //   canvas.width = video.videoWidth;
    //   canvas.height = video.videoHeight;
    //   const ctx = canvas.getContext('2d');
    //   ctx?.drawImage(video, 0, 0);
    //   const photoUrl = canvas.toDataURL('image/jpeg');
    //   setCapturedPhoto(photoUrl);
    // }

    // Mock photo for demo
    const mockPhoto = `https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=800&h=600&fit=crop`;
    setCapturedPhoto(mockPhoto);
    stopCamera();
    toast.success('✅ Photo captured!');
  };

  const retakePhoto = () => {
    setCapturedPhoto(null);
    startCamera();
  };

  const uploadFromGallery = () => {
    // In real implementation, open file picker
    // const input = document.createElement('input');
    // input.type = 'file';
    // input.accept = 'image/*';
    // input.onchange = (e) => { ... };
    // input.click();

    // Mock upload for demo
    const mockPhoto = `https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=800&h=600&fit=crop`;
    setCapturedPhoto(mockPhoto);
    toast.success('✅ Photo uploaded!');
  };

  const submitPhoto = () => {
    if (!capturedPhoto) {
      toast.error('Please capture or upload a photo first');
      return;
    }

    const photoData: PhotoData = {
      id: Date.now().toString(),
      url: capturedPhoto,
      timestamp: new Date(),
      location: { lat: 40.7589, lng: -73.9851 }, // Mock location
      notes: notes.trim() || undefined,
    };

    onPhotoSubmit(photoData);
    toast.success('✅ Photo submitted successfully!');
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="bg-linear-to-br from-gray-900 via-gray-800 to-gray-900 border border-purple-500/30 rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden"
      >
        {/* Header */}
        <div className="p-6 border-b border-purple-500/30 bg-linear-to-r from-purple-500/10 to-blue-500/10">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                <Camera className="w-7 h-7 text-purple-400" />
                Photo Verification
              </h3>
              <p className="text-sm text-gray-400 mt-1">
                Take a photo as proof of delivery
              </p>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={onClose}
              className="hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Camera/Photo Display */}
          <Card className="relative aspect-video bg-black/50 border-gray-700/30 overflow-hidden">
            <AnimatePresence mode="wait">
              {isCapturing && !capturedPhoto ? (
                <motion.div
                  key="camera"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-gray-800 to-gray-900"
                >
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover"
                  />
                  {/* Mock camera view */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-400">Camera active...</p>
                    </div>
                  </div>
                  {/* Capture overlay */}
                  <div className="absolute inset-0 border-4 border-purple-500/30 rounded-lg pointer-events-none">
                    <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-purple-500"></div>
                    <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-purple-500"></div>
                    <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-purple-500"></div>
                    <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-purple-500"></div>
                  </div>
                </motion.div>
              ) : capturedPhoto ? (
                <motion.div
                  key="photo"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0"
                >
                  <img
                    src={capturedPhoto}
                    alt="Captured"
                    className="w-full h-full object-cover"
                  />
                  {/* Success indicator */}
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-4 right-4 bg-green-500 rounded-full p-2"
                  >
                    <Check className="w-6 h-6 text-white" />
                  </motion.div>
                  {/* Timestamp */}
                  <div className="absolute bottom-4 left-4 bg-black/70 backdrop-blur-sm rounded-lg px-3 py-2">
                    <p className="text-xs text-white">
                      {new Date().toLocaleString()}
                    </p>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-gray-800 to-gray-900"
                >
                  <div className="text-center">
                    <ImageIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400">No photo captured yet</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-3">
            {!capturedPhoto ? (
              <>
                <Button
                  onClick={startCamera}
                  disabled={isCapturing}
                  className="flex-1 bg-linear-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
                >
                  <Camera className="w-4 h-4 mr-2" />
                  {isCapturing ? 'Camera Active' : 'Open Camera'}
                </Button>
                <Button
                  onClick={uploadFromGallery}
                  variant="outline"
                  className="flex-1 border-purple-500/30 hover:bg-purple-500/10"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Photo
                </Button>
              </>
            ) : (
              <>
                <Button
                  onClick={retakePhoto}
                  variant="outline"
                  className="flex-1 border-purple-500/30 hover:bg-purple-500/10"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Retake
                </Button>
                <Button
                  onClick={() => {
                    // Download photo
                    const link = document.createElement('a');
                    link.href = capturedPhoto;
                    link.download = `delivery-${orderId}.jpg`;
                    link.click();
                    toast.success('📥 Photo downloaded');
                  }}
                  variant="outline"
                  className="flex-1 border-purple-500/30 hover:bg-purple-500/10"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>
              </>
            )}
          </div>

          {/* Capture Button (when camera is active) */}
          {isCapturing && !capturedPhoto && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="flex justify-center"
            >
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={capturePhoto}
                className="w-20 h-20 rounded-full bg-white border-4 border-purple-500 hover:border-purple-400 transition-colors"
              >
                <div className="w-full h-full rounded-full bg-linear-to-br from-purple-500 to-blue-500"></div>
              </motion.button>
            </motion.div>
          )}

          {/* Notes */}
          {capturedPhoto && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Add Notes (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., 'Left at front door', 'Handed to customer', etc."
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                rows={3}
              />
            </motion.div>
          )}

          {/* Submit Button */}
          {capturedPhoto && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Button
                onClick={submitPhoto}
                className="w-full bg-linear-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 py-6 text-lg font-semibold"
              >
                <Check className="w-5 h-5 mr-2" />
                Submit Photo & Complete Delivery
              </Button>
            </motion.div>
          )}
        </div>

        {/* Tips */}
        <div className="p-4 bg-blue-500/10 border-t border-blue-500/30">
          <div className="flex gap-3">
            <ImageIcon className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
            <div>
              <h5 className="text-sm font-semibold text-white mb-1">Photo Tips</h5>
              <ul className="text-xs text-gray-300 space-y-1">
                <li>• Make sure the package/location is clearly visible</li>
                <li>• Include the door/address number if possible</li>
                <li>• Ensure good lighting for best quality</li>
                <li>• Photos are encrypted and only visible to customer support</li>
              </ul>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Hidden canvas for photo capture */}
      <canvas ref={canvasRef} className="hidden" />
    </motion.div>
  );
}
