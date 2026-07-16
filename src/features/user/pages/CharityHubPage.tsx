import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Switch } from '../../../components/ui/switch';
import { Label } from '../../../components/ui/label';
import { Progress } from '../../../components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { motion } from 'framer-motion';
import { AnimatedSection } from '../../../components/common/AnimatedSection';
import type { Page } from '../../../types';
import {
  ArrowLeft,
  Heart,
  TrendingUp,
  Package,
  Pill,
  AlertTriangle,
  Users,
  DollarSign,
  Calendar,
  MapPin,
  Clock,
  Shield,
  Award,
  Target,
} from 'lucide-react';

type CharityHubPageProps = {
  onBack: () => void;
  onNavigate: (page: Page) => void;
};

const mockCharityPrograms = [
  {
    id: 'roundup',
    name: 'Round-Up Donations',
    type: 'round-up' as const,
    description: 'Round up your delivery cost to the nearest dollar and donate the difference',
    partnerOrganization: 'United Way',
    logo: '🎯',
    totalRaised: 45678,
    participantCount: 3456,
    impactMetrics: [
      { label: 'Total Donated', value: '$45,678' },
      { label: 'Active Participants', value: '3,456' },
      { label: 'Meals Provided', value: '12,000+' },
    ],
    isActive: true,
  },
  {
    id: 'food-rescue',
    name: 'Food Rescue Program',
    type: 'food-rescue' as const,
    description: 'Deliver surplus food from restaurants to local shelters and food banks',
    partnerOrganization: 'Feeding America',
    logo: '🍲',
    totalRaised: 0,
    participantCount: 892,
    impactMetrics: [
      { label: 'Meals Delivered', value: '23,456' },
      { label: 'Volunteer Drivers', value: '892' },
      { label: 'Partner Restaurants', value: '156' },
    ],
    isActive: false,
  },
  {
    id: 'medical',
    name: 'Medical Deliveries',
    type: 'medical' as const,
    description: 'Free prescription and medical supply delivery for those in need',
    partnerOrganization: 'Health Partners Network',
    logo: '💊',
    totalRaised: 0,
    participantCount: 234,
    impactMetrics: [
      { label: 'Deliveries Completed', value: '5,678' },
      { label: 'Certified Drivers', value: '234' },
      { label: 'Lives Helped', value: '3,400+' },
    ],
    isActive: false,
  },
  {
    id: 'disaster',
    name: 'Disaster Relief Mode',
    type: 'disaster-relief' as const,
    description: 'Volunteer to deliver emergency supplies during natural disasters',
    partnerOrganization: 'Red Cross',
    logo: '🚨',
    totalRaised: 0,
    participantCount: 567,
    impactMetrics: [
      { label: 'Relief Missions', value: '12' },
      { label: 'Volunteer Drivers', value: '567' },
      { label: 'Supplies Delivered', value: '45,000+' },
    ],
    isActive: false,
  },
];

const mockRecentDonations = [
  { id: 1, deliveryId: 'D123', amount: 0.47, charity: 'United Way', date: '2 hours ago' },
  { id: 2, deliveryId: 'D124', amount: 1.23, charity: 'United Way', date: '5 hours ago' },
  { id: 3, deliveryId: 'D125', amount: 0.89, charity: 'United Way', date: '1 day ago' },
];

