import { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Separator } from '../../../components/ui/separator';
import { Switch } from '../../../components/ui/switch';
import { Label } from '../../../components/ui/label';
import { Input } from '../../../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../../../components/ui/dialog';
import { useSubscription } from '../../user/hooks/useSubscription';
import type { SubscriptionTier, BillingCycle } from '../../../types/subscription';
import {
  ArrowLeft,
  Check,
  Crown,
  Sparkles,
  Users,
  Shield,
  Zap,
  TrendingUp,
  Calendar,
  CreditCard,
  AlertCircle,
  Gift,
  Mail,
  X,
  Download,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { AnimatedSection } from '../../../components/common/AnimatedSection';
import { toast } from 'sonner';

type SubscriptionsPageProps = {
  onBack: () => void;
};

export function SubscriptionsPage({ onBack }: SubscriptionsPageProps) {
  const {
    subscription,
    billingHistory,
    currentPlan,
    allPlans,
    subscribeToPlan,
    cancelSubscription,
    reactivateSubscription,
    updateBillingCycle,
    toggleAutoRenew,
    addTeamMember,
    removeTeamMember,
    getDaysUntilRenewal,
    isInTrial,
  } = useSubscription();

  const [selectedBillingCycle, setSelectedBillingCycle] = useState<BillingCycle>(
    subscription.billingCycle
  );
  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionTier>('free');
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [showTeamDialog, setShowTeamDialog] = useState(false);
  const [teamMemberEmail, setTeamMemberEmail] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  const handleSelectPlan = (tier: SubscriptionTier) => {
    if (tier === 'free') {
      toast.error('You are already on the free plan');
      return;
    }
    if (tier === subscription.tier && subscription.status === 'active') {
      toast.info('You are already subscribed to this plan');
      return;
    }
    setSelectedPlan(tier);
    setShowUpgradeDialog(true);
  };

  const handleSubscribe = (startTrial: boolean = false) => {
    subscribeToPlan(selectedPlan, selectedBillingCycle, startTrial);
    setShowUpgradeDialog(false);
    
    const plan = allPlans.find((p: { id: string }) => p.id === selectedPlan);
    if (startTrial) {
      toast.success(`🎉 14-day free trial started for ${plan?.name}!`);
    } else {
      toast.success(`✅ Successfully subscribed to ${plan?.name}!`);
    }
  };

  const handleCancelSubscription = () => {
    cancelSubscription();
    setShowCancelDialog(false);
    toast.success('Subscription canceled. You can use it until the end of your billing period.');
  };

  const handleReactivate = () => {
    reactivateSubscription();
    toast.success('Subscription reactivated!');
  };

  const handleToggleAutoRenew = () => {
    toggleAutoRenew();
    toast.success(subscription.autoRenew ? 'Auto-renew disabled' : 'Auto-renew enabled');
  };

  const handleAddTeamMember = () => {
    if (!teamMemberEmail || !teamMemberEmail.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }
    if (subscription.teamMembers && subscription.teamMembers.length >= 10) {
      toast.error('Maximum 10 team members allowed');
      return;
    }
    addTeamMember(teamMemberEmail);
    setTeamMemberEmail('');
    toast.success(`Team member ${teamMemberEmail} added!`);
  };

  const getTierIcon = (tier: SubscriptionTier) => {
    switch (tier) {
      case 'free':
        return <Zap className="w-5 h-5" />;
      case 'plus':
        return <TrendingUp className="w-5 h-5" />;
      case 'premium':
        return <Crown className="w-5 h-5" />;
      case 'business':
        return <Users className="w-5 h-5" />;
      default:
        return <Sparkles className="w-5 h-5" />;
    }
  };

  const getTierColor = (tier: SubscriptionTier) => {
    switch (tier) {
      case 'free':
        return 'from-gray-500 to-gray-600';
      case 'plus':
        return 'from-blue-500 to-blue-600';
      case 'premium':
        return 'from-purple-500 to-purple-600';
      case 'business':
        return 'from-orange-500 to-orange-600';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.nav
        className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-40"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={onBack}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <h1 className="text-xl">Portal Pass Subscriptions</h1>
            </div>
            <Badge className={`bg-linear-to-r ${getTierColor(subscription.tier)} text-white`}>
              {currentPlan.name}
            </Badge>
          </div>
        </div>
      </motion.nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-3 mb-8">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="plans">All Plans</TabsTrigger>
            <TabsTrigger value="billing">Billing</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <AnimatedSection>
              {/* Current Subscription Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card className={`mb-6 bg-linear-to-br ${getTierColor(subscription.tier)} text-white border-0`}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          {getTierIcon(subscription.tier)}
                          <p className="text-sm opacity-90">Current Plan</p>
                        </div>
                        <h2 className="text-3xl mb-2">{currentPlan.name}</h2>
                        <p className="text-sm opacity-90">{currentPlan.description}</p>
                      </div>
                      {subscription.status === 'trialing' && (
                        <Badge className="bg-white/20 text-white">Trial</Badge>
                      )}
                    </div>

                    <Separator className="my-4 bg-white/20" />

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-xs opacity-75 mb-1">Status</p>
                        <p className="text-sm capitalize">{subscription.status}</p>
                      </div>
                      <div>
                        <p className="text-xs opacity-75 mb-1">Billing</p>
                        <p className="text-sm capitalize">{subscription.billingCycle}</p>
                      </div>
                      <div>
                        <p className="text-xs opacity-75 mb-1">Renewal</p>
                        <p className="text-sm">{getDaysUntilRenewal()} days</p>
                      </div>
                      <div>
                        <p className="text-xs opacity-75 mb-1">Total Savings</p>
                        <p className="text-sm">${subscription.totalSavings.toFixed(2)}</p>
                      </div>
                    </div>

                    {isInTrial() && subscription.trialEndsDate && (
                      <div className="mt-4 p-3 bg-white/10 rounded-lg flex items-center gap-2">
                        <Gift className="w-4 h-4" />
                        <p className="text-sm">
                          Trial ends on {new Date(subscription.trialEndsDate).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>

              {/* Benefits & Actions */}
              <div className="grid gap-6 md:grid-cols-2 mb-6">
                {/* Benefits */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <Card>
                    <CardHeader>
                      <CardTitle>Your Benefits</CardTitle>
                      <CardDescription>What's included in your plan</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {currentPlan.benefits.map((benefit: any, index: number) => (
                          <motion.div
                            key={benefit.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 + index * 0.05 }}
                            className="flex items-start gap-3"
                          >
                            <div className={`mt-0.5 ${benefit.included ? 'text-green-600' : 'text-gray-400'}`}>
                              {benefit.included ? (
                                <Check className="w-5 h-5" />
                              ) : (
                                <X className="w-5 h-5" />
                              )}
                            </div>
                            <div className="flex-1">
                              <p className={`text-sm ${!benefit.included && 'text-muted-foreground'}`}>
                                {benefit.title}
                              </p>
                              <p className="text-xs text-muted-foreground">{benefit.description}</p>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Manage Subscription */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <Card>
                    <CardHeader>
                      <CardTitle>Manage Subscription</CardTitle>
                      <CardDescription>Update your plan settings</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {subscription.tier !== 'free' && (
                        <>
                          <div className="flex items-center justify-between">
                            <div>
                              <Label>Auto-Renewal</Label>
                              <p className="text-xs text-muted-foreground">
                                {subscription.autoRenew ? 'Enabled' : 'Disabled'}
                              </p>
                            </div>
                            <Switch
                              checked={subscription.autoRenew}
                              onCheckedChange={handleToggleAutoRenew}
                            />
                          </div>
                          <Separator />
                        </>
                      )}

                      {subscription.tier !== 'free' && subscription.tier !== 'business' && (
                        <Button
                          onClick={() => handleSelectPlan('premium')}
                          className="w-full"
                          variant="default"
                        >
                          <Crown className="w-4 h-4 mr-2" />
                          Upgrade Plan
                        </Button>
                      )}

                      {subscription.tier === 'free' && (
                        <Button
                          onClick={() => handleSelectPlan('plus')}
                          className="w-full bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                        >
                          <Sparkles className="w-4 h-4 mr-2" />
                          Start Free Trial
                        </Button>
                      )}

                      {subscription.tier === 'business' && (
                        <Button onClick={() => setShowTeamDialog(true)} className="w-full" variant="outline">
                          <Users className="w-4 h-4 mr-2" />
                          Manage Team ({subscription.teamMembers?.length || 0}/10)
                        </Button>
                      )}

                      {subscription.tier !== 'free' && subscription.status === 'active' && (
                        <Button
                          onClick={() => setShowCancelDialog(true)}
                          className="w-full"
                          variant="destructive"
                        >
                          Cancel Subscription
                        </Button>
                      )}

                      {subscription.status === 'canceled' && (
                        <Button onClick={handleReactivate} className="w-full" variant="default">
                          Reactivate Subscription
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              </div>

              {/* Stats */}
              <div className="grid gap-4 md:grid-cols-4">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Package Discount</p>
                          <p className="text-2xl">{currentPlan.features.packageDiscount}%</p>
                        </div>
                        <TrendingUp className="w-8 h-8 text-green-600" />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35 }}
                >
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Cashback Rate</p>
                          <p className="text-2xl">{currentPlan.features.cashbackRate}%</p>
                        </div>
                        <Sparkles className="w-8 h-8 text-yellow-600" />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Free Insurance</p>
                          <p className="text-2xl">${currentPlan.features.freeInsurance}</p>
                        </div>
                        <Shield className="w-8 h-8 text-blue-600" />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45 }}
                >
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Total Saved</p>
                          <p className="text-2xl">${subscription.totalSavings.toFixed(0)}</p>
                        </div>
                        <TrendingUp className="w-8 h-8 text-purple-600" />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>
            </AnimatedSection>
          </TabsContent>

          {/* All Plans Tab */}
          <TabsContent value="plans">
            <AnimatedSection>
              {/* Billing Cycle Toggle */}
              <div className="flex justify-center mb-8">
                <Card className="inline-block">
                  <CardContent className="p-2">
                    <div className="flex items-center gap-2">
                      <Button
                        variant={selectedBillingCycle === 'monthly' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setSelectedBillingCycle('monthly')}
                      >
                        Monthly
                      </Button>
                      <Button
                        variant={selectedBillingCycle === 'annual' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setSelectedBillingCycle('annual')}
                      >
                        Annual
                        <Badge className="ml-2 bg-green-600">Save 20%</Badge>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Plans Grid */}
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {allPlans.map((plan: any, index: number) => (
                  <motion.div
                    key={plan.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className={`relative ${plan.popular ? 'border-purple-500 border-2' : ''}`}>
                      {plan.popular && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                          <Badge className="bg-purple-600">Most Popular</Badge>
                        </div>
                      )}
                      <CardHeader>
                        <div className="flex items-center justify-between mb-2">
                          <div className={`p-2 rounded-lg bg-linear-to-br ${getTierColor(plan.id)}`}>
                            <div className="text-white">{getTierIcon(plan.id)}</div>
                          </div>
                          {plan.badge && (
                            <Badge variant="outline" className="text-xs">
                              {plan.badge}
                            </Badge>
                          )}
                        </div>
                        <CardTitle>{plan.name}</CardTitle>
                        <CardDescription className="min-h-10">{plan.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="mb-6">
                          <div className="flex items-baseline gap-1">
                            <span className="text-3xl">
                              $
                              {selectedBillingCycle === 'annual'
                                ? plan.price.annual
                                : plan.price.monthly}
                            </span>
                            {plan.id !== 'free' && (
                              <span className="text-muted-foreground text-sm">
                                /{selectedBillingCycle === 'annual' ? 'year' : 'month'}
                              </span>
                            )}
                          </div>
                          {selectedBillingCycle === 'annual' && plan.price.annual > 0 && (
                            <p className="text-xs text-muted-foreground mt-1">
                              ${(plan.price.annual / 12).toFixed(2)}/month
                            </p>
                          )}
                        </div>

                        <div className="space-y-2 mb-6">
                          {plan.benefits.slice(0, 4).map((benefit: any) => (
                            <div key={benefit.id} className="flex items-start gap-2">
                              <Check
                                className={`w-4 h-4 mt-0.5 shrink-0 ${
                                  benefit.included ? 'text-green-600' : 'text-gray-400'
                                }`}
                              />
                              <p className={`text-xs ${!benefit.included && 'text-muted-foreground'}`}>
                                {benefit.title}
                              </p>
                            </div>
                          ))}
                        </div>

                        <Button
                          onClick={() => handleSelectPlan(plan.id)}
                          className="w-full"
                          variant={plan.id === subscription.tier ? 'outline' : 'default'}
                          disabled={plan.id === subscription.tier}
                        >
                          {plan.id === subscription.tier ? 'Current Plan' : 'Select Plan'}
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </AnimatedSection>
          </TabsContent>

          {/* Billing Tab */}
          <TabsContent value="billing">
            <AnimatedSection>
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Billing History</CardTitle>
                      <CardDescription>View your payment history and invoices</CardDescription>
                    </div>
                    <Button variant="outline" size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      Export
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {billingHistory.length === 0 ? (
                    <div className="text-center py-12">
                      <CreditCard className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">No billing history yet</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {billingHistory.map((record: any, index: number) => (
                        <motion.div
                          key={record.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                        >
                          <Card>
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                  <CreditCard className="w-5 h-5 text-muted-foreground" />
                                  <div>
                                    <p className="text-sm">{record.plan}</p>
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                      <Calendar className="w-3 h-3" />
                                      {new Date(record.date).toLocaleDateString()}
                                    </div>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="text-sm">${record.amount.toFixed(2)}</p>
                                  <Badge
                                    variant={
                                      record.status === 'paid'
                                        ? 'default'
                                        : record.status === 'pending'
                                        ? 'secondary'
                                        : 'destructive'
                                    }
                                    className="text-xs"
                                  >
                                    {record.status}
                                  </Badge>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </AnimatedSection>
          </TabsContent>
        </Tabs>
      </div>

      {/* Upgrade Dialog */}
      <Dialog open={showUpgradeDialog} onOpenChange={setShowUpgradeDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Subscribe to {allPlans.find((p: any) => p.id === selectedPlan)?.name}
            </DialogTitle>
            <DialogDescription>
              Choose your billing cycle and start your subscription
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="p-4 border rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm">Plan Price</p>
                <p className="text-lg">
                  $
                  {selectedBillingCycle === 'annual'
                    ? allPlans.find((p: any) => p.id === selectedPlan)?.price.annual
                    : allPlans.find((p: any) => p.id === selectedPlan)?.price.monthly}
                </p>
              </div>
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <p>Billing Cycle</p>
                <p className="capitalize">{selectedBillingCycle}</p>
              </div>
            </div>

            <div className="space-y-2">
              <Button
                variant={selectedBillingCycle === 'monthly' ? 'default' : 'outline'}
                className="w-full"
                onClick={() => setSelectedBillingCycle('monthly')}
              >
                Monthly Billing
              </Button>
              <Button
                variant={selectedBillingCycle === 'annual' ? 'default' : 'outline'}
                className="w-full"
                onClick={() => setSelectedBillingCycle('annual')}
              >
                Annual Billing
                <Badge className="ml-2 bg-green-600">Save 20%</Badge>
              </Button>
            </div>

            {subscription.tier === 'free' && (
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-start gap-2">
                <Gift className="w-4 h-4 mt-0.5 text-blue-600" />
                <div className="flex-1">
                  <p className="text-sm text-blue-600 dark:text-blue-400">
                    Start with a 14-day free trial
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Cancel anytime before trial ends
                  </p>
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUpgradeDialog(false)}>
              Cancel
            </Button>
            {subscription.tier === 'free' ? (
              <Button onClick={() => handleSubscribe(true)}>
                <Gift className="w-4 h-4 mr-2" />
                Start Free Trial
              </Button>
            ) : (
              <Button onClick={() => handleSubscribe(false)}>Subscribe Now</Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Dialog */}
      <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Subscription?</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel your subscription?
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-5 h-5 mt-0.5 text-yellow-600" />
              <div>
                <p className="text-sm text-yellow-600 dark:text-yellow-400">
                  You'll lose access to premium features
                </p>
                <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                  <li>• Discounts on all services</li>
                  <li>• Priority driver matching</li>
                  <li>• Higher cashback rates</li>
                  <li>• Free insurance coverage</li>
                </ul>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCancelDialog(false)}>
              Keep Subscription
            </Button>
            <Button variant="destructive" onClick={handleCancelSubscription}>
              Cancel Subscription
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Team Management Dialog */}
      <Dialog open={showTeamDialog} onOpenChange={setShowTeamDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Manage Team Members</DialogTitle>
            <DialogDescription>
              Add up to 10 team members to your Business plan
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Add Team Member */}
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder="Enter email address"
                value={teamMemberEmail}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTeamMemberEmail(e.target.value)}
                onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => e.key === 'Enter' && handleAddTeamMember()}
              />
              <Button onClick={handleAddTeamMember}>
                <Mail className="w-4 h-4 mr-2" />
                Add
              </Button>
            </div>

            {/* Team Member List */}
            <div className="space-y-2">
              {subscription.teamMembers && subscription.teamMembers.length > 0 ? (
                subscription.teamMembers.map((email: string, index: number) => (
                  <motion.div
                    key={email}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <p className="text-sm">{email}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        removeTeamMember(email);
                        toast.success(`Removed ${email}`);
                      }}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </motion.div>
                ))
              ) : (
                <p className="text-center text-sm text-muted-foreground py-4">
                  No team members added yet
                </p>
              )}
            </div>

            <p className="text-xs text-muted-foreground text-center">
              {subscription.teamMembers?.length || 0} of 10 team members
            </p>
          </div>

          <DialogFooter>
            <Button onClick={() => setShowTeamDialog(false)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}