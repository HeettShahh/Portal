import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../../../../components/ui/card';
import { Button } from '../../../../components/ui/button';
import { 
  Crown, Check, X, Zap, Rocket,
  TrendingUp, Gift, Star, ChevronRight, Heart
} from 'lucide-react';
import { Badge } from '../../../../components/ui/badge';
import { useSubscription } from '../../context/SubscriptionContext';
import { toast } from 'sonner';
import { AppMode } from '../../../../types';

// Define the plan interface locally or import from types
interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  billingPeriod: 'monthly' | 'yearly'; // Changed to match context type
  description: string;
  icon: any;
  gradient: string;
  popular?: boolean;
  features: {
    category: string;
    items: string[];
  }[];
  savings?: string;
  tier: string; // Changed to string to match flexible tier system
}

interface SubscriptionHubProps {
  onBack: () => void;
  userType?: AppMode; // Add userType prop to know which context data to use
}

export function SubscriptionHub({ onBack, userType = 'user' }: SubscriptionHubProps) {
  // FIX: Destructure the correct values from SubscriptionContext
  const { 
    getCurrentTier, 
    userDetails, 
    driverDetails, 
    upgradeSubscription, 
    isLoading 
  } = useSubscription();

  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);

  // Get current subscription data based on userType
  const currentTier = getCurrentTier(userType);
  const subscriptionDetails = userType === 'user' ? userDetails : driverDetails;
  const isSubscribed = currentTier !== 'free' && currentTier !== 'standard';

  const plans: SubscriptionPlan[] = [
    {
      id: 'free',
      name: 'Free',
      price: 0,
      billingPeriod: 'monthly',
      description: 'Basic access to Portal services',
      icon: Gift,
      gradient: 'from-gray-400 to-gray-600',
      tier: 'free',
      features: [
        {
          category: 'Core Services',
          items: [
            'Basic package delivery',
            'Standard ride booking',
            'Food delivery orders',
            'Email support (24-48hr response)'
          ]
        },
        {
          category: 'Fees',
          items: [
            'Standard service fees apply',
            'Peak hour surge pricing',
            'No priority matching'
          ]
        }
      ]
    },
    {
      id: 'plus', // Changed ID to match context tier
      name: 'Portal Plus',
      price: billingCycle === 'monthly' ? 9.99 : 99.99,
      billingPeriod: billingCycle,
      description: 'Save on every order with reduced fees',
      icon: Zap,
      gradient: 'from-blue-500 to-cyan-500',
      tier: 'plus',
      savings: billingCycle === 'yearly' ? 'Save $20/year' : undefined,
      features: [
        {
          category: 'Everything in Free, plus:',
          items: [
            '✨ 50% reduced service fees',
            '📊 Price comparison tools',
            '📅 Schedule future deliveries',
            '❤️ Save favorite locations',
            '💬 Priority email support (12hr response)'
          ]
        },
        {
          category: 'Monthly Benefits',
          items: [
            '$5 off first order each month',
            'Early access to new features'
          ]
        }
      ]
    },
    {
      id: 'pro', // Changed ID to match context tier
      name: 'Portal Pro',
      price: billingCycle === 'monthly' ? 19.99 : 199.99,
      billingPeriod: billingCycle,
      description: 'The complete Portal experience with premium features',
      icon: Rocket,
      gradient: 'from-purple-500 to-pink-500',
      popular: true,
      tier: 'pro',
      savings: billingCycle === 'yearly' ? 'Save $40/year' : undefined,
      features: [
        {
          category: 'Everything in Plus, plus:',
          items: [
            '🚀 ZERO service fees on all orders',
            '⚡ Priority driver matching',
            '💳 5% cashback on every order',
            '🎁 Exclusive deals & discounts',
            '🔄 Free cancellations (no penalty)',
            '📱 Live chat support (1hr response)',
            '🤖 AI-powered recommendations',
            '🌍 Carbon offset included',
            '👥 Family sharing (up to 5 members)',
            '🗺️ Multi-stop journey builder',
            '📊 Advanced analytics dashboard',
            '📴 Offline mode & PWA access'
          ]
        },
        {
          category: 'Special Perks',
          items: [
            '$15 monthly credit',
            'Double points on all orders',
            'Access to VIP community',
            'Priority customer support line'
          ]
        }
      ]
    },
    // Only show Elite if explicitly wanted, or replace Premium logic
    {
      id: 'elite', // Changed to match possible driver tier or advanced user tier
      name: 'Portal Elite',
      price: billingCycle === 'monthly' ? 29.99 : 299.99,
      billingPeriod: billingCycle,
      description: 'Ultimate luxury experience with white-glove service',
      icon: Crown,
      gradient: 'from-yellow-400 via-orange-500 to-red-500',
      tier: 'elite', // Note: User context might not have 'elite', strictly 'pro' is max there usually
      savings: billingCycle === 'yearly' ? 'Save $60/year' : undefined,
      features: [
        {
          category: 'Everything in Pro, plus:',
          items: [
            '👑 White-glove concierge service',
            '🎯 Dedicated account manager',
            '💎 Premium driver network only',
            '🚗 Luxury vehicle options',
            '📸 AR features & technology',
            '🛡️ Unlimited package insurance',
            '⚡ Instant 24/7 VIP support',
            '🌟 API access for integrations',
            '📈 Business analytics tools',
            '🎪 Exclusive events & experiences',
            '🎁 Surprise monthly gifts',
            '✈️ Airport priority service'
          ]
        },
        {
          category: 'VIP Benefits',
          items: [
            '$50 monthly credit',
            '10% cashback on all orders',
            'Triple reward points',
            'Access to beta features',
            'Personal shopping assistant',
            'Custom corporate solutions',
            'Guaranteed delivery windows',
            'No wait time - ever'
          ]
        }
      ]
    }
  ];

  const handleSubscribe = (plan: SubscriptionPlan) => {
    if (plan.tier === currentTier) {
      toast.info('You are already on this plan!');
      return;
    }
    setSelectedPlan(plan);
    setShowConfirmation(true);
  };

  const confirmSubscription = async () => {
    if (selectedPlan) {
      // FIX: Use upgradeSubscription from context
      await upgradeSubscription(userType, selectedPlan.tier, billingCycle);
      setShowConfirmation(false);
    }
  };

  const currentPlanData = plans.find(p => p.tier === currentTier) || plans[0];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-linear-to-r from-purple-600 via-pink-600 to-orange-500 text-white p-6 sticky top-0 z-10 shadow-md"
      >
        <div className="max-w-7xl mx-auto">
          <Button
            onClick={onBack}
            variant="ghost"
            className="text-white hover:bg-white/20 mb-4 pl-0 hover:pl-2 transition-all"
          >
            ← Back
          </Button>
          <div className="flex items-center gap-3 mb-2">
            <Crown className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Portal Subscription Plans</h1>
          </div>
          <p className="text-white/90">
            Save money, unlock premium features, and get the best Portal experience
          </p>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-8">
        {/* Current Subscription Status */}
        {isSubscribed && subscriptionDetails && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="p-6 bg-linear-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 border-purple-100 dark:border-purple-900">
              <div className="flex flex-col md:flex-row md:items-start justify-between mb-6 gap-4">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-full bg-linear-to-br ${currentPlanData.gradient} text-white shadow-lg`}>
                    <currentPlanData.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">Your Current Plan: {currentPlanData?.name}</h2>
                    <p className="text-muted-foreground">
                      ${subscriptionDetails.price}/{subscriptionDetails.cycle === 'monthly' ? 'mo' : 'yr'} • Renews {subscriptionDetails.renewalDate ? new Date(subscriptionDetails.renewalDate).toLocaleDateString() : 'N/A'}
                    </p>
                  </div>
                </div>
                <Badge className={`${subscriptionDetails.status === 'active' ? 'bg-green-600' : 'bg-gray-600'} text-white px-3 py-1 text-sm`}>
                  {subscriptionDetails.status === 'active' ? '✓ Active' : subscriptionDetails.status}
                </Badge>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                  <Gift className="w-6 h-6 mb-2 text-purple-600" />
                  <div className="text-2xl font-bold">$127</div>
                  <div className="text-sm text-muted-foreground">Saved This Month</div>
                </div>
                <div className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                  <TrendingUp className="w-6 h-6 mb-2 text-green-600" />
                  <div className="text-2xl font-bold">45</div>
                  <div className="text-sm text-muted-foreground">Orders This Month</div>
                </div>
                <div className="p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                  <Star className="w-6 h-6 mb-2 text-yellow-600" />
                  <div className="text-2xl font-bold">3,240</div>
                  <div className="text-sm text-muted-foreground">Reward Points</div>
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Billing Cycle Toggle */}
        <div className="flex items-center justify-center gap-4 bg-muted/50 p-2 rounded-full w-fit mx-auto">
          <Button
            variant={billingCycle === 'monthly' ? 'default' : 'ghost'}
            onClick={() => setBillingCycle('monthly')}
            className="rounded-full px-6"
          >
            Monthly
          </Button>
          <Button
            variant={billingCycle === 'yearly' ? 'default' : 'ghost'}
            onClick={() => setBillingCycle('yearly')}
            className="relative rounded-full px-6"
          >
            Yearly
            <Badge className="absolute -top-3 -right-3 bg-green-600 text-white text-xs px-1.5 h-5 pointer-events-none animate-bounce">
              Save 20%
            </Badge>
          </Button>
        </div>

        {/* Subscription Plans */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan, index) => {
            const isCurrent = currentTier === plan.tier;
            const Icon = plan.icon;
            
            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative flex"
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                    <Badge className="bg-linear-to-r from-purple-600 to-pink-600 text-white px-4 py-1 shadow-lg">
                      ⭐ Most Popular
                    </Badge>
                  </div>
                )}
                <Card className={`p-6 flex flex-col w-full transition-all duration-300 ${
                  plan.popular ? 'border-2 border-purple-500 shadow-xl scale-105 z-10' : 'hover:shadow-lg'
                } ${isCurrent ? 'ring-2 ring-green-500 bg-green-50/10 dark:bg-green-900/10' : ''}`}>
                  {/* Plan Header */}
                  <div className="text-center mb-6">
                    <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full bg-linear-to-br ${plan.gradient} mb-4 shadow-lg text-white`}>
                      <Icon className="w-8 h-8" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                    <div className="mb-2 flex items-baseline justify-center gap-1">
                      <span className="text-4xl font-bold">${plan.price}</span>
                      <span className="text-muted-foreground">/{plan.billingPeriod === 'monthly' ? 'mo' : 'yr'}</span>
                    </div>
                    {plan.savings && (
                      <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 mb-2">
                        {plan.savings}
                      </Badge>
                    )}
                    <p className="text-sm text-muted-foreground mt-2">{plan.description}</p>
                  </div>

                  {/* Features */}
                  <div className="space-y-6 mb-6 flex-grow">
                    {plan.features.map((category, idx) => (
                      <div key={idx}>
                        <h4 className="font-semibold text-xs uppercase tracking-wider text-muted-foreground mb-3">{category.category}</h4>
                        <ul className="space-y-3">
                          {category.items.map((item, itemIdx) => (
                            <li key={itemIdx} className="flex items-start gap-2 text-sm">
                              <div className="mt-0.5 p-0.5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 shrink-0">
                                <Check className="w-3 h-3" />
                              </div>
                              <span className="text-foreground/80">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  {/* CTA Button */}
                  <div className="mt-auto pt-4">
                    {isCurrent ? (
                      <Button className="w-full" variant="outline" disabled>
                        <Check className="w-4 h-4 mr-2" />
                        Current Plan
                      </Button>
                    ) : (
                      <Button
                        className={`w-full ${plan.popular ? 'bg-linear-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg text-white' : ''}`}
                        onClick={() => handleSubscribe(plan)}
                        disabled={isLoading}
                        variant={plan.popular ? 'default' : 'outline'}
                      >
                        {plan.tier === 'free' ? 'Downgrade' : 'Upgrade Now'}
                        <ChevronRight className="w-4 h-4 ml-2" />
                      </Button>
                    )}
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Feature Comparison Table */}
        <Card className="p-6 overflow-hidden">
          <h2 className="text-2xl font-bold mb-6">Complete Feature Comparison</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-4 w-1/3">Feature</th>
                  <th className="text-center p-4">Free</th>
                  <th className="text-center p-4">Plus</th>
                  <th className="text-center p-4 bg-purple-50/50 dark:bg-purple-900/10 rounded-t-lg">Pro</th>
                  <th className="text-center p-4">Elite</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {[
                  { name: 'Service Fees', free: 'Full fees', plus: '50% off', pro: '0% fees', elite: '0% fees' },
                  { name: 'Cashback', free: '-', plus: '-', pro: '5%', elite: '10%' },
                  { name: 'Monthly Credit', free: '-', plus: '$5', pro: '$15', elite: '$50' },
                  { name: 'Priority Matching', free: false, plus: false, pro: true, elite: true },
                  { name: 'Live Chat Support', free: false, plus: false, pro: true, elite: true },
                  { name: 'AI Recommendations', free: false, plus: false, pro: true, elite: true },
                  { name: 'Family Sharing', free: false, plus: false, pro: '5 members', elite: 'Unlimited' },
                  { name: 'Multi-Stop Builder', free: false, plus: false, pro: true, elite: true },
                  { name: 'AR Features', free: false, plus: false, pro: false, elite: true },
                  { name: 'White-Glove Service', free: false, plus: false, pro: false, elite: true },
                  { name: 'Concierge Support', free: false, plus: false, pro: false, elite: true },
                  { name: 'Luxury Vehicles', free: false, plus: false, pro: false, elite: true },
                ].map((row, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors">
                    <td className="p-4 font-medium text-sm">{row.name}</td>
                    <td className="p-4 text-center text-sm text-muted-foreground">
                      {typeof row.free === 'boolean' 
                        ? (row.free ? <Check className="w-5 h-5 text-green-600 mx-auto" /> : <X className="w-5 h-5 text-gray-400 mx-auto" />)
                        : row.free
                      }
                    </td>
                    <td className="p-4 text-center text-sm">
                      {typeof row.plus === 'boolean'
                        ? (row.plus ? <Check className="w-5 h-5 text-green-600 mx-auto" /> : <X className="w-5 h-5 text-gray-400 mx-auto" />)
                        : row.plus
                      }
                    </td>
                    <td className="p-4 text-center text-sm bg-purple-50/30 dark:bg-purple-900/5 font-medium">
                      {typeof row.pro === 'boolean'
                        ? (row.pro ? <Check className="w-5 h-5 text-green-600 mx-auto" /> : <X className="w-5 h-5 text-gray-400 mx-auto" />)
                        : row.pro
                      }
                    </td>
                    <td className="p-4 text-center text-sm">
                      {typeof row.elite === 'boolean'
                        ? (row.elite ? <Check className="w-5 h-5 text-green-600 mx-auto" /> : <X className="w-5 h-5 text-gray-400 mx-auto" />)
                        : row.elite
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Benefits Showcase */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6 text-center hover:shadow-lg transition-all cursor-default">
            <div className="w-16 h-16 bg-linear-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white shadow-lg">
              <TrendingUp className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-lg mb-2">Save More Money</h3>
            <p className="text-sm text-muted-foreground">
              Pro members save an average of $127/month on service fees and get exclusive deals
            </p>
          </Card>

          <Card className="p-6 text-center hover:shadow-lg transition-all cursor-default">
            <div className="w-16 h-16 bg-linear-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white shadow-lg">
              <Zap className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-lg mb-2">Premium Features</h3>
            <p className="text-sm text-muted-foreground">
              Unlock AI recommendations, multi-stop routes, family sharing, and exclusive tools
            </p>
          </Card>

          <Card className="p-6 text-center hover:shadow-lg transition-all cursor-default">
            <div className="w-16 h-16 bg-linear-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white shadow-lg">
              <Heart className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-lg mb-2">VIP Treatment</h3>
            <p className="text-sm text-muted-foreground">
              Priority matching, live support, and white-glove service for premium members
            </p>
          </Card>
        </div>

        {/* FAQ */}
        <Card className="p-8">
          <h2 className="text-2xl font-bold mb-6">Frequently Asked Questions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                q: 'Can I cancel anytime?',
                a: 'Yes! You can cancel your subscription at any time. You\'ll continue to have access until the end of your billing period.'
              },
              {
                q: 'What happens to my credits if I downgrade?',
                a: 'Any unused credits will remain in your account for 90 days. You can use them even after downgrading.'
              },
              {
                q: 'Can I switch between monthly and annual billing?',
                a: 'Yes, you can switch at any time. Annual billing gives you 2 months free compared to monthly.'
              },
              {
                q: 'Do family members get their own accounts?',
                a: 'Yes, each family member gets their own account with shared benefits and unified billing.'
              }
            ].map((faq, idx) => (
              <div key={idx} className="p-4 border rounded-xl hover:bg-gray-50 dark:hover:bg-gray-900/50 transition-colors">
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <span className="text-purple-600">Q.</span> {faq.q}
                </h4>
                <p className="text-sm text-muted-foreground pl-6">{faq.a}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirmation && selectedPlan && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowConfirmation(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-white dark:bg-gray-900 rounded-2xl p-8 max-w-md w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className={`w-20 h-20 bg-linear-to-br ${selectedPlan.gradient} rounded-full flex items-center justify-center mx-auto mb-6 text-white shadow-lg`}>
                <selectedPlan.icon className="w-10 h-10" />
              </div>
              <h2 className="text-2xl font-bold text-center mb-2">Confirm Subscription</h2>
              <p className="text-center text-muted-foreground mb-6">
                You're about to subscribe to <strong>{selectedPlan.name}</strong>
              </p>
              
              <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl mb-6 border border-gray-100 dark:border-gray-700">
                <div className="flex justify-between mb-2 text-sm">
                  <span className="text-muted-foreground">Plan:</span>
                  <span className="font-bold">{selectedPlan.name}</span>
                </div>
                <div className="flex justify-between mb-2 text-sm">
                  <span className="text-muted-foreground">Price:</span>
                  <span className="font-bold">${selectedPlan.price}/{selectedPlan.billingPeriod === 'monthly' ? 'mo' : 'yr'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Billing:</span>
                  <span className="font-bold capitalize">{selectedPlan.billingPeriod}</span>
                </div>
              </div>
              
              <div className="space-y-3 mb-6">
                <Button
                  onClick={confirmSubscription}
                  className="w-full bg-linear-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 h-12 text-lg font-medium text-white shadow-lg"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 border-2 border-white/50 border-t-white rounded-full animate-spin"/>
                      Processing...
                    </span>
                  ) : (
                    <>
                      <Crown className="w-5 h-5 mr-2" />
                      Confirm & Subscribe
                    </>
                  )}
                </Button>
                <Button
                  onClick={() => setShowConfirmation(false)}
                  variant="ghost"
                  className="w-full"
                  disabled={isLoading}
                >
                  Cancel
                </Button>
              </div>
              
              <p className="text-xs text-center text-muted-foreground">
                By confirming, you agree to our Terms of Service. This is a demo. No actual payment will be processed.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}