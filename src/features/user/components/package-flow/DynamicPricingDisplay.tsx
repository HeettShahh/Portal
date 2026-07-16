import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle, Check,
  Clock,
  DollarSign,
  Info, Shield,
  Tag,
  TrendingDown,
  TrendingUp
} from 'lucide-react';
import { useState } from 'react';
import { Badge } from '../../../../components/ui/badge';
import { Button } from '../../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../components/ui/card';
import { Input } from '../../../../components/ui/input';
import { Separator } from '../../../../components/ui/separator';
import { PriceBreakdown } from '../../hooks/usePricingEngine';

export function DynamicPricingDisplay({ pricing, onContinue }: { pricing: PriceBreakdown, onContinue: () => void }) {
  const [showBreakdown, setShowBreakdown] = useState(false);
  
  // Promo Code State (Visual only for now, real logic would be in parent or hook)
  const [promoCode, setPromoCode] = useState('');
  const [promoStatus, setPromoStatus] = useState<'idle' | 'valid' | 'invalid'>('idle');

  // Determine badges based on multipliers
  const isSurge = pricing.timeMultiplier > 1.0;
  const isDiscount = pricing.timeMultiplier < 1.0 || pricing.promoDiscount > 0;

  const handleApplyPromo = () => {
    // Mock validation for UI demo
    if (promoCode.trim().length > 3) {
      setPromoStatus('valid');
      // In real app, you'd call a prop function here to recalculate price
    } else {
      setPromoStatus('invalid');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-4"
    >
      {/* Main Price Card */}
      <Card className="border-purple-500/50 shadow-lg overflow-hidden">
        <CardHeader className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-950/20 dark:to-blue-950/20 pb-4">
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-lg">
              <DollarSign className="w-5 h-5 text-purple-600" />
              Delivery Price
            </span>
            <div className="flex gap-2">
              {isSurge && (
                <Badge variant="destructive" className="flex items-center gap-1 text-[10px]">
                  <TrendingUp className="w-3 h-3" /> High Demand
                </Badge>
              )}
              {isDiscount && (
                <Badge className="flex items-center gap-1 bg-green-600 hover:bg-green-700 text-[10px]">
                  <TrendingDown className="w-3 h-3" /> Savings!
                </Badge>
              )}
            </div>
          </CardTitle>
        </CardHeader>
        
        <CardContent className="p-6">
          {/* Total Price Display */}
          <div className="text-center mb-6">
            <motion.div 
              key={pricing.total} // Animate when price changes
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="inline-block"
            >
              <div className="text-5xl font-black text-purple-600 mb-1 tracking-tight">
                ${pricing.total.toFixed(2)}
              </div>
            </motion.div>
            
            <div className="flex items-center justify-center gap-2 mt-2 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              <span>Est. {pricing.estimatedTime} mins</span>
            </div>
          </div>

          {/* Toggle Breakdown */}
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setShowBreakdown(!showBreakdown)}
            className="w-full mb-4 text-xs"
          >
            <Info className="w-3 h-3 mr-2" />
            {showBreakdown ? 'Hide' : 'Show'} Price Breakdown
          </Button>

          {/* Breakdown Details */}
          <AnimatePresence>
            {showBreakdown && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="space-y-3 overflow-hidden border-t pt-4 text-sm"
              >
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Base Fare & Distance ({pricing.distance.toFixed(1)} mi)</span>
                  <span className="font-medium">${(pricing.basePrice + pricing.distancePrice).toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Service Fee</span>
                  <span className="font-medium">${pricing.serviceFee.toFixed(2)}</span>
                </div>

                {pricing.sizeMultiplier > 1 && (
                   <div className="flex justify-between">
                    <span className="text-muted-foreground">Large Item Fee</span>
                    <span className="text-purple-600">x{pricing.sizeMultiplier}</span>
                  </div>
                )}

                {pricing.insurancePrice > 0 && (
                  <div className="flex justify-between text-blue-600">
                    <span className="flex items-center gap-1"><Shield className="w-3 h-3" /> Insurance</span>
                    <span className="font-medium">+${pricing.insurancePrice.toFixed(2)}</span>
                  </div>
                )}

                {pricing.promoDiscount > 0 && (
                  <div className="flex justify-between text-green-600 font-semibold">
                    <span className="flex items-center gap-1"><Tag className="w-3 h-3" /> Promo Applied</span>
                    <span>-${pricing.promoDiscount.toFixed(2)}</span>
                  </div>
                )}
                
                <Separator className="my-2" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Promo Code Section */}
          <div className="mt-6 space-y-3">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input 
                  placeholder="Promo Code" 
                  value={promoCode}
                  onChange={(e) => {
                    setPromoCode(e.target.value.toUpperCase());
                    setPromoStatus('idle');
                  }}
                  className={`uppercase ${
                    promoStatus === 'valid' ? 'border-green-500 text-green-600' : 
                    promoStatus === 'invalid' ? 'border-red-500' : ''
                  }`}
                />
                {promoStatus === 'valid' && (
                  <Check className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
                )}
              </div>
              <Button 
                variant="secondary" 
                onClick={handleApplyPromo}
                disabled={!promoCode || promoStatus === 'valid'}
              >
                Apply
              </Button>
            </div>
            
            {promoStatus === 'invalid' && (
              <p className="text-xs text-red-500 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> Invalid code
              </p>
            )}
          </div>

          <Button className="w-full h-12 text-base mt-6 shadow-lg shadow-purple-500/20" onClick={onContinue}>
            Proceed to Schedule
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}