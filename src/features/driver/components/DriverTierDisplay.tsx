import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Progress } from '../../../components/ui/progress';
import { Button } from '../../../components/ui/button';
import { Separator } from '../../../components/ui/separator';
import { useDriverTiers } from '../hooks/useDriverTiers';
import {
  Award,
  TrendingUp,
  Zap,
  Crown,
  Gift,
  Star,
  CheckCircle,
  Lock,
  Sparkles,
} from 'lucide-react';
import { motion } from 'framer-motion';
import type { DriverTier } from '../../../types/driver-tier3';

type DriverTierDisplayProps = {
  totalDeliveries: number;
  compact?: boolean;
};

export function DriverTierDisplay({ totalDeliveries, compact = false }: DriverTierDisplayProps) {
  const {
    tierInfo,
    getTierColor,
    getTierBadgeColor,
    getTierName,
    getAllTiers,
    getTierRequirements,
    getTierBenefits,
  } = useDriverTiers(totalDeliveries);

  if (compact) {
    return (
      <Card className={`bg-linear-to-br ${getTierColor(tierInfo.currentTier)} text-white border-0`}>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Award className="w-5 h-5" />
                <span className="text-sm opacity-90">Your Tier</span>
              </div>
              <h3 className="text-2xl font-bold">{getTierName(tierInfo.currentTier)}</h3>
            </div>
            <Crown className="w-12 h-12 opacity-30" />
          </div>

          {tierInfo.nextTier && (
            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="opacity-90">
                  Next: {getTierName(tierInfo.nextTier)}
                </span>
                <span className="font-semibold">
                  {tierInfo.deliveriesUntilNextTier} deliveries to go
                </span>
              </div>
              <Progress value={tierInfo.tierProgress} className="h-2 bg-white/20" />
            </div>
          )}

          {!tierInfo.nextTier && (
            <div className="text-center py-2">
              <Sparkles className="w-6 h-6 mx-auto mb-1" />
              <p className="text-sm opacity-90">Highest Tier Achieved!</p>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  const allTiers = getAllTiers();

  return (
    <div className="space-y-6">
      {/* Current Tier Card */}
      <Card className={`bg-linear-to-br ${getTierColor(tierInfo.currentTier)} text-white border-0 overflow-hidden`}>
        <CardContent className="pt-6 relative">
          <Crown className="absolute right-4 top-4 w-24 h-24 opacity-10" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <Award className="w-6 h-6" />
              <span className="text-sm opacity-90">Your Current Tier</span>
            </div>
            <h2 className="text-4xl font-bold mb-4">{getTierName(tierInfo.currentTier)}</h2>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-sm opacity-90 mb-1">Total Deliveries</p>
                <p className="text-2xl font-semibold">{tierInfo.totalDeliveries}</p>
              </div>
              <div>
                <p className="text-sm opacity-90 mb-1">Pay Multiplier</p>
                <p className="text-2xl font-semibold">{tierInfo.benefits.payMultiplier}x</p>
              </div>
            </div>

            {tierInfo.nextTier ? (
              <div>
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="opacity-90">
                    Progress to {getTierName(tierInfo.nextTier)}
                  </span>
                  <span className="font-semibold">
                    {tierInfo.deliveriesUntilNextTier} more deliveries
                  </span>
                </div>
                <Progress value={tierInfo.tierProgress} className="h-3 bg-white/20" />
                <p className="text-xs opacity-75 mt-2">
                  {tierInfo.tierProgress.toFixed(0)}% complete
                </p>
              </div>
            ) : (
              <div className="text-center py-3 bg-white/10 rounded-lg">
                <Sparkles className="w-8 h-8 mx-auto mb-2" />
                <p className="font-semibold">You've reached the highest tier!</p>
                <p className="text-sm opacity-90 mt-1">Keep up the amazing work!</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Current Tier Benefits */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gift className="w-5 h-5 text-purple-600" />
            Your {getTierName(tierInfo.currentTier)} Benefits
          </CardTitle>
          <CardDescription>
            Exclusive perks for {getTierName(tierInfo.currentTier)} tier drivers
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3">
            <BenefitItem
              icon={<DollarIcon />}
              title="Pay Multiplier"
              description={`${tierInfo.benefits.payMultiplier}x base pay on all deliveries`}
              active={true}
            />
            <BenefitItem
              icon={<Zap className="w-4 h-4" />}
              title="Priority Job Assignments"
              description="Get first access to high-paying deliveries"
              active={tierInfo.benefits.priorityJobs}
            />
            <BenefitItem
              icon={<Gift className="w-4 h-4" />}
              title="Exclusive Bonuses"
              description="Access to special quests and challenges"
              active={tierInfo.benefits.exclusiveBonuses}
            />
            <BenefitItem
              icon={<Star className="w-4 h-4" />}
              title="Free Portal Premium"
              description="Complimentary subscription worth $9.99/month"
              active={tierInfo.benefits.freeSubscription}
            />
            <BenefitItem
              icon={<Award className="w-4 h-4" />}
              title="Driver Lounge Access"
              description="Access to exclusive rest areas and facilities"
              active={tierInfo.benefits.driverLoungeAccess}
            />
            <BenefitItem
              icon={<Sparkles className="w-4 h-4" />}
              title="Annual Recognition Events"
              description="Invitations to exclusive driver appreciation events"
              active={tierInfo.benefits.annualEvents}
            />
            <BenefitItem
              icon={<Crown className="w-4 h-4" />}
              title="Branded Merchandise"
              description="Free Portal gear and apparel"
              active={tierInfo.benefits.brandedMerchandise}
            />
            <BenefitItem
              icon={<CheckCircle className="w-4 h-4" />}
              title="Priority Support"
              description="Dedicated support line with faster response times"
              active={tierInfo.benefits.customSupport}
            />
          </div>
        </CardContent>
      </Card>

      {/* All Tiers Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            Tier Progression
          </CardTitle>
          <CardDescription>
            Complete more deliveries to unlock higher tiers and better benefits
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {allTiers.map((tier, index) => {
              const req = getTierRequirements(tier);
              const benefits = getTierBenefits(tier);
              const isCurrentTier = tier === tierInfo.currentTier;
              const isUnlocked = totalDeliveries >= req.minDeliveries;

              return (
                <motion.div
                  key={tier}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <div
                    className={`p-4 rounded-lg border-2 ${
                      isCurrentTier
                        ? 'border-primary bg-primary/5'
                        : isUnlocked
                        ? 'border-muted'
                        : 'border-muted bg-muted/20'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-full bg-linear-to-br ${getTierColor(
                            tier
                          )} flex items-center justify-center text-white`}
                        >
                          {isUnlocked ? (
                            <CheckCircle className="w-5 h-5" />
                          ) : (
                            <Lock className="w-5 h-5" />
                          )}
                        </div>
                        <div>
                          <h4 className="font-semibold flex items-center gap-2">
                            {getTierName(tier)}
                            {isCurrentTier && (
                              <Badge variant="default">Current</Badge>
                            )}
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            {req.minDeliveries}
                            {req.maxDeliveries ? `–${req.maxDeliveries}` : '+'} deliveries
                          </p>
                        </div>
                      </div>
                      <Badge className={getTierBadgeColor(tier)}>
                        {benefits.payMultiplier}x Pay
                      </Badge>
                    </div>

                    {!isUnlocked && (
                      <div className="text-sm text-muted-foreground">
                        <p>🔒 Complete {req.minDeliveries - totalDeliveries} more deliveries to unlock</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

type BenefitItemProps = {
  icon: React.ReactNode;
  title: string;
  description: string;
  active: boolean;
};

function BenefitItem({ icon, title, description, active }: BenefitItemProps) {
  return (
    <div
      className={`flex items-start gap-3 p-3 rounded-lg ${
        active ? 'bg-green-50 dark:bg-green-950/20' : 'bg-muted/50 opacity-50'
      }`}
    >
      <div
        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
          active
            ? 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400'
            : 'bg-muted text-muted-foreground'
        }`}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h4 className="text-sm font-semibold">{title}</h4>
          {active ? (
            <CheckCircle className="w-4 h-4 text-green-600 shrink-0" />
          ) : (
            <Lock className="w-4 h-4 text-muted-foreground shrink-0" />
          )}
        </div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function DollarIcon() {
  return (
    <svg
      className="w-4 h-4"
      fill="none"
      strokeWidth="2"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}
