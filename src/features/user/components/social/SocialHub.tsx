import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../../components/ui/card';
import { Button } from '../../../../components/ui/button';
import { Input } from '../../../../components/ui/input';
import { Label } from '../../../../components/ui/label';
import { 
  Share2, Users, Gift, Link2, Copy, Check,
  MessageCircle, Heart, TrendingUp, Trophy,
  MapPin, Package, Car, UtensilsCrossed,
  QrCode, Mail, Facebook, Twitter, Instagram, TrendingDown,
  Sparkles, Crown, Award, Plus,
} from 'lucide-react';
import { Badge } from '../../../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../../components/ui/tabs';
import { Avatar } from '../../../../components/ui/avatar';
import { toast } from 'sonner';
import { Progress } from '../../../../components/ui/progress';

interface SharedDelivery {
  id: string;
  shareId: string;
  type: 'package' | 'ride' | 'food';
  title: string;
  trackingUrl: string;
  sharedWith: string[];
  views: number;
  created: string;
  status: 'active' | 'completed' | 'cancelled';
  estimatedArrival: string;
}

interface ReferralStats {
  totalReferrals: number;
  successfulSignups: number;
  earnings: number;
  rank: number;
  nextMilestone: number;
}

interface GroupRide {
  id: string;
  destination: string;
  participants: { name: string; avatar: string; status: 'confirmed' | 'pending' }[];
  maxParticipants: number;
  pricePerPerson: number;
  totalSavings: number;
  departureTime: string;
}

