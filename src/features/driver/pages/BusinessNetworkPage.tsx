/**
 * @fileoverview BusinessNetworkPage Component
 * * Renders the B2B delivery network interface where drivers can search, filter, 
 * and connect with businesses for delivery partnerships. It includes a statistical 
 * overview, partnership benefits, and a searchable directory of mock businesses.
 * * Dependencies & Links:
 * - UI/Layout: Relies heavily on custom UI components (`../../../components/ui/*`) and `AnimatedSection`.
 * - External Libraries: Uses `framer-motion` for structural animations and `lucide-react` for iconography.
 * - Typing: Uses strict TypeScript interfaces (`BusinessNetworkPageProps`) and imports the global `Page` type from `../../../types`.
 */

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '../../../components/ui/avatar';
import { motion } from 'framer-motion';
import { AnimatedSection } from '../../../components/common/AnimatedSection';
import {
  ArrowLeft,
  Briefcase,
  Search,
  Building2,
  TrendingUp,
  Package,
  Star,
  MapPin,
  Users,
  Calendar,
  DollarSign,
  Shield,
  Phone,
  Mail,
  Globe,
} from 'lucide-react';
import type { Page } from '../../../types';

type BusinessNetworkPageProps = {
  onBack: () => void;
  onNavigate: (page: Page) => void;
};

const mockBusinesses = [
  {
    id: 'b1',
    businessName: 'TechCorp Solutions',
    logo: 'https://i.pravatar.cc/150?img=51',
    industry: 'Technology',
    description: 'Enterprise software company looking for reliable B2B delivery partners',
    deliveryVolume: 'high' as const,
    rating: 4.9,
    verified: true,
    location: 'San Francisco, CA',
    employees: '500-1000',
    lookingFor: ['Regular package delivery', 'Same-day service', 'Multi-stop routes'],
    monthlyDeliveries: 450,
    avgPackageValue: '$500',
    contact: {
      email: 'partnerships@techcorp.com',
      phone: '(555) 123-4567',
      website: 'techcorp.com',
    },
  },
  {
    id: 'b2',
    businessName: 'Green Grocers Inc',
    logo: 'https://i.pravatar.cc/150?img=52',
    industry: 'Food & Beverage',
    description: 'Organic grocery chain seeking food delivery partners',
    deliveryVolume: 'high' as const,
    rating: 4.8,
    verified: true,
    location: 'Oakland, CA',
    employees: '100-500',
    lookingFor: ['Temperature-controlled delivery', 'Weekend availability', 'Bulk orders'],
    monthlyDeliveries: 680,
    avgPackageValue: '$75',
    contact: {
      email: 'delivery@greengrocers.com',
      phone: '(555) 234-5678',
      website: 'greengrocers.com',
    },
  },
  {
    id: 'b3',
    businessName: 'MediCare Pharmacy',
    logo: 'https://i.pravatar.cc/150?img=53',
    industry: 'Healthcare',
    description: 'Pharmacy chain needing prescription and medical supply delivery',
    deliveryVolume: 'medium' as const,
    rating: 5.0,
    verified: true,
    location: 'San Jose, CA',
    employees: '50-100',
    lookingFor: ['Prescription delivery', 'Flexible scheduling', 'Background check required'],
    monthlyDeliveries: 320,
    avgPackageValue: '$150',
    contact: {
      email: 'logistics@medicare.com',
      phone: '(555) 345-6789',
      website: 'medicare-pharmacy.com',
    },
  },
  {
    id: 'b4',
    businessName: 'Fashion Forward Boutique',
    logo: 'https://i.pravatar.cc/150?img=54',
    industry: 'Retail',
    description: 'Fashion e-commerce looking for white-glove delivery service',
    deliveryVolume: 'medium' as const,
    rating: 4.7,
    verified: false,
    location: 'San Francisco, CA',
    employees: '10-50',
    lookingFor: ['White-glove service', 'Evening deliveries', 'Returns handling'],
    monthlyDeliveries: 180,
    avgPackageValue: '$300',
    contact: {
      email: 'shipping@fashionforward.com',
      phone: '(555) 456-7890',
      website: 'fashionforward.com',
    },
  },
];

const partnershipBenefits = [
  {
    title: 'Guaranteed Volume',
    description: 'Secure consistent delivery work with regular business partners',
    icon: Package,
    color: 'text-blue-500',
  },
  {
    title: 'Premium Rates',
    description: 'Earn higher rates for B2B deliveries and bulk orders',
    icon: DollarSign,
    color: 'text-green-500',
  },
  {
    title: 'Priority Support',
    description: 'Dedicated account management for business partnerships',
    icon: Users,
    color: 'text-purple-500',
  },
  {
    title: 'Flexible Scheduling',
    description: 'Plan ahead with scheduled pickups and recurring routes',
    icon: Calendar,
    color: 'text-orange-500',
  },
];

