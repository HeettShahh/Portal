import { motion } from 'framer-motion';
import { Card } from '../../../../components/ui/card';
import { Button } from '../../../../components/ui/button';
import { Crown, Lock, Sparkles, ChevronRight, X } from 'lucide-react';
import { Badge } from '../../../../components/ui/badge';

interface UpgradePromptProps {
  featureName: string;
  requiredTier: 'basic' | 'plus' | 'premium';
  description?: string;
  onUpgrade: () => void;
  onClose: () => void; // Added onClose prop
}

const TIER_INFO = {
  basic: {
    name: 'Portal Basic',
    price: 4.99,
    color: 'from-blue-500 to-cyan-500'
  },
  plus: {
    name: 'Portal Plus',
    price: 9.99,
    color: 'from-purple-500 to-pink-500'
  },
  premium: {
    name: 'Portal Premium',
    price: 24.99,
    color: 'from-yellow-400 via-orange-500 to-red-500'
  }
};

export function UpgradePrompt({ featureName, requiredTier, description, onUpgrade, onClose }: UpgradePromptProps) {
  const tierInfo = TIER_INFO[requiredTier];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      {/* Backdrop click to close */}
      <div className="absolute inset-0" onClick={onClose} />

      <Card className="max-w-lg w-full p-8 relative overflow-hidden z-10">
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-linear-to-br from-purple-500/10 to-pink-500/10 rounded-full blur-3xl" />
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-full transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="relative">
          {/* Icon */}
          <div className={`w-20 h-20 bg-linear-to-br ${tierInfo.color} rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg`}>
            <Lock className="w-10 h-10 text-white" />
          </div>

          {/* Title */}
          <h2 className="text-3xl font-bold text-center mb-3">
            Unlock {featureName}
          </h2>

          {/* Description */}
          <p className="text-center text-muted-foreground mb-6">
            {description || `This premium feature requires ${tierInfo.name} to access.`}
          </p>

          {/* Plan Badge */}
          <div className="flex items-center justify-center gap-3 mb-6">
            <Badge className={`bg-linear-to-r ${tierInfo.color} text-white px-4 py-2 text-base`}>
              <Crown className="w-4 h-4 mr-2" />
              {tierInfo.name}
            </Badge>
            <span className="text-2xl font-bold">${tierInfo.price}/mo</span>
          </div>

          {/* Benefits */}
          <div className="bg-linear-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 rounded-lg p-6 mb-6">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              What You'll Get:
            </h3>
            <ul className="space-y-2 text-sm">
              {requiredTier === 'basic' && (
                <>
                  <li>✨ 50% reduced service fees</li>
                  <li>📊 Price comparison tools</li>
                  <li>📅 Schedule future deliveries</li>
                  <li>❤️ Save favorite locations</li>
                </>
              )}
              {requiredTier === 'plus' && (
                <>
                  <li>🚀 ZERO service fees</li>
                  <li>💳 5% cashback on all orders</li>
                  <li>⚡ Priority driver matching</li>
                  <li>📱 Live chat support</li>
                  <li>🤖 AI recommendations</li>
                  <li>👥 Family sharing (5 members)</li>
                  <li>🗺️ Multi-stop builder</li>
                  <li>$15 monthly credit</li>
                </>
              )}
              {requiredTier === 'premium' && (
                <>
                  <li>👑 Everything in Plus</li>
                  <li>💎 White-glove concierge</li>
                  <li>🚗 Luxury vehicles</li>
                  <li>📸 AR features</li>
                  <li>🛡️ Unlimited insurance</li>
                  <li>⚡ Instant VIP support</li>
                  <li>$50 monthly credit</li>
                  <li>10% cashback</li>
                </>
              )}
            </ul>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <Button
              onClick={onUpgrade}
              size="lg"
              className={`w-full bg-linear-to-r ${tierInfo.color} hover:opacity-90 text-white`}
            >
              <Crown className="w-5 h-5 mr-2" />
              Upgrade to {tierInfo.name}
              <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
            
            <Button
              variant="ghost"
              onClick={onClose}
              className="w-full"
            >
              Maybe Later
            </Button>
          </div>

          <p className="text-xs text-center text-muted-foreground mt-4">
            Cancel anytime • No hidden fees • 7-day money-back guarantee
          </p>
        </div>
      </Card>
    </motion.div>
  );
}

// Inline upgrade banner component (remains mostly the same, no onClose needed usually)
export function UpgradeBanner({ featureName, requiredTier, onUpgrade }: Omit<UpgradePromptProps, 'onClose'>) {
  const tierInfo = TIER_INFO[requiredTier];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-6"
    >
      <Card className={`p-6 bg-linear-to-r ${tierInfo.color} text-white border-0`}>
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-lg mb-1">{featureName} - Premium Feature</h3>
              <p className="text-white/90 text-sm">
                Upgrade to {tierInfo.name} for ${tierInfo.price}/mo to unlock this feature
              </p>
            </div>
          </div>
          <Button
            onClick={onUpgrade}
            size="lg"
            className="bg-white text-purple-600 hover:bg-gray-100 shrink-0"
          >
            <Crown className="w-4 h-4 mr-2" />
            Upgrade Now
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}