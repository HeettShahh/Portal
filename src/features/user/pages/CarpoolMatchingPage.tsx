import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '../../../components/ui/avatar';
import { motion } from 'framer-motion';
import { AnimatedSection } from '../../../components/common/AnimatedSection';
import {
  ArrowLeft,
  Car,
  MapPin,
  Calendar,
  Clock,
  Users,
  Star,
  Shield,
  DollarSign,
  Search,
  Filter,
  TrendingUp,
  Heart,
} from 'lucide-react';
import type { Page } from '../../../types';

type CarpoolMatchingPageProps = {
  onBack: () => void;
  onNavigate: (page: Page) => void;
};

const mockCarpoolMatches = [
  {
    id: 'cp1',
    driverName: 'Sarah Johnson',
    driverAvatar: 'https://i.pravatar.cc/150?img=1',
    driverRating: 4.9,
    verified: true,
    route: {
      from: 'Downtown SF',
      to: 'Silicon Valley',
    },
    schedule: {
      days: ['Mon', 'Wed', 'Fri'],
      time: '8:00 AM',
    },
    seatsAvailable: 2,
    pricePerSeat: 12,
    matchScore: 95,
    tripCount: 156,
    preferences: ['No smoking', 'Music OK', 'Conversation welcome'],
  },
  {
    id: 'cp2',
    driverName: 'Michael Chen',
    driverAvatar: 'https://i.pravatar.cc/150?img=2',
    driverRating: 4.8,
    verified: true,
    route: {
      from: 'Mission District',
      to: 'Oakland',
    },
    schedule: {
      days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      time: '7:30 AM',
    },
    seatsAvailable: 3,
    pricePerSeat: 8,
    matchScore: 89,
    tripCount: 203,
    preferences: ['Quiet ride', 'No pets'],
  },
  {
    id: 'cp3',
    driverName: 'Emma Williams',
    driverAvatar: 'https://i.pravatar.cc/150?img=3',
    driverRating: 5.0,
    verified: true,
    route: {
      from: 'Sunset District',
      to: 'Financial District',
    },
    schedule: {
      days: ['Mon', 'Tue', 'Thu'],
      time: '8:15 AM',
    },
    seatsAvailable: 1,
    pricePerSeat: 10,
    matchScore: 82,
    tripCount: 98,
    preferences: ['Music lover', 'Podcasts OK', 'Pet friendly'],
  },
];

const mockSavedRoutes = [
  { from: 'Home - 123 Main St', to: 'Work - Tech Park', frequency: 'Daily' },
  { from: 'Home - 123 Main St', to: 'Gym - 456 Oak Ave', frequency: 'Weekly' },
];

