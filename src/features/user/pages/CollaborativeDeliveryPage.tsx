import { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { AnimatedSection } from '../../../components/common/AnimatedSection';
import { 
  ArrowLeft, 
  Package, 
  Plus, 
  DollarSign, 
  Users, 
  CheckCircle, 
  X, 
  MapPin, 
  Clock, 
  UserPlus, 
  Share2, 
  Copy 
} from 'lucide-react';

// Assuming you are using shadcn/ui or a similar library. 
// If your paths differ, please adjust the strings below (e.g., '@/components/ui/button')
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import { Badge } from '../../../components/ui/badge';
import { Progress } from '../../../components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '../../../components/ui/avatar';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '../../../components/ui/card';
import type { Page } from '../../../types';

type CollaborativeDeliveryPageProps = {
  onBack: () => void;
  onNavigate: (page: Page) => void;
};

const mockCollaborativeDeliveries = [
  {
    id: 'cd1',
    initiatorId: 'u1',
    initiatorName: 'Tech Meetup Group',
    initiatorAvatar: 'https://i.pravatar.cc/150?img=30',
    packageDescription: 'Conference supplies and equipment delivery',
    totalCost: 85,
    currentAmount: 65,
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
    pickupAddress: '123 Market St, San Francisco',
    dropoffAddress: '456 Convention Center, San Francisco',
    createdAt: '3 hours ago',
  },
  {
    id: 'cd2',
    initiatorId: 'u2',
    initiatorName: 'Birthday Party Crew',
    initiatorAvatar: 'https://i.pravatar.cc/150?img=31',
    packageDescription: 'Party supplies and decorations',
    totalCost: 45,
    currentAmount: 45,
    contributors: [
      {
        id: 'c4',
        name: 'Sarah Chen',
        avatar: 'https://i.pravatar.cc/150?img=14',
        contributionAmount: 15,
        isPaid: true,
      },
      {
        id: 'c5',
        name: 'Tom Wilson',
        avatar: 'https://i.pravatar.cc/150?img=15',
        contributionAmount: 15,
        isPaid: true,
      },
      {
        id: 'c6',
        name: 'Emma Brown',
        avatar: 'https://i.pravatar.cc/150?img=16',
        contributionAmount: 15,
        isPaid: true,
      },
    ],
    status: 'funded' as const,
    deadline: '1 day',
    pickupAddress: 'Party Store, Downtown SF',
    dropoffAddress: 'Golden Gate Park Pavilion',
    createdAt: '1 day ago',
  },
];

export function CollaborativeDeliveryPage({ onBack, onNavigate }: CollaborativeDeliveryPageProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);

  const handleCopyLink = (deliveryId: string) => {
    toast.success('Invitation link copied to clipboard!');
  };

  const handlePayShare = (deliveryId: string) => {
    toast.success('Payment processed! Thank you for contributing.');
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
                <Package className="w-6 h-6 text-green-500" />
                <h1 className="text-xl">Collaborative Deliveries</h1>
              </div>
            </div>
            <Button className="gap-2" onClick={() => setShowCreateForm(true)}>
              <Plus className="w-4 h-4" />
              Create Collaboration
            </Button>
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
            <h2 className="text-3xl mb-3">Share Package Delivery Costs</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Split delivery costs with friends, family, or group members for bulk orders and
              shared packages
            </p>
          </motion.div>
        </AnimatedSection>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <AnimatedSection delay={0.1}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Active</p>
                    <p className="text-2xl font-bold">2</p>
                  </div>
                  <Package className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>

          <AnimatedSection delay={0.2}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Saved</p>
                    <p className="text-2xl font-bold text-green-500">$234</p>
                  </div>
                  <DollarSign className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>

          <AnimatedSection delay={0.3}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Contributors</p>
                    <p className="text-2xl font-bold">18</p>
                  </div>
                  <Users className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>

          <AnimatedSection delay={0.4}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Completed</p>
                    <p className="text-2xl font-bold">12</p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>
        </div>

        {/* Create Form */}
        {showCreateForm && (
          <AnimatedSection className="mb-8">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Create Collaborative Delivery</CardTitle>
                    <CardDescription>
                      Set up a shared package delivery and invite contributors
                    </CardDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowCreateForm(false)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="description">Package Description</Label>
                  <Textarea
                    id="description"
                    placeholder="What's being delivered?"
                    className="min-h-20"
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="pickup">Pickup Location</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input id="pickup" placeholder="Where to pick up?" className="pl-10" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dropoff">Dropoff Location</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="dropoff"
                        placeholder="Where to deliver?"
                        className="pl-10"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="totalCost">Total Delivery Cost</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="totalCost"
                        type="number"
                        placeholder="0.00"
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contributors">Expected Contributors</Label>
                    <Input id="contributors" type="number" min="2" defaultValue="3" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="deadline">Deadline</Label>
                    <Input id="deadline" type="date" />
                  </div>
                </div>

                <div className="flex gap-4 pt-4 border-t">
                  <Button className="flex-1 gap-2">
                    <Plus className="w-4 h-4" />
                    Create & Invite
                  </Button>
                  <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>
        )}

        {/* Active Collaborations */}
        <div className="space-y-6">
          {mockCollaborativeDeliveries.map((delivery, index) => (
            <AnimatedSection key={delivery.id} delay={index * 0.1}>
              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={delivery.initiatorAvatar} />
                          <AvatarFallback>
                            {delivery.initiatorName.substring(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-semibold text-lg">
                            {delivery.packageDescription}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            by {delivery.initiatorName} · {delivery.createdAt}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant={delivery.status === 'funded' ? 'default' : 'outline'}
                      >
                        {delivery.status}
                      </Badge>
                    </div>

                    {/* Delivery Details */}
                    <div className="grid gap-3 md:grid-cols-2 p-4 bg-accent/50 rounded-lg">
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-green-500 mt-0.5" />
                        <div>
                          <p className="text-xs text-muted-foreground">Pickup</p>
                          <p className="text-sm font-medium">{delivery.pickupAddress}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-red-500 mt-0.5" />
                        <div>
                          <p className="text-xs text-muted-foreground">Dropoff</p>
                          <p className="text-sm font-medium">{delivery.dropoffAddress}</p>
                        </div>
                      </div>
                    </div>

                    {/* Funding Progress */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium">Funding Progress</p>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-orange-500" />
                          <span className="text-sm text-muted-foreground">
                            {delivery.deadline} left
                          </span>
                        </div>
                      </div>
                      <Progress
                        value={(delivery.currentAmount / delivery.totalCost) * 100}
                        className="h-3 mb-2"
                      />
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                          ${delivery.currentAmount} raised of ${delivery.totalCost}
                        </span>
                        <span className="font-semibold text-green-500">
                          {Math.round((delivery.currentAmount / delivery.totalCost) * 100)}%
                        </span>
                      </div>
                    </div>

                    {/* Contributors */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-sm font-medium">
                          Contributors ({delivery.contributors.length})
                        </p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-2"
                          onClick={() => handleCopyLink(delivery.id)}
                        >
                          <UserPlus className="w-4 h-4" />
                          Invite
                        </Button>
                      </div>
                      <div className="space-y-2">
                        {delivery.contributors.map((contributor) => (
                          <div
                            key={contributor.id}
                            className="flex items-center justify-between p-3 border rounded-lg"
                          >
                            <div className="flex items-center gap-3">
                              <Avatar className="w-10 h-10">
                                <AvatarImage src={contributor.avatar} />
                                <AvatarFallback>
                                  {contributor.name.substring(0, 2)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium">{contributor.name}</p>
                                <p className="text-xs text-muted-foreground">
                                  Contributing ${contributor.contributionAmount}
                                </p>
                              </div>
                            </div>
                            <Badge
                              variant={contributor.isPaid ? 'default' : 'outline'}
                              className="text-xs"
                            >
                              {contributor.isPaid ? (
                                <>
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Paid
                                </>
                              ) : (
                                'Pending'
                              )}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-4 border-t">
                      {delivery.status !== 'funded' && (
                        <Button
                          className="flex-1 gap-2"
                          onClick={() => handlePayShare(delivery.id)}
                        >
                          <DollarSign className="w-4 h-4" />
                          Pay My Share ($
                          {(
                            (delivery.totalCost - delivery.currentAmount) /
                            (delivery.contributors.filter((c) => !c.isPaid).length || 1)
                          ).toFixed(2)}
                          )
                        </Button>
                      )}
                      <Button variant="outline" className="flex-1 gap-2">
                        <Share2 className="w-4 h-4" />
                        Share Link
                      </Button>
                      <Button
                        variant="outline"
                        className="gap-2"
                        onClick={() => handleCopyLink(delivery.id)}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </AnimatedSection>
          ))}
        </div>

        {/* Empty State */}
        {mockCollaborativeDeliveries.length === 0 && !showCreateForm && (
          <AnimatedSection>
            <Card>
              <CardContent className="p-12 text-center">
                <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <h3 className="text-xl font-semibold mb-2">
                  No Collaborative Deliveries Yet
                </h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  Create a collaborative delivery to split costs with friends or group members
                </p>
                <Button onClick={() => setShowCreateForm(true)} className="gap-2">
                  <Plus className="w-4 h-4" />
                  Create Collaboration
                </Button>
              </CardContent>
            </Card>
          </AnimatedSection>
        )}

        {/* Benefits Section */}
        <AnimatedSection className="mt-12">
          <Card className="bg-linear-to-r from-green-500/10 to-blue-500/10 border-green-500/20">
            <CardContent className="p-8 text-center">
              <Users className="w-12 h-12 mx-auto mb-4 text-green-500" />
              <h3 className="text-2xl font-semibold mb-2">
                Split Costs, Share Savings
              </h3>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                Perfect for group orders, event supplies, or shared purchases. Invite
                contributors, track payments, and save money together!
              </p>
              <div className="grid gap-4 md:grid-cols-3 max-w-3xl mx-auto text-left">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="w-5 h-5 text-green-500" />
                    <h4 className="font-semibold">Save Money</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Split delivery costs evenly among all contributors
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Users className="w-5 h-5 text-blue-500" />
                    <h4 className="font-semibold">Easy Coordination</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Track who's paid and who's pending in real-time
                  </p>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Share2 className="w-5 h-5 text-purple-500" />
                    <h4 className="font-semibold">Simple Sharing</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Share invitation links via text, email, or social media
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </AnimatedSection>
      </div>
    </div>
  );
}