import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Avatar } from '../../../components/ui/avatar';
import { Textarea } from '../../../components/ui/textarea';
import { motion } from 'framer-motion';
import {
  CheckCircle, Star, Camera, Download, Share2,
  ThumbsUp, Heart, Trophy,
  MapPin, Clock, DollarSign,
  Package as PackageIcon // Rename to avoid conflict with mock data property
} from 'lucide-react';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';

// --- FIX 1: Define types locally to resolve "Cannot find name" and "Property does not exist" ---
export interface SavedAddress {
  id: string;
  name: string;
  address: string;
  [key: string]: any;
}

export interface DeliveryRequest {
  id: string;
  // Support both string addresses and SavedAddress objects
  pickupAddress: string | SavedAddress;
  dropoffAddress: string | SavedAddress;
  status: string;
  // Optional fields that might be missing in some contexts
  pickupName?: string;
  dropoffName?: string;
  packageDescription?: string;
  packageSize?: string;
  estimatedPrice?: number;
  distance?: number;
  duration?: number;
}

type Props = {
  request: DeliveryRequest;
  onStartNew: () => void;
  onBack: () => void;
};

const MOCK_DELIVERY = {
  id: 'DEL-2024-001',
  driver: {
    name: 'Marcus Rodriguez',
    photo: 'https://i.pravatar.cc/150?img=12',
    rating: 4.9,
    totalDeliveries: 1247,
  },
  package: {
    description: 'Laptop in protective case',
    size: 'Medium',
    photos: [
      'https://images.unsplash.com/photo-1484788984921-03950022c9ef?w=400',
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400'
    ]
  },
  pickup: {
    address: '123 Main St, San Francisco, CA',
    time: new Date(Date.now() - 45 * 60000),
  },
  dropoff: {
    address: '456 Market St, San Francisco, CA',
    time: new Date(),
  },
  pricing: {
    subtotal: 18.50,
    tip: 5.00,
    total: 23.50,
  },
  duration: 45, // minutes
  distance: 5.2, // miles
};