export function CarpoolMatchingPage({ onBack, onNavigate }: CarpoolMatchingPageProps) {
  const [fromLocation, setFromLocation] = useState('');
  const [toLocation, setToLocation] = useState('');
  const [showFilters, setShowFilters] = useState(false);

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
                <Car className="w-6 h-6 text-purple-500" />
                <h1 className="text-xl">Carpool Matching</h1>
              </div>
            </div>
            <Button className="gap-2">
              <Users className="w-4 h-4" />
              Offer a Ride
            </Button>
          </div>
        </div>
      </motion.nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <AnimatedSection className="mb-8">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-8"
          >
            <h2 className="text-3xl mb-3">Find Your Regular Ride-Share Partners</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Save money, reduce carbon footprint, and make new friends with regular carpools
            </p>
          </motion.div>

          {/* Search Form */}
          <Card className="max-w-3xl mx-auto">
            <CardHeader>
              <CardTitle>Find Carpool Matches</CardTitle>
              <CardDescription>
                Enter your regular route to find compatible ride-share partners
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="from">From</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="from"
                      placeholder="Starting location"
                      value={fromLocation}
                      onChange={(e) => setFromLocation(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="to">To</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="to"
                      placeholder="Destination"
                      value={toLocation}
                      onChange={(e) => setToLocation(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button className="flex-1 gap-2">
                  <Search className="w-4 h-4" />
                  Find Matches
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowFilters(!showFilters)}
                  className="gap-2"
                >
                  <Filter className="w-4 h-4" />
                  Filters
                </Button>
              </div>

              {showFilters && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  className="border-t pt-4 space-y-4"
                >
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label>Days</Label>
                      <div className="flex flex-wrap gap-2">
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                          <Button key={day} variant="outline" size="sm">
                            {day}
                          </Button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="time">Departure Time</Label>
                      <Input id="time" type="time" defaultValue="08:00" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="max-price">Max Price per Seat</Label>
                      <Input
                        id="max-price"
                        type="number"
                        placeholder="$15"
                        defaultValue="15"
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </CardContent>
          </Card>
        </AnimatedSection>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <AnimatedSection delay={0.1}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Active Carpools</p>
                    <p className="text-2xl font-bold">234</p>
                  </div>
                  <Car className="w-8 h-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>

          <AnimatedSection delay={0.2}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">CO₂ Saved</p>
                    <p className="text-2xl font-bold">12.4T</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>

          <AnimatedSection delay={0.3}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Avg. Savings</p>
                    <p className="text-2xl font-bold">$450/mo</p>
                  </div>
                  <DollarSign className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>

          <AnimatedSection delay={0.4}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Avg. Rating</p>
                    <p className="text-2xl font-bold">4.8</p>
                  </div>
                  <Star className="w-8 h-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>
        </div>

        {/* Saved Routes */}
        <AnimatedSection className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-red-500" />
                My Regular Routes
              </CardTitle>
              <CardDescription>Quick access to your frequent routes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockSavedRoutes.map((route, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <MapPin className="w-5 h-5 text-purple-500" />
                      <div>
                        <p className="font-medium">
                          {route.from} → {route.to}
                        </p>
                        <p className="text-sm text-muted-foreground">{route.frequency}</p>
                      </div>
                    </div>
                    <Button size="sm">Find Matches</Button>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </AnimatedSection>

        {/* Carpool Matches */}
        <AnimatedSection>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-semibold">Top Matches</h3>
              <p className="text-sm text-muted-foreground">
                Showing {mockCarpoolMatches.length} best matches for your route
              </p>
            </div>
          </div>

          <div className="grid gap-6">
            {mockCarpoolMatches.map((match, index) => (
              <motion.div
                key={match.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-all">
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row gap-6">
                      {/* Driver Info */}
                      <div className="flex items-start gap-4">
                        <Avatar className="w-16 h-16">
                          <AvatarImage src={match.driverAvatar} />
                          <AvatarFallback>
                            {match.driverName.substring(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold">{match.driverName}</h4>
                            {match.verified && (
                              <Shield className="w-4 h-4 text-blue-500" />
                            )}
                          </div>
                          <div className="flex items-center gap-1 text-sm mb-2">
                            <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                            <span className="font-medium">{match.driverRating}</span>
                            <span className="text-muted-foreground">
                              · {match.tripCount} trips
                            </span>
                          </div>
                          <Badge
                            variant="outline"
                            className="bg-purple-500/10 text-purple-500"
                          >
                            {match.matchScore}% Match
                          </Badge>
                        </div>
                      </div>

                      {/* Route & Schedule */}
                      <div className="flex-1 space-y-4">
                        <div className="grid gap-3 md:grid-cols-2">
                          <div>
                            <p className="text-sm text-muted-foreground mb-1">Route</p>
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4 text-green-500" />
                              <span className="font-medium">{match.route.from}</span>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <MapPin className="w-4 h-4 text-red-500" />
                              <span className="font-medium">{match.route.to}</span>
                            </div>
                          </div>

                          <div>
                            <p className="text-sm text-muted-foreground mb-1">Schedule</p>
                            <div className="flex items-center gap-2 mb-1">
                              <Calendar className="w-4 h-4" />
                              <span className="font-medium">
                                {match.schedule.days.join(', ')}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4" />
                              <span className="font-medium">{match.schedule.time}</span>
                            </div>
                          </div>
                        </div>

                        {/* Preferences */}
                        <div>
                          <p className="text-sm text-muted-foreground mb-2">Preferences</p>
                          <div className="flex flex-wrap gap-2">
                            {match.preferences.map((pref, idx) => (
                              <Badge key={idx} variant="secondary">
                                {pref}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Booking Info */}
                      <div className="flex flex-col justify-between items-end gap-4 md:min-w-48">
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">Price per seat</p>
                          <p className="text-3xl font-bold text-green-500">
                            ${match.pricePerSeat}
                          </p>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                            <Users className="w-4 h-4" />
                            {match.seatsAvailable} seats left
                          </div>
                        </div>
                        <div className="flex flex-col gap-2 w-full">
                          <Button className="w-full">Request to Join</Button>
                          <Button variant="outline" className="w-full">
                            Send Message
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </AnimatedSection>

        {/* Benefits Section */}
        <AnimatedSection className="mt-12">
          <Card>
            <CardHeader>
              <CardTitle>Why Carpool with Portal?</CardTitle>
              <CardDescription>
                Join thousands of commuters saving money and helping the environment
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-3">
                <div className="text-center">
                  <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-3">
                    <DollarSign className="w-6 h-6 text-green-500" />
                  </div>
                  <h4 className="font-semibold mb-2">Save Money</h4>
                  <p className="text-sm text-muted-foreground">
                    Split gas and parking costs. Save up to $500/month on commuting
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-3">
                    <TrendingUp className="w-6 h-6 text-blue-500" />
                  </div>
                  <h4 className="font-semibold mb-2">Reduce Carbon</h4>
                  <p className="text-sm text-muted-foreground">
                    Lower your carbon footprint. One carpool removes 4 cars from the road
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-purple-500/10 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Users className="w-6 h-6 text-purple-500" />
                  </div>
                  <h4 className="font-semibold mb-2">Make Connections</h4>
                  <p className="text-sm text-muted-foreground">
                    Meet new people with similar commutes and build lasting friendships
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