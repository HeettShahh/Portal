import { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { 
  ArrowLeft, 
  Users, 
  Plus, 
  DollarSign, 
  TrendingUp, 
  UserPlus, 
  X, 
  MapPin, 
  Clock, 
  CheckCircle, 
  Share2, 
  Edit, 
  Calendar 
} from 'lucide-react';

import { Button } from '../../../components/ui/button';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '../../../components/ui/avatar';
import { Badge } from '../../../components/ui/badge';
import { AnimatedSection } from '../../../components/common/AnimatedSection';
import type { Page } from '../../../types';

type GroupRidesPageProps = {
  onBack: () => void;
  onNavigate: (page: Page) => void;
};

const mockGroupRides = [
  {
    id: 'gr1',
    organizerId: 'u1',
    organizerName: 'Sarah Johnson',
    organizerAvatar: 'https://i.pravatar.cc/150?img=1',
    destination: 'Oracle Park - Giants Game',
    departureLocation: 'Downtown SF',
    departureTime: 'Tonight at 6:00 PM',
    estimatedDuration: '25 min',
    participants: [
      {
        id: 'p1',
        name: 'Sarah Johnson',
        avatar: 'https://i.pravatar.cc/150?img=1',
        shareAmount: 12.5,
        status: 'confirmed' as const,
      },
      {
        id: 'p2',
        name: 'Mike Chen',
        avatar: 'https://i.pravatar.cc/150?img=2',
        shareAmount: 12.5,
        status: 'confirmed' as const,
      },
      {
        id: 'p3',
        name: 'Emma Davis',
        avatar: 'https://i.pravatar.cc/150?img=3',
        shareAmount: 12.5,
        status: 'pending' as const,
      },
    ],
    totalCost: 50,
    status: 'organizing' as const,
    maxParticipants: 4,
    createdAt: '2 hours ago',
    isOrganizer: true,
  },
  {
    id: 'gr2',
    organizerId: 'u2',
    organizerName: 'John Smith',
    organizerAvatar: 'https://i.pravatar.cc/150?img=4',
    destination: 'Hiking at Twin Peaks',
    departureLocation: 'Mission District',
    departureTime: 'Saturday at 9:00 AM',
    estimatedDuration: '15 min',
    participants: [
      {
        id: 'p4',
        name: 'John Smith',
        avatar: 'https://i.pravatar.cc/150?img=4',
        shareAmount: 8,
        status: 'confirmed' as const,
      },
      {
        id: 'p5',
        name: 'Lisa Brown',
        avatar: 'https://i.pravatar.cc/150?img=5',
        shareAmount: 8,
        status: 'confirmed' as const,
      },
      {
        id: 'you',
        name: 'You',
        avatar: 'https://i.pravatar.cc/150?img=20',
        shareAmount: 8,
        status: 'confirmed' as const,
      },
    ],
    totalCost: 32,
    status: 'confirmed' as const,
    maxParticipants: 4,
    createdAt: '1 day ago',
    isOrganizer: false,
  },
];

const mockPastRides = [
  {
    id: 'past1',
    destination: 'SFO Airport',
    date: '3 days ago',
    participants: 4,
    savings: 15,
  },
  {
    id: 'past2',
    destination: 'Concert at The Warfield',
    date: '1 week ago',
    participants: 3,
    savings: 12,
  },
];

export function GroupRidesPage({ onBack, onNavigate }: GroupRidesPageProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);

  const handleInvite = (rideId: string) => {
    toast.success('Invite link copied to clipboard!');
  };

  const handleLeaveRide = (rideId: string) => {
    toast.success('You have left the group ride');
  };

  const handleCancelRide = (rideId: string) => {
    toast.success('Group ride cancelled');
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
                <Users className="w-6 h-6 text-purple-500" />
                <h1 className="text-xl">Group Rides</h1>
              </div>
            </div>
            <Button className="gap-2" onClick={() => setShowCreateForm(true)}>
              <Plus className="w-4 h-4" />
              Create Group Ride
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
            <h2 className="text-3xl mb-3">Pool Rides with Friends</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Organize group rides, split costs evenly, and make your trips more affordable and fun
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
                    <p className="text-sm text-muted-foreground">Active Rides</p>
                    <p className="text-2xl font-bold">{mockGroupRides.length}</p>
                  </div>
                  <Users className="w-8 h-8 text-purple-500" />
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
                    <p className="text-2xl font-bold text-green-500">$127</p>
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
                    <p className="text-sm text-muted-foreground">Rides Taken</p>
                    <p className="text-2xl font-bold">14</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>

          <AnimatedSection delay={0.4}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Avg. Split</p>
                    <p className="text-2xl font-bold">3.5</p>
                  </div>
                  <UserPlus className="w-8 h-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>
        </div>

        {/* Create Group Ride Form */}
        {showCreateForm && (
          <AnimatedSection className="mb-8">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Create Group Ride</CardTitle>
                    <CardDescription>
                      Organize a ride and invite friends to split the cost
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
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="departure">Departure Location</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="departure"
                        placeholder="Where are you starting from?"
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="destination">Destination</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="destination"
                        placeholder="Where are you going?"
                        className="pl-10"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input id="date" type="date" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="time">Departure Time</Label>
                    <Input id="time" type="time" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="seats">Max Participants</Label>
                    <Input
                      id="seats"
                      type="number"
                      min="2"
                      max="8"
                      defaultValue="4"
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button className="flex-1">Create & Invite Friends</Button>
                  <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>
        )}

        {/* Tabs */}
        <Tabs defaultValue="active" className="space-y-6">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-2">
            <TabsTrigger value="active">Active Rides</TabsTrigger>
            <TabsTrigger value="past">Past Rides</TabsTrigger>
          </TabsList>

          {/* Active Rides */}
          <TabsContent value="active" className="space-y-6">
            {mockGroupRides.map((ride, index) => (
              <AnimatedSection key={ride.id} delay={index * 0.1}>
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {/* Header */}
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-12 h-12">
                            <AvatarImage src={ride.organizerAvatar} />
                            <AvatarFallback>
                              {ride.organizerName.substring(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="font-semibold text-lg">{ride.destination}</h3>
                            <p className="text-sm text-muted-foreground">
                              Organized by {ride.organizerName} · {ride.createdAt}
                            </p>
                          </div>
                        </div>
                        <Badge
                          variant={ride.status === 'confirmed' ? 'default' : 'outline'}
                        >
                          {ride.status}
                        </Badge>
                      </div>

                      {/* Trip Details */}
                      <div className="grid gap-3 md:grid-cols-3 p-4 bg-accent/50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-green-500" />
                          <div>
                            <p className="text-xs text-muted-foreground">From</p>
                            <p className="text-sm font-medium">{ride.departureLocation}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-blue-500" />
                          <div>
                            <p className="text-xs text-muted-foreground">Departure</p>
                            <p className="text-sm font-medium">{ride.departureTime}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-green-500" />
                          <div>
                            <p className="text-xs text-muted-foreground">Per Person</p>
                            <p className="text-sm font-medium">
                              ${(ride.totalCost / ride.participants.length).toFixed(2)}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Participants */}
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <p className="text-sm font-medium">
                            Participants ({ride.participants.length}/{ride.maxParticipants})
                          </p>
                          {ride.participants.length < ride.maxParticipants && (
                            <Button size="sm" variant="outline" className="gap-2">
                              <UserPlus className="w-4 h-4" />
                              Invite
                            </Button>
                          )}
                        </div>
                        <div className="space-y-2">
                          {ride.participants.map((participant) => (
                            <div
                              key={participant.id}
                              className="flex items-center justify-between p-3 border rounded-lg"
                            >
                              <div className="flex items-center gap-3">
                                <Avatar className="w-10 h-10">
                                  <AvatarImage src={participant.avatar} />
                                  <AvatarFallback>
                                    {participant.name.substring(0, 2)}
                                  </AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="font-medium">{participant.name}</p>
                                  <p className="text-xs text-muted-foreground">
                                    ${participant.shareAmount.toFixed(2)} share
                                  </p>
                                </div>
                              </div>
                              <Badge
                                variant={
                                  participant.status === 'confirmed' ? 'default' : 'outline'
                                }
                                className="text-xs"
                              >
                                {participant.status === 'confirmed' && (
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                )}
                                {participant.status}
                              </Badge>
                            </div>
                          ))}
                          {ride.participants.length < ride.maxParticipants && (
                            <div className="flex items-center justify-center p-3 border-2 border-dashed rounded-lg text-muted-foreground">
                              <UserPlus className="w-5 h-5 mr-2" />
                              <span className="text-sm">
                                {ride.maxParticipants - ride.participants.length} spot
                                {ride.maxParticipants - ride.participants.length > 1
                                  ? 's'
                                  : ''}{' '}
                                available
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 pt-2 border-t">
                        {ride.isOrganizer ? (
                          <>
                            <Button
                              variant="outline"
                              className="flex-1 gap-2"
                              onClick={() => handleInvite(ride.id)}
                            >
                              <Share2 className="w-4 h-4" />
                              Share Link
                            </Button>
                            <Button variant="outline" className="flex-1 gap-2">
                              <Edit className="w-4 h-4" />
                              Edit
                            </Button>
                            <Button
                              variant="destructive"
                              className="gap-2"
                              onClick={() => handleCancelRide(ride.id)}
                            >
                              <X className="w-4 h-4" />
                              Cancel
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button
                              variant="outline"
                              className="flex-1 gap-2"
                              onClick={() => handleInvite(ride.id)}
                            >
                              <Share2 className="w-4 h-4" />
                              Share
                            </Button>
                            <Button
                              variant="outline"
                              className="gap-2"
                              onClick={() => handleLeaveRide(ride.id)}
                            >
                              <X className="w-4 h-4" />
                              Leave Ride
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </AnimatedSection>
            ))}

            {mockGroupRides.length === 0 && (
              <Card>
                <CardContent className="p-12 text-center">
                  <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <h3 className="text-xl font-semibold mb-2">No Active Group Rides</h3>
                  <p className="text-muted-foreground mb-6">
                    Create a group ride and invite friends to split the cost
                  </p>
                  <Button onClick={() => setShowCreateForm(true)} className="gap-2">
                    <Plus className="w-4 h-4" />
                    Create Your First Group Ride
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Past Rides */}
          <TabsContent value="past">
            <Card>
              <CardHeader>
                <CardTitle>Ride History</CardTitle>
                <CardDescription>
                  Your completed group rides and total savings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {mockPastRides.map((ride, index) => (
                    <motion.div
                      key={ride.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-500/10 rounded-full flex items-center justify-center">
                          <Users className="w-5 h-5 text-purple-500" />
                        </div>
                        <div>
                          <p className="font-medium">{ride.destination}</p>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="w-3 h-3" />
                            {ride.date}
                            <span>·</span>
                            <Users className="w-3 h-3" />
                            {ride.participants} people
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-green-500">-${ride.savings}</p>
                        <p className="text-xs text-muted-foreground">saved</p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-6 pt-6 border-t">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">Total Savings from Group Rides</span>
                    <span className="text-2xl font-bold text-green-500">
                      $
                      {mockPastRides
                        .reduce((sum, ride) => sum + ride.savings, 0)
                        .toFixed(2)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Benefits Card */}
        <AnimatedSection className="mt-8">
          <Card className="bg-linear-to-r from-purple-500/10 to-pink-500/10 border-purple-500/20">
            <CardContent className="p-8 text-center">
              <Users className="w-12 h-12 mx-auto mb-4 text-purple-500" />
              <h3 className="text-2xl font-semibold mb-2">
                Save Money & Make Memories Together
              </h3>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                Group rides let you split costs with friends while making your trips more
                social and fun. Create a ride, invite your crew, and save!
              </p>
              <Button size="lg" className="gap-2" onClick={() => setShowCreateForm(true)}>
                <Plus className="w-4 h-4" />
                Organize Group Ride
              </Button>
            </CardContent>
          </Card>
        </AnimatedSection>
      </div>
    </div>
  );
}