export function CharityHubPage({ onBack, onNavigate }: CharityHubPageProps) {
  const [roundUpEnabled, setRoundUpEnabled] = useState(true);

  const totalPersonalDonations = mockRecentDonations.reduce(
    (sum, donation) => sum + donation.amount,
    0
  );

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
                <Heart className="w-6 h-6 text-red-500" />
                <h1 className="text-xl">Charity & Give-Back Programs</h1>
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
            <h2 className="text-3xl mb-3">Make Every Delivery Count</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Turn your Portal deliveries into opportunities to give back to your community
            </p>
          </motion.div>
        </AnimatedSection>

        {/* Impact Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <AnimatedSection delay={0.1}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Your Impact</p>
                    <p className="text-2xl font-bold text-green-500">
                      ${totalPersonalDonations.toFixed(2)}
                    </p>
                  </div>
                  <Heart className="w-8 h-8 text-red-500" />
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>

          <AnimatedSection delay={0.2}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Community Total</p>
                    <p className="text-2xl font-bold">$45.6K</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>

          <AnimatedSection delay={0.3}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Volunteers</p>
                    <p className="text-2xl font-bold">4,149</p>
                  </div>
                  <Users className="w-8 h-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>

          <AnimatedSection delay={0.4}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Lives Helped</p>
                    <p className="text-2xl font-bold">15.4K+</p>
                  </div>
                  <Award className="w-8 h-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>
        </div>

        {/* Charity Programs */}
        <AnimatedSection className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Available Programs</CardTitle>
              <CardDescription>
                Choose how you want to give back to your community
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                {mockCharityPrograms.map((program, index) => (
                  <motion.div
                    key={program.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="hover:shadow-lg transition-all h-full">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="text-4xl">{program.logo}</div>
                            <div>
                              <h4 className="font-semibold text-lg">{program.name}</h4>
                              <p className="text-sm text-muted-foreground">
                                {program.partnerOrganization}
                              </p>
                            </div>
                          </div>
                          <Switch
                            checked={program.isActive}
                            onCheckedChange={() => {
                              if (program.type === 'round-up') {
                                onNavigate('round-up-donations');
                              } else if (program.type === 'food-rescue') {
                                onNavigate('food-rescue');
                              } else if (program.type === 'medical') {
                                onNavigate('medical-delivery');
                              } else if (program.type === 'disaster-relief') {
                                onNavigate('disaster-relief');
                              }
                            }}
                          />
                        </div>

                        <p className="text-sm text-muted-foreground mb-4">
                          {program.description}
                        </p>

                        <div className="space-y-2 mb-4">
                          {program.impactMetrics.map((metric, idx) => (
                            <div key={idx} className="flex justify-between text-sm">
                              <span className="text-muted-foreground">{metric.label}</span>
                              <span className="font-semibold">{metric.value}</span>
                            </div>
                          ))}
                        </div>

                        <Button
                          className="w-full"
                          variant={program.isActive ? 'outline' : 'default'}
                          onClick={() => {
                            if (program.type === 'round-up') {
                              onNavigate('round-up-donations');
                            } else if (program.type === 'food-rescue') {
                              onNavigate('food-rescue');
                            } else if (program.type === 'medical') {
                              onNavigate('medical-delivery');
                            } else if (program.type === 'disaster-relief') {
                              onNavigate('disaster-relief');
                            }
                          }}
                        >
                          {program.isActive ? 'Manage Settings' : 'Learn More'}
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </AnimatedSection>

        {/* Recent Donations */}
        <AnimatedSection className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-green-500" />
                Your Recent Round-Up Donations
              </CardTitle>
              <CardDescription>
                Automatic donations from your recent deliveries
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockRecentDonations.map((donation) => (
                  <div
                    key={donation.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-500/10 rounded-full flex items-center justify-center">
                        <Heart className="w-5 h-5 text-green-500" />
                      </div>
                      <div>
                        <p className="font-medium">Delivery #{donation.deliveryId}</p>
                        <p className="text-sm text-muted-foreground">
                          to {donation.charity}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-green-500">
                        ${donation.amount.toFixed(2)}
                      </p>
                      <p className="text-xs text-muted-foreground">{donation.date}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Total Donated This Month</span>
                  <span className="text-xl font-bold text-green-500">
                    ${totalPersonalDonations.toFixed(2)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </AnimatedSection>

        {/* Impact Stories */}
        <AnimatedSection>
          <Card>
            <CardHeader>
              <CardTitle>Community Impact Stories</CardTitle>
              <CardDescription>
                See how your contributions are making a difference
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="border-l-4 border-blue-500 pl-4">
                  <h4 className="font-semibold mb-2">12,000 Meals Provided</h4>
                  <p className="text-sm text-muted-foreground">
                    Thanks to round-up donations from Portal users, we've provided over 12,000
                    meals to families in need through our partnership with United Way.
                  </p>
                </div>

                <div className="border-l-4 border-green-500 pl-4">
                  <h4 className="font-semibold mb-2">Food Waste Reduced by 40%</h4>
                  <p className="text-sm text-muted-foreground">
                    Our Food Rescue program has helped partner restaurants reduce food waste
                    while delivering nutritious meals to local shelters.
                  </p>
                </div>

                <div className="border-l-4 border-purple-500 pl-4">
                  <h4 className="font-semibold mb-2">3,400 Medical Deliveries</h4>
                  <p className="text-sm text-muted-foreground">
                    Volunteer drivers have completed over 3,400 free medical deliveries,
                    ensuring patients receive critical prescriptions on time.
                  </p>
                </div>

                <div className="border-l-4 border-red-500 pl-4">
                  <h4 className="font-semibold mb-2">Emergency Relief Support</h4>
                  <p className="text-sm text-muted-foreground">
                    During recent natural disasters, Portal's volunteer network delivered
                    45,000+ emergency supplies to affected communities.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </AnimatedSection>

        {/* Call to Action */}
        <AnimatedSection className="mt-8">
          <Card className="bg-linear-to-r from-red-500/10 to-pink-500/10 border-red-500/20">
            <CardContent className="p-8 text-center">
              <Heart className="w-12 h-12 mx-auto mb-4 text-red-500" />
              <h3 className="text-2xl font-semibold mb-2">Every Delivery Makes a Difference</h3>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                Join thousands of Portal users who are turning their everyday deliveries into
                opportunities to help their communities. Enable round-up donations or volunteer
                today!
              </p>
              <div className="flex gap-4 justify-center">
                <Button
                  size="lg"
                  className="gap-2"
                  onClick={() => onNavigate('round-up-donations')}
                >
                  <DollarSign className="w-4 h-4" />
                  Enable Round-Up
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="gap-2"
                  onClick={() => onNavigate('food-rescue')}
                >
                  <Package className="w-4 h-4" />
                  Volunteer to Deliver
                </Button>
              </div>
            </CardContent>
          </Card>
        </AnimatedSection>
      </div>
    </div>
  );
}