export function SocialHub({ onBack }: { onBack: () => void }) {
  const [sharedDeliveries, setSharedDeliveries] = useState<SharedDelivery[]>([]);
  const [referralStats, setReferralStats] = useState<ReferralStats>({
    totalReferrals: 24,
    successfulSignups: 18,
    earnings: 180,
    rank: 8,
    nextMilestone: 25
  });
  const [groupRides, setGroupRides] = useState<GroupRide[]>([]);
  const [copied, setCopied] = useState(false);
  const [referralCode, setReferralCode] = useState('PORTAL-JOHN2024');

  useEffect(() => {
    // Load mock data
    setSharedDeliveries([
      {
        id: '1',
        shareId: 'TRK-ABC123',
        type: 'package',
        title: 'Gift Package to Mom',
        trackingUrl: 'https://portal.app/track/ABC123',
        sharedWith: ['mom@email.com', 'dad@email.com'],
        views: 8,
        created: '2 hours ago',
        status: 'active',
        estimatedArrival: 'Today, 3:30 PM'
      },
      {
        id: '2',
        shareId: 'RIDE-XYZ789',
        type: 'ride',
        title: 'Airport Pickup',
        trackingUrl: 'https://portal.app/track/XYZ789',
        sharedWith: ['friend@email.com'],
        views: 12,
        created: 'Yesterday',
        status: 'completed',
        estimatedArrival: 'Completed'
      }
    ]);

    setGroupRides([
      {
        id: '1',
        destination: 'Downtown Concert',
        participants: [
          { name: 'You', avatar: '👤', status: 'confirmed' },
          { name: 'Sarah', avatar: '👩', status: 'confirmed' },
          { name: 'Mike', avatar: '👨', status: 'confirmed' },
          { name: 'Jenny', avatar: '👧', status: 'pending' }
        ],
        maxParticipants: 4,
        pricePerPerson: 7.50,
        totalSavings: 22.50,
        departureTime: 'Friday, 7:00 PM'
      }
    ]);
  }, []);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const shareOnSocial = (platform: string) => {
    const shareUrl = `https://portal.app/ref/${referralCode}`;
    const shareText = `Join me on Portal! Get $10 off your first delivery. Use my code: ${referralCode}`;
    
    const urls: any = {
      facebook: `https://facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
      instagram: shareUrl // Would open app on mobile
    };

    if (urls[platform]) {
      window.open(urls[platform], '_blank');
      toast.success(`Opening ${platform}...`);
    }
  };

  const sendEmailInvite = () => {
    const subject = 'Join me on Portal!';
    const body = `Hey! I've been using Portal for deliveries and it's awesome. Use my referral code ${referralCode} to get $10 off your first order!\n\nhttps://portal.app/ref/${referralCode}`;
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    toast.success('Opening email client...');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-linear-to-r from-pink-600 via-purple-600 to-indigo-600 text-white p-6"
      >
        <div className="max-w-7xl mx-auto">
          <Button
            onClick={onBack}
            variant="ghost"
            className="text-white hover:bg-white/20 mb-4"
          >
            ← Back
          </Button>
          <div className="flex items-center gap-3 mb-2">
            <Share2 className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Social & Sharing</h1>
          </div>
          <p className="text-white/90">
            Share deliveries, refer friends, and join group rides to save money
          </p>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto p-6">
        <Tabs defaultValue="referrals" className="space-y-6">
          <TabsList className="grid grid-cols-4 w-full max-w-3xl">
            <TabsTrigger value="referrals">
              <Gift className="w-4 h-4 mr-2" />
              Referrals
            </TabsTrigger>
            <TabsTrigger value="tracking">
              <Share2 className="w-4 h-4 mr-2" />
              Share Tracking
            </TabsTrigger>
            <TabsTrigger value="group-rides">
              <Users className="w-4 h-4 mr-2" />
              Group Rides
            </TabsTrigger>
            <TabsTrigger value="social-proof">
              <TrendingUp className="w-4 h-4 mr-2" />
              Community
            </TabsTrigger>
          </TabsList>

          {/* Referrals Tab */}
          <TabsContent value="referrals" className="space-y-6">
            {/* Referral Stats */}
            <Card className="p-6 bg-linear-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-linear-to-br from-purple-600 to-pink-600 p-3 rounded-lg">
                  <Trophy className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">Referral Dashboard</h2>
                  <p className="text-muted-foreground">You've earned ${referralStats.earnings} so far!</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card className="p-4 text-center">
                  <Users className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                  <div className="text-3xl font-bold">{referralStats.totalReferrals}</div>
                  <div className="text-sm text-muted-foreground">Total Referrals</div>
                </Card>
                <Card className="p-4 text-center">
                  <Check className="w-8 h-8 mx-auto mb-2 text-green-600" />
                  <div className="text-3xl font-bold">{referralStats.successfulSignups}</div>
                  <div className="text-sm text-muted-foreground">Successful Signups</div>
                </Card>
                <Card className="p-4 text-center">
                  <TrendingUp className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                  <div className="text-3xl font-bold">${referralStats.earnings}</div>
                  <div className="text-sm text-muted-foreground">Total Earnings</div>
                </Card>
                <Card className="p-4 text-center">
                  <Crown className="w-8 h-8 mx-auto mb-2 text-yellow-600" />
                  <div className="text-3xl font-bold">#{referralStats.rank}</div>
                  <div className="text-sm text-muted-foreground">Global Rank</div>
                </Card>
              </div>

              <div className="mt-6">
                <div className="flex items-center justify-between mb-2">
                  <Label>Progress to Next Milestone</Label>
                  <span className="text-sm font-semibold">{referralStats.successfulSignups}/{referralStats.nextMilestone}</span>
                </div>
                <Progress value={(referralStats.successfulSignups / referralStats.nextMilestone) * 100} className="h-3" />
                <p className="text-xs text-muted-foreground mt-2">
                  {referralStats.nextMilestone - referralStats.successfulSignups} more signups to unlock $50 bonus!
                </p>
              </div>
            </Card>

            {/* Share Referral Code */}
            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4">Share Your Referral Code</h3>
              <div className="mb-4">
                <Label className="mb-2 block">Your Unique Code</Label>
                <div className="flex gap-2">
                  <Input
                    value={referralCode}
                    readOnly
                    className="font-mono text-lg font-bold"
                  />
                  <Button
                    onClick={() => copyToClipboard(referralCode)}
                    variant="outline"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              <div className="mb-4">
                <Label className="mb-2 block">Referral Link</Label>
                <div className="flex gap-2">
                  <Input
                    value={`https://portal.app/ref/${referralCode}`}
                    readOnly
                    className="font-mono text-sm"
                  />
                  <Button
                    onClick={() => copyToClipboard(`https://portal.app/ref/${referralCode}`)}
                    variant="outline"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                <Button
                  variant="outline"
                  onClick={() => shareOnSocial('facebook')}
                  className="flex items-center gap-2"
                >
                  <Facebook className="w-4 h-4" />
                  Facebook
                </Button>
                <Button
                  variant="outline"
                  onClick={() => shareOnSocial('twitter')}
                  className="flex items-center gap-2"
                >
                  <Twitter className="w-4 h-4" />
                  Twitter
                </Button>
                <Button
                  variant="outline"
                  onClick={sendEmailInvite}
                  className="flex items-center gap-2"
                >
                  <Mail className="w-4 h-4" />
                  Email
                </Button>
                <Button
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <QrCode className="w-4 h-4" />
                  QR Code
                </Button>
              </div>
            </Card>

            {/* How it Works */}
            <Card className="p-6 bg-blue-50 dark:bg-blue-950/20">
              <h3 className="text-lg font-bold mb-4">How Referrals Work</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold shrink-0">
                    1
                  </div>
                  <div>
                    <p className="font-semibold">Share your code</p>
                    <p className="text-sm text-muted-foreground">Send your unique referral code to friends</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold shrink-0">
                    2
                  </div>
                  <div>
                    <p className="font-semibold">They get $10 off</p>
                    <p className="text-sm text-muted-foreground">New users get $10 off their first order</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold shrink-0">
                    3
                  </div>
                  <div>
                    <p className="font-semibold">You earn $10</p>
                    <p className="text-sm text-muted-foreground">Get $10 credit when they complete their first delivery</p>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Share Tracking Tab */}
          <TabsContent value="tracking" className="space-y-6">
            <Card className="p-6 bg-linear-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20">
              <div className="flex items-center gap-3 mb-4">
                <Share2 className="w-6 h-6 text-green-600" />
                <div>
                  <h2 className="text-xl font-bold">Share Real-Time Tracking</h2>
                  <p className="text-sm text-muted-foreground">
                    Let friends and family follow your delivery or ride in real-time
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="p-4 text-center">
                  <Package className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                  <div className="text-2xl font-bold">Gift Tracking</div>
                  <p className="text-sm text-muted-foreground">Recipients can watch their gift arrive</p>
                </Card>
                <Card className="p-4 text-center">
                  <MapPin className="w-8 h-8 mx-auto mb-2 text-green-500" />
                  <div className="text-2xl font-bold">Live Location</div>
                  <p className="text-sm text-muted-foreground">Share your exact ETA with others</p>
                </Card>
                <Card className="p-4 text-center">
                  <Users className="w-8 h-8 mx-auto mb-2 text-purple-500" />
                  <div className="text-2xl font-bold">Safety Feature</div>
                  <p className="text-sm text-muted-foreground">Trusted contacts can follow your journey</p>
                </Card>
              </div>
            </Card>

            <div className="space-y-4">
              <h3 className="text-lg font-bold">Your Shared Deliveries</h3>
              {sharedDeliveries.map((delivery) => (
                <Card key={delivery.id} className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="bg-linear-to-br from-green-500 to-emerald-500 p-3 rounded-lg">
                      {delivery.type === 'package' && <Package className="w-6 h-6 text-white" />}
                      {delivery.type === 'ride' && <Car className="w-6 h-6 text-white" />}
                      {delivery.type === 'food' && <UtensilsCrossed className="w-6 h-6 text-white" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-bold">{delivery.title}</h4>
                          <p className="text-sm text-muted-foreground">ID: {delivery.shareId}</p>
                        </div>
                        <Badge className={
                          delivery.status === 'active' ? 'bg-green-100 text-green-700' :
                          delivery.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                          'bg-gray-100 text-gray-700'
                        }>
                          {delivery.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 mb-3 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          Shared with {delivery.sharedWith.length}
                        </span>
                        <span className="flex items-center gap-1">
                          <TrendingUp className="w-4 h-4" />
                          {delivery.views} views
                        </span>
                        <span>{delivery.created}</span>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => copyToClipboard(delivery.trackingUrl)}
                        >
                          <Link2 className="w-3 h-3 mr-1" />
                          Copy Link
                        </Button>
                        <Button size="sm" variant="outline">
                          <Share2 className="w-3 h-3 mr-1" />
                          Share Again
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Group Rides Tab */}
          <TabsContent value="group-rides" className="space-y-6">
            <Card className="p-6 bg-linear-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20">
              <div className="flex items-center gap-3 mb-4">
                <Users className="w-6 h-6 text-blue-600" />
                <div>
                  <h2 className="text-xl font-bold">Group Ride Splitting</h2>
                  <p className="text-sm text-muted-foreground">
                    Share rides with friends heading to the same place and split the cost
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="p-4 text-center">
                  <TrendingDown className="w-8 h-8 mx-auto mb-2 text-green-500" />
                  <div className="text-2xl font-bold">Save 75%</div>
                  <p className="text-sm text-muted-foreground">When riding with 4 people</p>
                </Card>
                <Card className="p-4 text-center">
                  <Users className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                  <div className="text-2xl font-bold">Easy Split</div>
                  <p className="text-sm text-muted-foreground">Automatic payment division</p>
                </Card>
                <Card className="p-4 text-center">
                  <Sparkles className="w-8 h-8 mx-auto mb-2 text-purple-500" />
                  <div className="text-2xl font-bold">Social Fun</div>
                  <p className="text-sm text-muted-foreground">Make new friends!</p>
                </Card>
              </div>
            </Card>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold">Active Group Rides</h3>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Group Ride
                </Button>
              </div>

              {groupRides.map((ride) => (
                <Card key={ride.id} className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="font-bold text-lg">{ride.destination}</h4>
                      <p className="text-sm text-muted-foreground">{ride.departureTime}</p>
                    </div>
                    <Badge className="bg-green-100 text-green-700">
                      Save ${ride.totalSavings.toFixed(2)}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-2 mb-4">
                    {ride.participants.map((participant, idx) => (
                      <div key={idx} className="flex flex-col items-center">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl ${
                          participant.status === 'confirmed' ? 'bg-green-100' : 'bg-gray-100'
                        }`}>
                          {participant.avatar}
                        </div>
                        <span className="text-xs mt-1">{participant.name}</span>
                      </div>
                    ))}
                    {ride.participants.length < ride.maxParticipants && (
                      <div className="w-12 h-12 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center">
                        <Plus className="w-6 h-6 text-gray-400" />
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                    <div>
                      <div className="text-sm text-muted-foreground">Cost per person</div>
                      <div className="text-2xl font-bold text-blue-600">${ride.pricePerPerson.toFixed(2)}</div>
                    </div>
                    <Button>
                      <Users className="w-4 h-4 mr-2" />
                      Invite Friends
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Social Proof Tab */}
          <TabsContent value="social-proof" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4">Portal in Your Area</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-linear-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 rounded-lg">
                  <Users className="w-12 h-12 text-purple-600" />
                  <div>
                    <div className="text-3xl font-bold">1,247 friends</div>
                    <p className="text-muted-foreground">are using Portal in your city</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-full bg-linear-to-br from-blue-500 to-cyan-500 flex items-center justify-center text-white font-bold">
                        SM
                      </div>
                      <div>
                        <p className="font-semibold">Sarah M.</p>
                        <p className="text-xs text-muted-foreground">Your friend from Facebook</p>
                      </div>
                    </div>
                    <p className="text-sm">Just completed her 50th delivery! 🎉</p>
                  </Card>

                  <Card className="p-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-full bg-linear-to-br from-green-500 to-emerald-500 flex items-center justify-center text-white font-bold">
                        JD
                      </div>
                      <div>
                        <p className="font-semibold">John D.</p>
                        <p className="text-xs text-muted-foreground">Works at TechCorp</p>
                      </div>
                    </div>
                    <p className="text-sm">Saved $150 with Portal Plus this month!</p>
                  </Card>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
