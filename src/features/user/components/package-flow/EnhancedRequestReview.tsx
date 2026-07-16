import { Card, CardContent, CardHeader, CardTitle } from '../../../../components/ui/card';

import { Button } from '../../../../components/ui/button';
import { Badge } from '../../../../components/ui/badge';
import { 
  MapPin, Package, Calendar, DollarSign, 
  Edit2, Shield, AlertCircle, Phone, 
  Clock, Check, Star 
} from 'lucide-react';
import { motion } from 'framer-motion';
import { SavedAddress } from '../../hooks/useSavedAddresses';
import { PackageDetails } from './VisualPackageBuilder';
import { ScheduleDetails } from './DeliveryScheduler';
import { PriceBreakdown } from '../../hooks/usePricingEngine';

type Props = {
  data: {
    pickupAddress: SavedAddress;
    dropoffAddress: SavedAddress;
    packageDetails: PackageDetails;
    schedule: ScheduleDetails;
    pricing: PriceBreakdown;
  };
  onEdit: (section: 'pickup' | 'dropoff' | 'package' | 'schedule') => void;
  onConfirm: () => void;
};

export function EnhancedRequestReview({ data, onEdit, onConfirm }: Props) {
  const { pickupAddress, dropoffAddress, packageDetails, schedule, pricing } = data;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-4"
    >
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold mb-1">Review Your Delivery</h2>
        <p className="text-muted-foreground text-sm">
          Double-check everything before confirming
        </p>
      </div>

      {/* Pickup Address */}
      <Card className="border-l-4 border-l-blue-500">
        <CardHeader className="pb-3 pt-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-blue-600 flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Pickup Location
            </CardTitle>
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-8 w-8 p-0" 
              onClick={() => onEdit('pickup')}
            >
              <Edit2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-semibold text-base">{pickupAddress.label || 'Pickup'}</span>
              {pickupAddress.isFavorite && (
                <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
              )}
            </div>
            <p className="text-sm font-medium">{pickupAddress.street}</p>
            <p className="text-xs text-muted-foreground">
              {/* ✅ FIX: Access .zipCode instead of .zip */}
              {pickupAddress.city}, {pickupAddress.state} {pickupAddress.zipCode}
            </p>
            {(pickupAddress.contactName || pickupAddress.contactPhone) && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-2 bg-muted/30 p-1.5 rounded w-fit">
                <Phone className="w-3 h-3" />
                <span>{pickupAddress.contactName} {pickupAddress.contactPhone ? `• ${pickupAddress.contactPhone}` : ''}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Dropoff Address */}
      <Card className="border-l-4 border-l-purple-500">
        <CardHeader className="pb-3 pt-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-purple-600 flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Delivery Location
            </CardTitle>
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-8 w-8 p-0" 
              onClick={() => onEdit('dropoff')}
            >
              <Edit2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-semibold text-base">{dropoffAddress.label || 'Dropoff'}</span>
              {dropoffAddress.isFavorite && (
                <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
              )}
            </div>
            <p className="text-sm font-medium">{dropoffAddress.street}</p>
            <p className="text-xs text-muted-foreground">
              {/* ✅ FIX: Access .zipCode instead of .zip */}
              {dropoffAddress.city}, {dropoffAddress.state} {dropoffAddress.zipCode}
            </p>
            {(dropoffAddress.contactName || dropoffAddress.contactPhone) && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-2 bg-muted/30 p-1.5 rounded w-fit">
                <Phone className="w-3 h-3" />
                <span>{dropoffAddress.contactName} {dropoffAddress.contactPhone ? `• ${dropoffAddress.contactPhone}` : ''}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Package Details */}
      <Card>
        <CardHeader className="pb-3 pt-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Package className="w-4 h-4 text-primary" />
              Package Details
            </CardTitle>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => onEdit('package')}>
              <Edit2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pb-4">
          <div className="space-y-3">
            <div className="flex gap-2 flex-wrap">
              <Badge variant="outline" className="capitalize">Size: {packageDetails.size}</Badge>
              <Badge variant="outline" className="capitalize">Vehicle: {packageDetails.vehicleType}</Badge>
              {packageDetails.weight && <Badge variant="outline">{packageDetails.weight} lbs</Badge>}
            </div>
            
            <p className="text-sm text-muted-foreground bg-muted/20 p-2 rounded border border-dashed">
              "{packageDetails.description}"
            </p>

            <div className="flex gap-2 flex-wrap">
              {packageDetails.isFragile && (
                <Badge variant="destructive" className="text-[10px] h-5">
                  <AlertCircle className="w-3 h-3 mr-1" /> Fragile
                </Badge>
              )}
              {packageDetails.isUrgent && (
                <Badge className="text-[10px] h-5 bg-yellow-600 hover:bg-yellow-700">
                  ⚡ Urgent
                </Badge>
              )}
              {packageDetails.requiresSignature && (
                <Badge className="text-[10px] h-5 bg-green-600 hover:bg-green-700">
                  <Shield className="w-3 h-3 mr-1" /> Signature
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Schedule */}
      <Card>
        <CardHeader className="pb-3 pt-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              Schedule
            </CardTitle>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => onEdit('schedule')}>
              <Edit2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pb-4">
          <div className="flex items-center gap-2">
            {schedule.timing === 'immediate' && (
              <>
                <Badge className="bg-yellow-600 hover:bg-yellow-700">⚡ Immediate</Badge>
                <span className="text-sm text-muted-foreground">Driver dispatched now</span>
              </>
            )}
            {schedule.timing === 'scheduled' && (
              <>
                <Badge variant="outline">📅 Scheduled</Badge>
                <span className="text-sm font-medium">
                  {schedule.scheduledDate} at {schedule.scheduledTime}
                </span>
              </>
            )}
            {schedule.timing === 'recurring' && (
              <>
                <Badge className="bg-purple-600 hover:bg-purple-700">🔄 Recurring</Badge>
                <span className="text-sm font-medium">
                  Every {schedule.recurringDays?.join(', ')}
                </span>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Pricing Summary */}
      <Card className="border-2 border-primary/20 bg-primary/5">
        <CardContent className="p-4">
          <div className="flex justify-between items-center mb-4">
            <span className="text-lg font-bold text-primary flex items-center gap-2">
              <DollarSign className="w-5 h-5" /> Total Cost
            </span>
            <div className="text-right">
              <div className="text-2xl font-black text-primary">${pricing.total.toFixed(2)}</div>
              <div className="text-xs text-muted-foreground flex items-center justify-end gap-1">
                <Clock className="w-3 h-3" /> ~{pricing.estimatedTime} mins
              </div>
            </div>
          </div>
          
          <div className="space-y-1 text-xs text-muted-foreground">
            <div className="flex justify-between">
              <span>Delivery ({pricing.distance.toFixed(1)} mi)</span>
              <span>${pricing.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Service Fee</span>
              <span>${pricing.serviceFee.toFixed(2)}</span>
            </div>
            {pricing.insurancePrice > 0 && (
              <div className="flex justify-between text-blue-600">
                <span>Insurance</span>
                <span>+${pricing.insurancePrice.toFixed(2)}</span>
              </div>
            )}
            {pricing.promoDiscount > 0 && (
              <div className="flex justify-between text-green-600 font-semibold">
                <span>Promo</span>
                <span>-${pricing.promoDiscount.toFixed(2)}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Info Notice */}
      <div className="flex gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-xs text-blue-700 dark:text-blue-300">
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
        <p>You will not be charged until a driver accepts your request. You can track your delivery in real-time.</p>
      </div>

      {/* Confirm Button */}
      <Button 
        onClick={onConfirm} 
        className="w-full h-14 text-lg shadow-xl shadow-primary/20" 
        size="lg"
      >
        <Check className="w-5 h-5 mr-2" />
        Confirm & Pay ${pricing.total.toFixed(2)}
      </Button>
    </motion.div>
  );
}