export function BusinessNetworkPage({ onBack, onNavigate }: BusinessNetworkPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState<string>('all');

  const filteredBusinesses = mockBusinesses.filter((business) => {
    const matchesSearch =
      searchQuery === '' ||
      business.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      business.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesIndustry =
      selectedIndustry === 'all' || business.industry === selectedIndustry;
    return matchesSearch && matchesIndustry;
  });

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
                <Briefcase className="w-6 h-6 text-orange-500" />
                <h1 className="text-xl">Business Network</h1>
              </div>
            </div>
            <Button className="gap-2">
              <Building2 className="w-4 h-4" />
              Register Business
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
            <h2 className="text-3xl mb-3">B2B Delivery Network</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Connect with businesses for regular delivery partnerships and premium earnings
            </p>
          </motion.div>

          {/* Search and Filter */}
          <div className="max-w-3xl mx-auto space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search businesses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant={selectedIndustry === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedIndustry('all')}
              >
                All Industries
              </Button>
              <Button
                variant={selectedIndustry === 'Technology' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedIndustry('Technology')}
              >
                Technology
              </Button>
              <Button
                variant={selectedIndustry === 'Food & Beverage' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedIndustry('Food & Beverage')}
              >
                Food & Beverage
              </Button>
              <Button
                variant={selectedIndustry === 'Healthcare' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedIndustry('Healthcare')}
              >
                Healthcare
              </Button>
              <Button
                variant={selectedIndustry === 'Retail' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedIndustry('Retail')}
              >
                Retail
              </Button>
            </div>
          </div>
        </AnimatedSection>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <AnimatedSection delay={0.1}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Active Partners</p>
                    <p className="text-2xl font-bold">156</p>
                  </div>
                  <Building2 className="w-8 h-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>

          <AnimatedSection delay={0.2}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Monthly Volume</p>
                    <p className="text-2xl font-bold">12.5K</p>
                  </div>
                  <Package className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>

          <AnimatedSection delay={0.3}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Avg. B2B Rate</p>
                    <p className="text-2xl font-bold">$45</p>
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

        {/* Partnership Benefits */}
        <AnimatedSection className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Why Join the Business Network?</CardTitle>
              <CardDescription>
                Benefits of partnering with businesses through Portal
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {partnershipBenefits.map((benefit, index) => (
                  <motion.div
                    key={benefit.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="text-center"
                  >
                    <div className="w-12 h-12 bg-accent rounded-full flex items-center justify-center mx-auto mb-3">
                      <benefit.icon className={`w-6 h-6 ${benefit.color}`} />
                    </div>
                    <h4 className="font-semibold mb-2">{benefit.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {benefit.description}
                    </p>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </AnimatedSection>

        {/* Business Listings */}
        <AnimatedSection>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-semibold">Available Partnerships</h3>
              <p className="text-sm text-muted-foreground">
                {filteredBusinesses.length} businesses looking for delivery partners
              </p>
            </div>
          </div>

          <div className="grid gap-6">
            {filteredBusinesses.map((business, index) => (
              <motion.div
                key={business.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-all">
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row gap-6">
                      {/* Business Info */}
                      <div className="flex items-start gap-4">
                        <Avatar className="w-16 h-16">
                          <AvatarImage src={business.logo} />
                          <AvatarFallback>
                            <Building2 className="w-8 h-8" />
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold text-lg">
                              {business.businessName}
                            </h4>
                            {business.verified && (
                              <Shield className="w-4 h-4 text-blue-500" />
                            )}
                          </div>
                          <Badge variant="outline" className="mb-2">
                            {business.industry}
                          </Badge>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                              <span className="font-medium">{business.rating}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              {business.location}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Details */}
                      <div className="flex-1 space-y-4">
                        <p className="text-sm text-muted-foreground">
                          {business.description}
                        </p>

                        <div className="grid gap-3 md:grid-cols-2">
                          <div>
                            <p className="text-xs text-muted-foreground mb-1">
                              Looking For
                            </p>
                            <div className="flex flex-wrap gap-1">
                              {business.lookingFor.map((item, idx) => (
                                <Badge key={idx} variant="secondary" className="text-xs">
                                  {item}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                              <p className="text-muted-foreground">Volume</p>
                              <Badge
                                variant={
                                  business.deliveryVolume === 'high'
                                    ? 'default'
                                    : 'secondary'
                                }
                              >
                                {business.deliveryVolume.toUpperCase()}
                              </Badge>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Monthly</p>
                              <p className="font-semibold">
                                {business.monthlyDeliveries}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div>
                          <p className="text-xs text-muted-foreground mb-1">
                            Contact Information
                          </p>
                          <div className="flex flex-wrap gap-3 text-sm">
                            <div className="flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              <span className="text-blue-500">
                                {business.contact.email}
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              <span>{business.contact.phone}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Globe className="w-3 h-3" />
                              <span className="text-blue-500">
                                {business.contact.website}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-col gap-2 lg:min-w-44">
                        <div className="text-center lg:text-right mb-2">
                          <p className="text-sm text-muted-foreground">
                            Avg. Package Value
                          </p>
                          <p className="text-2xl font-bold text-green-500">
                            {business.avgPackageValue}
                          </p>
                        </div>
                        <Button className="w-full">Request Partnership</Button>
                        <Button variant="outline" className="w-full">
                          Learn More
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </AnimatedSection>

        {/* CTA Section */}
        <AnimatedSection className="mt-12">
          <Card className="bg-linear-to-r from-orange-500/10 to-purple-500/10 border-orange-500/20">
            <CardContent className="p-8 text-center">
              <Building2 className="w-12 h-12 mx-auto mb-4 text-orange-500" />
              <h3 className="text-2xl font-semibold mb-2">
                Are you a business looking for delivery partners?
              </h3>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                Join Portal's Business Network to connect with reliable, verified drivers for
                your delivery needs. Get started today with our business partnership program.
              </p>
              <Button size="lg" className="gap-2">
                <Building2 className="w-4 h-4" />
                Register Your Business
              </Button>
            </CardContent>
          </Card>
        </AnimatedSection>
      </div>
    </div>
  );
}