export function EnhancedDeliveryConfirmation({ request, onStartNew }: Props) {
  const [rating, setRating] = useState<number>(0);
  const [review, setReview] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [showReceipt, setShowReceipt] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // --- FIX 2: Helper to handle string vs SavedAddress object for rendering ---
  const formatAddress = (addr: string | SavedAddress | undefined): string => {
    if (!addr) return 'Unknown Address';
    if (typeof addr === 'string') return addr;
    return addr.address || 'Unknown Address';
  };

  // --- FIX 3: Merge request props with mock data for display ---
  // This ensures we use real data if available, falling back to mock for demo purposes
  const deliveryData = {
    ...MOCK_DELIVERY,
    id: request.id || MOCK_DELIVERY.id,
    pickup: {
      ...MOCK_DELIVERY.pickup,
      address: formatAddress(request.pickupAddress),
    },
    dropoff: {
      ...MOCK_DELIVERY.dropoff,
      address: formatAddress(request.dropoffAddress),
    },
    pricing: {
      ...MOCK_DELIVERY.pricing,
      total: request.estimatedPrice || MOCK_DELIVERY.pricing.total
    },
    distance: request.distance || MOCK_DELIVERY.distance,
    duration: request.duration || MOCK_DELIVERY.duration
  };

  const REVIEW_TAGS = [
    '⚡ Fast Delivery',
    '📦 Careful Handling',
    '😊 Friendly',
    '💬 Good Communication',
    '🎯 On Time',
    '⭐ Professional',
    '🚗 Clean Vehicle',
    '📍 Easy to Find'
  ];

  const handleStarClick = (value: number) => {
    setRating(value);
    // Trigger confetti for 5 stars
    if (value === 5) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  };

  const handleTagClick = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const handleSubmitReview = () => {
    if (rating === 0) {
      toast.error('Please rate your delivery');
      return;
    }

    setSubmitted(true);
    toast.success('Thank you for your feedback!', {
      description: 'Your review helps us improve our service'
    });

    // Confetti celebration
    confetti({
      particleCount: 150,
      spread: 100,
      origin: { y: 0.6 }
    });

    setTimeout(() => {
      onStartNew();
    }, 3000);
  };

  const handleDownloadReceipt = () => {
    toast.success('Receipt downloaded', {
      description: 'Check your downloads folder'
    });
  };

  const handleShareDelivery = () => {
    toast.success('Link copied!', {
      description: 'Share your delivery experience'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white dark:from-gray-950 dark:to-gray-900 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Success Header */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
          className="text-center space-y-4"
        >
          <div className="mx-auto w-20 h-20 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-green-600 mb-2">
              Delivered Successfully!
            </h1>
            <p className="text-muted-foreground">
              Your package arrived safely at its destination
            </p>
          </div>
        </motion.div>

        {/* Delivery Summary */}
        <Card className="border-green-500/50 shadow-lg">
          <CardHeader className="bg-linear-to-r from-green-50 to-blue-50 dark:from-green-950/20 dark:to-blue-950/20">
            <CardTitle className="flex items-center justify-between">
              <span>Delivery Summary</span>
              <Badge variant="default" className="bg-green-600">
                #{deliveryData.id}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-muted rounded-lg">
                <Clock className="w-6 h-6 mx-auto mb-2 text-purple-600" />
                <div className="text-2xl font-bold">{deliveryData.duration}</div>
                <div className="text-xs text-muted-foreground">Minutes</div>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <MapPin className="w-6 h-6 mx-auto mb-2 text-blue-600" />
                <div className="text-2xl font-bold">{deliveryData.distance}</div>
                <div className="text-xs text-muted-foreground">Miles</div>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <DollarSign className="w-6 h-6 mx-auto mb-2 text-green-600" />
                <div className="text-2xl font-bold">${deliveryData.pricing.total}</div>
                <div className="text-xs text-muted-foreground">Total</div>
              </div>
            </div>

            {/* Pickup & Dropoff */}
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-950/10 rounded-lg">
                <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-green-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Pickup</p>
                  <p className="text-sm text-muted-foreground">
                    {deliveryData.pickup.address}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {deliveryData.pickup.time.toLocaleTimeString()}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-purple-50 dark:bg-purple-950/10 rounded-lg">
                <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-purple-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">Dropoff</p>
                  <p className="text-sm text-muted-foreground">
                    {deliveryData.dropoff.address}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {deliveryData.dropoff.time.toLocaleTimeString()}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Photo Proof */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Camera className="w-5 h-5 text-purple-600" />
              Delivery Photos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {deliveryData.package.photos.map((photo, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.2 }}
                  className="relative aspect-video rounded-lg overflow-hidden border-2 border-green-500/30"
                >
                  <img
                    src={photo}
                    alt={`Delivery proof ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 right-2">
                    <Badge variant="secondary" className="bg-green-600 text-white">
                      ✓ Verified
                    </Badge>
                  </div>
                </motion.div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-3 text-center">
              Photos taken by driver as proof of delivery
            </p>
          </CardContent>
        </Card>

        {/* Driver Info */}
        <Card className="border-purple-500/50">
          <CardHeader>
            <CardTitle>Your Driver</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 mb-4">
              <Avatar className="w-16 h-16">
                <img src={deliveryData.driver.photo} alt={deliveryData.driver.name} />
              </Avatar>
              <div className="flex-1">
                <h3 className="text-lg font-semibold">{deliveryData.driver.name}</h3>
                <div className="flex items-center gap-2 text-sm">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span>{deliveryData.driver.rating}</span>
                  <span className="text-muted-foreground">
                    ({deliveryData.driver.totalDeliveries} deliveries)
                  </span>
                </div>
              </div>
              {deliveryData.pricing.tip > 0 && (
                <Badge variant="default" className="bg-green-600">
                  <Heart className="w-3 h-3 mr-1" />
                  Tipped ${deliveryData.pricing.tip}
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Rating & Review */}
        {!submitted ? (
          <Card className="border-yellow-500/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-600" />
                Rate Your Experience
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Star Rating */}
              <div className="text-center space-y-3">
                <p className="text-sm text-muted-foreground">
                  How was your delivery experience?
                </p>
                <div className="flex justify-center gap-2">
                  {[1, 2, 3, 4, 5].map(value => (
                    <motion.button
                      key={value}
                      whileHover={{ scale: 1.2 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleStarClick(value)}
                      className="focus:outline-none"
                    >
                      <Star
                        className={`w-12 h-12 transition-colors ${
                          value <= rating
                            ? 'text-yellow-500 fill-yellow-500'
                            : 'text-gray-300'
                        }`}
                      />
                    </motion.button>
                  ))}
                </div>
                {rating > 0 && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-sm font-medium"
                  >
                    {rating === 5 && '⭐ Amazing!'}
                    {rating === 4 && '😊 Great!'}
                    {rating === 3 && '👍 Good'}
                    {rating === 2 && '😕 Okay'}
                    {rating === 1 && '😞 Poor'}
                  </motion.p>
                )}
              </div>

              {/* Quick Tags */}
              {rating > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-3"
                >
                  <p className="text-sm font-medium">What did you like?</p>
                  <div className="flex flex-wrap gap-2">
                    {REVIEW_TAGS.map(tag => (
                      <Badge
                        key={tag}
                        variant={selectedTags.includes(tag) ? 'default' : 'outline'}
                        className="cursor-pointer hover:scale-105 transition-transform"
                        onClick={() => handleTagClick(tag)}
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Written Review */}
              {rating > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-2"
                >
                  <p className="text-sm font-medium">
                    Leave a review (optional)
                  </p>
                  <Textarea
                    placeholder="Share more about your experience..."
                    value={review}
                    onChange={e => setReview(e.target.value)}
                    rows={4}
                  />
                </motion.div>
              )}

              {/* Submit Button */}
              <Button
                onClick={handleSubmitReview}
                className="w-full"
                size="lg"
                disabled={rating === 0}
              >
                <ThumbsUp className="w-4 h-4 mr-2" />
                Submit Review
              </Button>
            </CardContent>
          </Card>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Card className="border-green-500/50 bg-green-50 dark:bg-green-950/20">
              <CardContent className="p-8 text-center space-y-4">
                <Trophy className="w-16 h-16 mx-auto text-green-600" />
                <div>
                  <h3 className="text-2xl font-bold text-green-600 mb-2">
                    Thank You!
                  </h3>
                  <p className="text-muted-foreground">
                    Your feedback helps us deliver better service
                  </p>
                </div>
                <div className="flex gap-2 justify-center">
                  <Badge variant="secondary" className="text-lg py-2 px-4">
                    +50 Points Earned 🎁
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={handleDownloadReceipt}
          >
            <Download className="w-4 h-4 mr-2" />
            Download Receipt
          </Button>
          <Button
            variant="outline"
            className="flex-1"
            onClick={handleShareDelivery}
          >
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
          {submitted && (
            <Button
              className="flex-1"
              onClick={onStartNew}
            >
              Done
            </Button>
          )}
        </div>

        {/* Receipt Details */}
        {showReceipt && (
          <Card>
            <CardHeader>
              <CardTitle>Receipt Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery Fee:</span>
                <span>${deliveryData.pricing.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tip:</span>
                <span>${deliveryData.pricing.tip.toFixed(2)}</span>
              </div>
              <div className="border-t pt-2 flex justify-between font-semibold">
                <span>Total:</span>
                <span className="text-green-600">
                  ${deliveryData.pricing.total.toFixed(2)}
                </span>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}