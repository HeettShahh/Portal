import { Crown, Zap, Star } from 'lucide-react';
import { Badge } from '../../../../components/ui/badge';
import { useSubscription } from '../../context/SubscriptionContext';
import { AppMode } from '../../../../types'; 

interface SubscriptionBadgeProps {
  className?: string;
  mode?: AppMode; // Add mode prop to know if we check User or Driver tier
}

export function SubscriptionBadge({ className = '', mode = 'user' }: SubscriptionBadgeProps) {
  // 1. Use the correct accessor from your context
  const { getCurrentTier } = useSubscription();
  
  // 2. Get the specific tier for the current mode
  const tier = getCurrentTier(mode);

  // 3. Logic to hide badge if on free/standard tier
  if (tier === 'free' || tier === 'standard') {
    return null;
  }

  // 4. Map the actual tiers defined in SubscriptionContext (plus, pro, elite)
  // typed as Record<string, ...> to prevent indexing errors
  const tierConfig: Record<string, { icon: any; label: string; gradient: string; textColor: string }> = {
    // User: Plus
    plus: {
      icon: Zap,
      label: 'Plus',
      gradient: 'bg-linear-to-r from-blue-500 to-cyan-500',
      textColor: 'text-white'
    },
    // User & Driver: Pro
    pro: {
      icon: Star,
      label: 'Pro',
      gradient: 'bg-linear-to-r from-purple-500 to-pink-500',
      textColor: 'text-white'
    },
    // Driver: Elite
    elite: {
      icon: Crown,
      label: 'Elite',
      gradient: 'bg-linear-to-r from-yellow-400 via-orange-500 to-red-500',
      textColor: 'text-white'
    }
  };

  const config = tierConfig[tier];
  
  // Guard clause in case a tier is not found in config
  if (!config) return null;

  const Icon = config.icon;

  return (
    <Badge className={`${config.gradient} ${config.textColor} border-0 ${className}`}>
      <Icon className="w-3 h-3 mr-1" />
      {config.label}
    </Badge>
  );
}