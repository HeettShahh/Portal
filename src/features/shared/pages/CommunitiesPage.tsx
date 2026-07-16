import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { motion } from 'framer-motion';
import { AnimatedSection } from '../../../components/common/AnimatedSection';
import type { Page } from '../../../types';
import {
  ArrowLeft,
  Users,
  MessageCircle,
  MapPin,
  TrendingUp,
  Car,
  Briefcase,
  Search,
  Plus,
  Heart,
  Shield,
  Flame,
  CheckCircle,
} from 'lucide-react';

type CommunitiesPageProps = {
  onBack: () => void;
  onNavigate: (page: Page) => void;
};

const mockNeighborhoods = [
  {
    id: 'nh1',
    name: 'Downtown Circle',
    location: 'Downtown, San Francisco',
    members: 1234,
    activeMembers: 456,
    postsToday: 23,
    description: 'Connect with neighbors for local deliveries and ride shares',
    verified: true,
    category: 'Urban',
    trending: true,
  },
  {
    id: 'nh2',
    name: 'Sunset District Hub',
    location: 'Sunset, San Francisco',
    members: 892,
    activeMembers: 234,
    postsToday: 15,
    description: 'Local community for package pooling and carpool coordination',
    verified: true,
    category: 'Residential',
    trending: false,
  },
  {
    id: 'nh3',
    name: 'Mission Bay Neighbors',
    location: 'Mission Bay, San Francisco',
    members: 567,
    activeMembers: 178,
    postsToday: 11,
    description: 'Share delivery costs and find reliable local drivers',
    verified: false,
    category: 'Mixed',
    trending: false,
  },
];

const mockDriverForums = [
  {
    id: 'df1',
    name: 'Best Routes & Tips',
    members: 5678,
    activeMembers: 890,
    postsToday: 67,
    description: 'Share your best routes, shortcuts, and efficiency tips',
    category: 'Tips & Tricks',
    icon: '🗺️',
  },
  {
    id: 'df2',
    name: 'Vehicle Maintenance',
    members: 3456,
    activeMembers: 567,
    postsToday: 34,
    description: 'Discuss vehicle care, repairs, and maintenance schedules',
    category: 'Vehicle Care',
    icon: '🔧',
  },
  {
    id: 'df3',
    name: 'Safety First',
    members: 4567,
    activeMembers: 678,
    postsToday: 45,
    description: 'Safety tips, incident reports, and security discussions',
    category: 'Safety',
    icon: '🛡️',
  },
];

const mockBusinessNetworks = [
  {
    id: 'bn1',
    name: 'Tech Startups Delivery Network',
    industry: 'Technology',
    members: 234,
    deliveryVolume: 'high' as const,
    description: 'B2B delivery coordination for tech companies',
    verified: true,
  },
  {
    id: 'bn2',
    name: 'Restaurant Supply Chain',
    industry: 'Food & Beverage',
    members: 456,
    deliveryVolume: 'high' as const,
    description: 'Connect with restaurants for regular delivery partnerships',
    verified: true,
  },
  {
    id: 'bn3',
    name: 'Healthcare Logistics',
    industry: 'Healthcare',
    members: 178,
    deliveryVolume: 'medium' as const,
    description: 'Medical supply and prescription delivery coordination',
    verified: true,
  },
];

