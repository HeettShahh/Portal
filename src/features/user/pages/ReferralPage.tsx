import { useState } from 'react';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '../../../components/ui/dialog';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Progress } from '../../../components/ui/progress';
import { Separator } from '../../../components/ui/separator';
import { Tabs, TabsList, TabsTrigger } from '../../../components/ui/tabs';

import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Award,
  CheckCircle, Clock,
  Copy,
  DollarSign, Facebook,
  Gift,
  Linkedin,
  Mail,
  MessageCircle, RefreshCw,
  Share2,
  TrendingUp,
  Trophy,
  Twitter,
  UserCheck,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { AnimatedSection } from '../../../components/common/AnimatedSection';
import { referralTiers, useReferrals, type ReferralStatus } from '../../shared/hooks/useReferrals';

type ReferralPageProps = {
  onBack: () => void;
};

export function ReferralPage({ onBack }: ReferralPageProps) {
  const {
    referralCode,
    referrals,
    getReferralsByStatus,
    getStats,
    getCurrentTier,
    getNextTier,
    getReferralsUntilNextTier,
    getStatusLabel,
    getStatusColor,
    getReferralLink,
    regenerateCode,
  } = useReferrals();

  const [showShareDialog, setShowShareDialog] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<ReferralStatus | 'all'>('all');

  const stats = getStats();
  const currentTier = getCurrentTier();
  const nextTier = getNextTier();
  const referralsNeeded = getReferralsUntilNextTier();
  const filteredReferrals = getReferralsByStatus(selectedFilter);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(referralCode);
    toast.success('Referral code copied to clipboard!');
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(getReferralLink());
    toast.success('Referral link copied to clipboard!');
  };

  const handleRegenerateCode = async () => {
    await regenerateCode();
    toast.success('New code generated!');
  };

  const handleShareEmail = () => {
    const subject = 'Join Portal - Get $10 Credit!';
    const body = `Hey! I've been using Portal for my deliveries and thought you might like it too.\n\nUse my referral code ${referralCode} when you sign up and get $10 credit!\n\nSign up here: ${getReferralLink()}\n\nThanks!`;
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    toast.success('Opening email client...');
  };

  const handleShareSocial = (platform: string) => {
    const text = `Join Portal with my referral code ${referralCode} and get $10 credit!`;
    const url = getReferralLink();
    
    const urls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`,
    };

    window.open(urls[platform as keyof typeof urls], '_blank');
    toast.success(`Sharing on ${platform}...`);
  };

  const getStatusIcon = (status: ReferralStatus) => {
    const icons = {
      pending: Clock,
      joined: UserCheck,
      completed: CheckCircle,
      rewarded: Gift,
    };
    const Icon = icons[status];
    return <Icon className="w-4 h-4" />;
  };

  const progressToNextTier = nextTier
    ? ((stats.completedReferrals % nextTier.minReferrals) / nextTier.minReferrals) * 100
    : 100;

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
          <div className="flex items-center h-16 gap-4">
            <Button variant="ghost" onClick={onBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <h1 className="text-xl">Referral Program</h1>
          </div>
        </div>
      </motion.nav>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatedSection>
          {/* Hero Section */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card className="mb-6 bg-gradient-to-br from-purple-600 to-pink-600 text-white border-0 shadow-xl overflow-hidden relative">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
              <CardContent className="pt-8 pb-8 relative z-10">
                <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="text-center md:text-left flex-1">
                    <h2 className="text-3xl font-bold mb-2">Give $10, Get $10</h2>
                    <p className="text-purple-100 mb-6 max-w-md">
                      Share Portal with friends. When they complete their first delivery, you both get rewarded!
                    </p>
                    <div className="flex gap-3 justify-center md:justify-start">
                       <Button onClick={() => setShowShareDialog(true)} className="bg-white text-purple-600 hover:bg-purple-50 shadow-sm">
                         <Share2 className="w-4 h-4 mr-2" /> Share Link
                       </Button>
                       <Button variant="outline" onClick={handleRegenerateCode} className="border-white/40 text-white hover:bg-white/10">
                         <RefreshCw className="w-4 h-4" />
                       </Button>
                    </div>
                  </div>

                  <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 w-full max-w-sm border border-white/20">
                    <p className="text-sm text-purple-100 mb-2 font-medium">Your Unique Code</p>
                    <div className="flex gap-2">
                      <div className="flex-1 bg-white/90 rounded px-4 py-3 text-center shadow-inner">
                        <p className="text-2xl font-mono font-bold text-purple-900 tracking-wider">
                          {referralCode || "REGENERATE"}
                        </p>
                      </div>
                      <Button onClick={handleCopyCode} className="h-full bg-purple-800 hover:bg-purple-900 text-white shadow-md">
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Stats */}
          <div className="grid gap-4 md:grid-cols-4 mb-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Total Referrals</p>
                      <p className="text-2xl">{stats.totalReferrals}</p>
                    </div>
                    <Users className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Completed</p>
                      <p className="text-2xl">{stats.completedReferrals}</p>
                    </div>
                    <CheckCircle className="w-8 h-8 text-green-600" />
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
                      <p className="text-sm text-muted-foreground mb-1">Total Earned</p>
                      <p className="text-2xl">${stats.totalEarned.toFixed(2)}</p>
                    </div>
                    <DollarSign className="w-8 h-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Current Tier</p>
                      <Badge className="mt-1">{currentTier.name}</Badge>
                    </div>
                    <Trophy className="w-8 h-8 text-orange-800" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Tier Progress */}
          {nextTier && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Progress to {nextTier.name} Tier
                  </CardTitle>
                  <CardDescription>
                    {referralsNeeded} more completed referral{referralsNeeded !== 1 ? 's' : ''} to
                    unlock {nextTier.name} rewards
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Progress value={progressToNextTier} className="mb-3" />
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>{stats.completedReferrals} completed</span>
                    <span>{nextTier.minReferrals} needed</span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Tier Benefits */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5" />
                Referral Tiers & Rewards
              </CardTitle>
              <CardDescription>Unlock better rewards as you refer more friends</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {referralTiers.map((tier, index) => (
                  <motion.div
                    key={tier.name}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * index }}
                  >
                    <Card
                      className={`${
                        tier.name === currentTier.name
                          ? 'border-purple-600 shadow-lg'
                          : 'border-muted'
                      }`}
                    >
                      <CardContent className="pt-6">
                        <div className="text-center mb-4">
                          <Trophy
                            className={`w-12 h-12 mx-auto mb-2 ${
                              tier.name === currentTier.name
                                ? 'text-purple-600'
                                : 'text-muted-foreground'
                            }`}
                          />
                          <h3 className="mb-1">{tier.name}</h3>
                          {tier.name === currentTier.name && (
                            <Badge variant="default" className="mb-2">
                              Current Tier
                            </Badge>
                          )}
                          <p className="text-sm text-muted-foreground">
                            {tier.minReferrals === 0
                              ? 'Starting tier'
                              : `${tier.minReferrals}+ referrals`}
                          </p>
                        </div>
                        <Separator className="my-3" />
                        <ul className="space-y-2">
                          {tier.perks.map((perk, perkIndex) => (
                            <li key={perkIndex} className="flex items-start gap-2 text-sm">
                              <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                              <span>{perk}</span>
                            </li>
                          ))}
                          {tier.bonus > 0 && (
                            <li className="flex items-start gap-2 text-sm pt-2 border-t">
                              <Gift className="w-4 h-4 text-purple-600 mt-0.5 flex-shrink-0" />
                              <span className="text-purple-600">
                                ${tier.bonus} one-time bonus
                              </span>
                            </li>
                          )}
                        </ul>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Referral List */}
          <Card>
            <CardHeader>
              <CardTitle>Your Referrals</CardTitle>
              <CardDescription>Track the status of your referred friends</CardDescription>
            </CardHeader>
            <CardContent>
              {/* Filter tabs */}
              <Tabs
                defaultValue="all"
                value={selectedFilter}
                onValueChange={(value) => setSelectedFilter(value as ReferralStatus | 'all')}
                className="mb-6"
              >
                <TabsList className="w-full grid-cols-3">
                  <TabsTrigger value="all">All ({referrals.length})</TabsTrigger>
                  <TabsTrigger value="pending">
                    Pending ({getReferralsByStatus('pending').length})
                  </TabsTrigger>
                  <TabsTrigger value="joined">
                    Joined ({getReferralsByStatus('joined').length})
                  </TabsTrigger>
                  <TabsTrigger value="completed">
                    Completed ({getReferralsByStatus('completed').length})
                  </TabsTrigger>
                  <TabsTrigger value="rewarded">
                    Rewarded ({getReferralsByStatus('rewarded').length})
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              {/* Referral cards */}
              <div className="space-y-3">
                <AnimatePresence>
                  {filteredReferrals.length === 0 ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-center py-12"
                    >
                      <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">No referrals in this category</p>
                    </motion.div>
                  ) : (
                    filteredReferrals.map((referral, index) => (
                      <motion.div
                        key={referral.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ delay: index * 0.03 }}
                      >
                        <Card className="hover:shadow-md transition-shadow">
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-4 flex-1">
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white">
                                  {referral.name.charAt(0)}
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <p className="text-sm">{referral.name}</p>
                                    <Badge
                                      className={`${getStatusColor(
                                        referral.status
                                      )} text-white`}
                                    >
                                      {getStatusIcon(referral.status)}
                                      <span className="ml-1">
                                        {getStatusLabel(referral.status)}
                                      </span>
                                    </Badge>
                                  </div>
                                  <p className="text-xs text-muted-foreground">
                                    {referral.email}
                                  </p>
                                  <div className="flex gap-3 mt-2 text-xs text-muted-foreground">
                                    <span>
                                      Referred:{' '}
                                      {new Date(referral.dateReferred).toLocaleDateString()}
                                    </span>
                                    {referral.dateJoined && (
                                      <span>
                                        Joined: {new Date(referral.dateJoined).toLocaleDateString()}
                                      </span>
                                    )}
                                    {referral.orderCount !== undefined && (
                                      <span>{referral.orderCount} orders</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <div className="text-right ml-4">
                                {referral.rewarded ? (
                                  <div className="text-green-600">
                                    <CheckCircle className="w-5 h-5 mx-auto mb-1" />
                                    <p className="text-sm">${referral.rewardAmount.toFixed(2)}</p>
                                  </div>
                                ) : (
                                  <div className="text-muted-foreground">
                                    <Gift className="w-5 h-5 mx-auto mb-1" />
                                    <p className="text-sm">${referral.rewardAmount.toFixed(2)}</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </CardContent>
          </Card>
        </AnimatedSection>
      </div>

      {/* Share Dialog */}
      <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share Your Referral Link</DialogTitle>
            <DialogDescription>Choose how you'd like to share Portal</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Referral link */}
            <div className="space-y-2">
              <Label>Your Referral Link</Label>
              <div className="flex gap-2">
                <Input value={getReferralLink()} readOnly className="flex-1" />
                <Button onClick={handleCopyLink}>
                  <Copy className="w-4 h-4 mr-2" />
                  Copy
                </Button>
              </div>
            </div>

            <Separator />

            {/* Share options */}
            <div className="space-y-2">
              <Label>Share via</Label>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" onClick={handleShareEmail} className="gap-2">
                  <Mail className="w-4 h-4" />
                  Email
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleShareSocial('facebook')}
                  className="gap-2"
                >
                  <Facebook className="w-4 h-4" />
                  Facebook
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleShareSocial('twitter')}
                  className="gap-2"
                >
                  <Twitter className="w-4 h-4" />
                  Twitter
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleShareSocial('linkedin')}
                  className="gap-2"
                >
                  <Linkedin className="w-4 h-4" />
                  LinkedIn
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleShareSocial('whatsapp')}
                  className="gap-2 col-span-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}