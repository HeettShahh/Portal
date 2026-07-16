import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '../../../components/ui/avatar';
import { motion } from 'framer-motion';
import { AnimatedSection } from '../../../components/common/AnimatedSection';
import type { Page } from '../../../types';
import {
  ArrowLeft,
  Share2,
  Users,
  Link2,
  MessageCircle,
  MapPin,
  Clock,
  DollarSign,
  Copy,
  Check,
  Twitter,
  Facebook,
  Instagram,
  Send,
  UserPlus,
  Package,
  Car,
  UtensilsCrossed,
} from 'lucide-react';
import { toast } from 'sonner';

type SocialSharingPageProps = {
  onBack: () => void;
  onNavigate: (page: Page) => void;
};

const mockActiveDeliveries = [
  {
    id: 'd1',
    type: 'package' as const,
    description: 'Package delivery to Mission District',
    estimatedArrival: '25 min',
    trackingUrl: 'portal.app/track/ABC123',
    status: 'in-transit',
  },
  {
    id: 'd2',
    type: 'ride' as const,
    description: 'Ride to SFO Airport',
    estimatedArrival: '15 min',
    trackingUrl: 'portal.app/track/XYZ789',
    status: 'driver-assigned',
  },
];

const mockGroupRides = [
  {
    id: 'gr1',
    organizerId: 'u1',
    organizerName: 'Sarah Johnson',
    organizerAvatar: 'https://i.pravatar.cc/150?img=1',
    destination: 'Oracle Park - Giants Game',
    departureTime: 'Tonight at 6:00 PM',
    participants: [
      {
        id: 'p1',
        name: 'Sarah Johnson',
        avatar: 'https://i.pravatar.cc/150?img=1',
        shareAmount: 12.5,
      },
      {
        id: 'p2',
        name: 'Mike Chen',
        avatar: 'https://i.pravatar.cc/150?img=2',
        shareAmount: 12.5,
      },
      {
        id: 'p3',
        name: 'Emma Davis',
        avatar: 'https://i.pravatar.cc/150?img=3',
        shareAmount: 12.5,
      },
    ],
    totalCost: 50,
    status: 'organizing' as const,
    maxParticipants: 4,
  },
  {
    id: 'gr2',
    organizerId: 'u2',
    organizerName: 'John Smith',
    organizerAvatar: 'https://i.pravatar.cc/150?img=4',
    destination: 'Hiking at Twin Peaks',
    departureTime: 'Saturday at 9:00 AM',
    participants: [
      {
        id: 'p4',
        name: 'John Smith',
        avatar: 'https://i.pravatar.cc/150?img=4',
        shareAmount: 8,
      },
      {
        id: 'p5',
        name: 'Lisa Brown',
        avatar: 'https://i.pravatar.cc/150?img=5',
        shareAmount: 8,
      },
    ],
    totalCost: 32,
    status: 'organizing' as const,
    maxParticipants: 4,
  },
];

const mockCollaborativeDeliveries = [
  {
    id: 'cd1',
    initiatorName: 'Tech Meetup Group',
    packageDescription: 'Conference supplies delivery',
    totalCost: 85,
    contributors: [
      {
        id: 'c1',
        name: 'Alex Wang',
        avatar: 'https://i.pravatar.cc/150?img=11',
        contributionAmount: 20,
        isPaid: true,
      },
      {
        id: 'c2',
        name: 'Maria Garcia',
        avatar: 'https://i.pravatar.cc/150?img=12',
        contributionAmount: 25,
        isPaid: true,
      },
      {
        id: 'c3',
        name: 'James Lee',
        avatar: 'https://i.pravatar.cc/150?img=13',
        contributionAmount: 20,
        isPaid: false,
      },
    ],
    status: 'pending' as const,
    deadline: '2 days',
  },
];