export function CommunitiesPage({ onBack, onNavigate }: CommunitiesPageProps) {
  const [searchQuery, setSearchQuery] = useState('');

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
                <Users className="w-6 h-6 text-blue-500" />
                <h1 className="text-xl">Portal Communities</h1>
              </div>
            </div>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Create Community
            </Button>
          </div>
        </div>
      </motion.nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <AnimatedSection className="text-center mb-12">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-4xl mb-4">Connect with Your Community</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              Join local groups, connect with drivers, find carpool partners, and build
              business networks
            </p>
          </motion.div>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search communities, forums, or networks..."
                value={searchQuery}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                className="pl-10 h-12"
              />
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Card
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => onNavigate('communities')}
              >
                <CardContent className="p-6 text-center">
                  <MapPin className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                  <p className="font-medium">Neighborhoods</p>
                  <p className="text-sm text-muted-foreground">Find locals</p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Card
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => onNavigate('driver-forums')}
              >
                <CardContent className="p-6 text-center">
                  <MessageCircle className="w-8 h-8 mx-auto mb-2 text-green-500" />
                  <p className="font-medium">Driver Forums</p>
                  <p className="text-sm text-muted-foreground">Share tips</p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Card
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => onNavigate('carpool-matching')}
              >
                <CardContent className="p-6 text-center">
                  <Car className="w-8 h-8 mx-auto mb-2 text-purple-500" />
                  <p className="font-medium">Carpool</p>
                  <p className="text-sm text-muted-foreground">Find rides</p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Card
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => onNavigate('business-network')}
              >
                <CardContent className="p-6 text-center">
                  <Briefcase className="w-8 h-8 mx-auto mb-2 text-orange-500" />
                  <p className="font-medium">Business</p>
                  <p className="text-sm text-muted-foreground">B2B network</p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </AnimatedSection>

        {/* Tabs for Different Community Types */}
        <Tabs defaultValue="neighborhoods" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 max-w-2xl mx-auto">
            <TabsTrigger value="neighborhoods">Neighborhoods</TabsTrigger>
            <TabsTrigger value="driver-forums">Driver Forums</TabsTrigger>
            <TabsTrigger value="business">Business Networks</TabsTrigger>
          </TabsList>

          {/* Neighborhoods Tab */}
          <TabsContent value="neighborhoods" className="space-y-4">
            <AnimatedSection>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {mockNeighborhoods.map((neighborhood, index) => (
                  <motion.div
                    key={neighborhood.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="hover:shadow-lg transition-all cursor-pointer group">
                      <CardHeader>
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <CardTitle className="text-lg group-hover:text-blue-500 transition-colors">
                                {neighborhood.name}
                              </CardTitle>
                              {neighborhood.verified && (
                                <CheckCircle className="w-4 h-4 text-blue-500" />
                              )}
                              {neighborhood.trending && (
                                <Flame className="w-4 h-4 text-orange-500" />
                              )}
                            </div>
                            <CardDescription className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {neighborhood.location}
                            </CardDescription>
                          </div>
                        </div>
                        <Badge variant="secondary">{neighborhood.category}</Badge>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground mb-4">
                          {neighborhood.description}
                        </p>
                        <div className="grid grid-cols-3 gap-2 text-center">
                          <div>
                            <div className="font-semibold text-lg">
                              {neighborhood.members.toLocaleString()}
                            </div>
                            <div className="text-xs text-muted-foreground">Members</div>
                          </div>
                          <div>
                            <div className="font-semibold text-lg text-green-500">
                              {neighborhood.activeMembers}
                            </div>
                            <div className="text-xs text-muted-foreground">Active</div>
                          </div>
                          <div>
                            <div className="font-semibold text-lg text-blue-500">
                              {neighborhood.postsToday}
                            </div>
                            <div className="text-xs text-muted-foreground">Today</div>
                          </div>
                        </div>
                        <Button className="w-full mt-4">Join Community</Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </AnimatedSection>
          </TabsContent>

          {/* Driver Forums Tab */}
          <TabsContent value="driver-forums" className="space-y-4">
            <AnimatedSection>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {mockDriverForums.map((forum, index) => (
                  <motion.div
                    key={forum.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="hover:shadow-lg transition-all cursor-pointer group">
                      <CardHeader>
                        <div className="flex items-center gap-3 mb-2">
                          <div className="text-3xl">{forum.icon}</div>
                          <div className="flex-1">
                            <CardTitle className="text-lg group-hover:text-green-500 transition-colors">
                              {forum.name}
                            </CardTitle>
                            <Badge variant="outline" className="mt-1">
                              {forum.category}
                            </Badge>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground mb-4">
                          {forum.description}
                        </p>
                        <div className="grid grid-cols-3 gap-2 text-center">
                          <div>
                            <div className="font-semibold text-lg">
                              {forum.members.toLocaleString()}
                            </div>
                            <div className="text-xs text-muted-foreground">Members</div>
                          </div>
                          <div>
                            <div className="font-semibold text-lg text-green-500">
                              {forum.activeMembers}
                            </div>
                            <div className="text-xs text-muted-foreground">Active</div>
                          </div>
                          <div>
                            <div className="font-semibold text-lg text-blue-500">
                              {forum.postsToday}
                            </div>
                            <div className="text-xs text-muted-foreground">Posts</div>
                          </div>
                        </div>
                        <Button className="w-full mt-4">Join Forum</Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </AnimatedSection>
          </TabsContent>

          {/* Business Networks Tab */}
          <TabsContent value="business" className="space-y-4">
            <AnimatedSection>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {mockBusinessNetworks.map((network, index) => (
                  <motion.div
                    key={network.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="hover:shadow-lg transition-all cursor-pointer group">
                      <CardHeader>
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <CardTitle className="text-lg group-hover:text-orange-500 transition-colors">
                                {network.name}
                              </CardTitle>
                              {network.verified && (
                                <Shield className="w-4 h-4 text-blue-500" />
                              )}
                            </div>
                            <CardDescription>{network.industry}</CardDescription>
                          </div>
                        </div>
                        <Badge
                          variant={
                            network.deliveryVolume === 'high'
                              ? 'default'
                              : 'secondary'
                          }
                        >
                          {network.deliveryVolume.toUpperCase()} Volume
                        </Badge>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground mb-4">
                          {network.description}
                        </p>
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <div className="font-semibold text-lg">
                              {network.members}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Business Members
                            </div>
                          </div>
                          <TrendingUp className="w-5 h-5 text-green-500" />
                        </div>
                        <Button className="w-full">Request to Join</Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </AnimatedSection>
          </TabsContent>
        </Tabs>

        {/* My Communities Section */}
        <AnimatedSection className="mt-12">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-red-500" />
                My Communities
              </CardTitle>
              <CardDescription>
                Communities you've joined and actively participate in
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>You haven't joined any communities yet</p>
                <p className="text-sm mt-2">
                  Explore and join communities to connect with others
                </p>
              </div>
            </CardContent>
          </Card>
        </AnimatedSection>
      </div>
    </div>
  );
}