export function SocialSharingPage({ onBack, onNavigate }: SocialSharingPageProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyLink = (url: string, id: string) => {
    navigator.clipboard.writeText(`https://${url}`);
    setCopiedId(id);
    toast.success('Tracking link copied!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getTypeIcon = (type: 'package' | 'ride' | 'food') => {
    switch (type) {
      case 'package':
        return <Package className="w-5 h-5 text-blue-500" />;
      case 'ride':
        return <Car className="w-5 h-5 text-purple-500" />;
      case 'food':
        return <UtensilsCrossed className="w-5 h-5 text-orange-500" />;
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
              <div className="flex items-center gap-2">
                <Share2 className="w-6 h-6 text-blue-500" />
                <h1 className="text-xl">Social Sharing & Group Activities</h1>
              </div>
            </div>
          </div>
        </div>
      </motion.nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <AnimatedSection className="text-center mb-8">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-3xl mb-3">Share, Connect, and Save Together</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Share your deliveries, organize group rides, and collaborate on packages with
              friends and family
            </p>
          </motion.div>
        </AnimatedSection>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <AnimatedSection delay={0.1}>
            <Card className="hover:shadow-lg transition-all cursor-pointer">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Link2 className="w-6 h-6 text-blue-500" />
                </div>
                <h3 className="font-semibold mb-2">Share Live Tracking</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Let friends and family track your delivery or ride in real-time
                </p>
                <Button className="w-full">Share Tracking Link</Button>
              </CardContent>
            </Card>
          </AnimatedSection>

          <AnimatedSection delay={0.2}>
            <Card
              className="hover:shadow-lg transition-all cursor-pointer"
              onClick={() => onNavigate('group-rides')}
            >
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-purple-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-6 h-6 text-purple-500" />
                </div>
                <h3 className="font-semibold mb-2">Organize Group Ride</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Pool rides with friends and split the cost evenly
                </p>
                <Button className="w-full">Create Group Ride</Button>
              </CardContent>
            </Card>
          </AnimatedSection>

          <AnimatedSection delay={0.3}>
            <Card
              className="hover:shadow-lg transition-all cursor-pointer"
              onClick={() => onNavigate('collaborative-delivery')}
            >
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Package className="w-6 h-6 text-green-500" />
                </div>
                <h3 className="font-semibold mb-2">Collaborative Delivery</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Multiple people chip in for one package delivery
                </p>
                <Button className="w-full">Start Collaboration</Button>
              </CardContent>
            </Card>
          </AnimatedSection>
        </div>

        {/* Active Deliveries - Share Tracking */}
        <AnimatedSection className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Link2 className="w-5 h-5 text-blue-500" />
                Share Live Tracking
              </CardTitle>
              <CardDescription>
                Share real-time tracking links for your active deliveries
              </CardDescription>
            </CardHeader>
            <CardContent>
              {mockActiveDeliveries.length > 0 ? (
                <div className="space-y-4">
                  {mockActiveDeliveries.map((delivery, index) => (
                    <motion.div
                      key={delivery.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="p-4 border rounded-lg"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-start gap-3">
                          {getTypeIcon(delivery.type)}
                          <div>
                            <h4 className="font-semibold">{delivery.description}</h4>
                            <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                              <div className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                Arrives in {delivery.estimatedArrival}
                              </div>
                              <Badge variant="outline">{delivery.status}</Badge>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 mb-3">
                        <Input
                          value={`https://${delivery.trackingUrl}`}
                          readOnly
                          className="flex-1"
                        />
                        <Button
                          variant="outline"
                          onClick={() =>
                            handleCopyLink(delivery.trackingUrl, delivery.id)
                          }
                          className="gap-2"
                        >
                          {copiedId === delivery.id ? (
                            <>
                              <Check className="w-4 h-4" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4" />
                              Copy
                            </>
                          )}
                        </Button>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <Button variant="outline" size="sm" className="gap-2">
                          <MessageCircle className="w-4 h-4" />
                          SMS
                        </Button>
                        <Button variant="outline" size="sm" className="gap-2">
                          <Twitter className="w-4 h-4" />
                          Twitter
                        </Button>
                        <Button variant="outline" size="sm" className="gap-2">
                          <Facebook className="w-4 h-4" />
                          Facebook
                        </Button>
                        <Button variant="outline" size="sm" className="gap-2">
                          <Instagram className="w-4 h-4" />
                          Instagram
                        </Button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No active deliveries to share</p>
                  <p className="text-sm mt-2">
                    Start a delivery or ride to share tracking with others
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </AnimatedSection>

        {/* Group Rides */}
        <AnimatedSection className="mb-8">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-purple-500" />
                    Group Rides
                  </CardTitle>
                  <CardDescription>
                    Active group rides you're organizing or participating in
                  </CardDescription>
                </div>
                <Button onClick={() => onNavigate('group-rides')}>View All</Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockGroupRides.map((ride, index) => (
                  <motion.div
                    key={ride.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h4 className="font-semibold text-lg mb-1">
                              {ride.destination}
                            </h4>
                            <div className="flex items-center gap-3 text-sm text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                {ride.departureTime}
                              </div>
                              <Badge variant="outline">{ride.status}</Badge>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-green-500">
                              ${ride.totalCost / ride.participants.length}
                            </p>
                            <p className="text-xs text-muted-foreground">per person</p>
                          </div>
                        </div>

                        <div className="mb-4">
                          <p className="text-sm text-muted-foreground mb-2">Participants</p>
                          <div className="flex items-center gap-2">
                            {ride.participants.map((participant) => (
                              <Avatar key={participant.id} className="w-10 h-10">
                                <AvatarImage src={participant.avatar} />
                                <AvatarFallback>
                                  {participant.name.substring(0, 2)}
                                </AvatarFallback>
                              </Avatar>
                            ))}
                            {ride.participants.length < ride.maxParticipants && (
                              <div className="w-10 h-10 border-2 border-dashed rounded-full flex items-center justify-center">
                                <UserPlus className="w-5 h-5 text-muted-foreground" />
                              </div>
                            )}
                            <span className="text-sm text-muted-foreground ml-2">
                              {ride.participants.length}/{ride.maxParticipants} spots
                            </span>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button variant="outline" className="flex-1 gap-2">
                            <UserPlus className="w-4 h-4" />
                            Invite Friends
                          </Button>
                          <Button variant="outline" className="flex-1 gap-2">
                            <Share2 className="w-4 h-4" />
                            Share
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </AnimatedSection>

        {/* Collaborative Deliveries */}
        <AnimatedSection>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="w-5 h-5 text-green-500" />
                    Collaborative Deliveries
                  </CardTitle>
                  <CardDescription>
                    Package deliveries with multiple contributors
                  </CardDescription>
                </div>
                <Button onClick={() => onNavigate('collaborative-delivery')}>
                  View All
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockCollaborativeDeliveries.map((delivery, index) => (
                  <motion.div
                    key={delivery.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h4 className="font-semibold text-lg mb-1">
                              {delivery.initiatorName}
                            </h4>
                            <p className="text-sm text-muted-foreground mb-2">
                              {delivery.packageDescription}
                            </p>
                            <Badge variant="outline">{delivery.status}</Badge>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold">${delivery.totalCost}</p>
                            <p className="text-xs text-muted-foreground">total cost</p>
                          </div>
                        </div>

                        <div className="mb-4">
                          <p className="text-sm text-muted-foreground mb-2">
                            Contributors ({delivery.contributors.length})
                          </p>
                          <div className="space-y-2">
                            {delivery.contributors.map((contributor) => (
                              <div
                                key={contributor.id}
                                className="flex items-center justify-between p-2 bg-accent/50 rounded"
                              >
                                <div className="flex items-center gap-2">
                                  <Avatar className="w-8 h-8">
                                    <AvatarImage src={contributor.avatar} />
                                    <AvatarFallback>
                                      {contributor.name.substring(0, 2)}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span className="text-sm font-medium">
                                    {contributor.name}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-semibold">
                                    ${contributor.contributionAmount}
                                  </span>
                                  {contributor.isPaid && (
                                    <Badge
                                      variant="outline"
                                      className="bg-green-500/10 text-green-500"
                                    >
                                      Paid
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button variant="outline" className="flex-1 gap-2">
                            <UserPlus className="w-4 h-4" />
                            Add Contributors
                          </Button>
                          <Button className="flex-1 gap-2">
                            <DollarSign className="w-4 h-4" />
                            Pay Your Share
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </AnimatedSection>

        {/* Referral Competition Preview */}
        <AnimatedSection className="mt-8">
          <Card className="bg-linear-to-r from-blue-500/10 to-purple-500/10 border-blue-500/20">
            <CardContent className="p-8 text-center">
              <Share2 className="w-12 h-12 mx-auto mb-4 text-blue-500" />
              <h3 className="text-2xl font-semibold mb-2">Invite Friends & Win Prizes</h3>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                Compete with others to invite the most friends. Top referrers win exclusive
                prizes and rewards!
              </p>
              <Button
                size="lg"
                className="gap-2"
                onClick={() => onNavigate('referral-competition')}
              >
                <UserPlus className="w-4 h-4" />
                Join Competition
              </Button>
            </CardContent>
          </Card>
        </AnimatedSection>
      </div>
    </div>
  );
}
