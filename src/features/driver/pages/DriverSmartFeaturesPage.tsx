/**
 * TIER 4: Driver Smart Features Page
 * AI-powered features for drivers: routing, demand forecasting, package matching
 */

import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { ArrowLeft, Brain, Sparkles, Zap, TrendingUp, Package } from 'lucide-react';
import { SmartRoutingPanel } from '../../shared/components/smart/SmartRoutingPanel';
import { DemandForecastPanel } from '../../shared/components/smart/DemandForecastPanel';
import { PackageMatchingPanel } from '../../shared/components/smart/PackageMatchingPanel';
import { AnimatedSection } from '../../../components/common/AnimatedSection';
import { motion } from 'framer-motion';

type DriverSmartFeaturesPageProps = {
  onBack: () => void;
};

export function DriverSmartFeaturesPage({ onBack }: DriverSmartFeaturesPageProps) {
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
            <Button variant="ghost" onClick={onBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            <div className="flex items-center gap-2">
              <Brain className="w-6 h-6 text-purple-600" />
              <h1 className="text-xl font-bold">Smart Driver Features</h1>
              <Sparkles className="w-5 h-5 text-yellow-500" />
            </div>
            <div className="w-24" /> {/* Spacer */}
          </div>
        </div>
      </motion.nav>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatedSection>
          {/* Hero Section */}
          <Card className="mb-8 bg-linear-to-br from-purple-600 via-pink-600 to-blue-600 text-white border-0">
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-2">
                <Zap className="w-8 h-8" />
                AI-Powered Delivery Intelligence
              </CardTitle>
              <CardDescription className="text-white/90">
                Maximize your earnings with intelligent routing, demand forecasting, and package matching
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                  <Zap className="w-8 h-8 mb-2" />
                  <h3 className="font-medium mb-1">Smart Routing</h3>
                  <p className="text-sm text-white/80">
                    Optimize multi-stop routes, avoid traffic, and save fuel
                  </p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                  <TrendingUp className="w-8 h-8 mb-2" />
                  <h3 className="font-medium mb-1">Demand Forecast</h3>
                  <p className="text-sm text-white/80">
                    Heat maps, prime time alerts, and earnings optimization
                  </p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                  <Package className="w-8 h-8 mb-2" />
                  <h3 className="font-medium mb-1">Package Matching</h3>
                  <p className="text-sm text-white/80">
                    Auto-match deliveries and earn batch bonuses
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tabs */}
          <Tabs defaultValue="routing" className="space-y-4">
            <TabsList className="grid w-full md:w-full grid-cols-3">
              <TabsTrigger value="routing">
                <Zap className="w-4 h-4 mr-2" />
                Smart Routing
              </TabsTrigger>
              <TabsTrigger value="forecast">
                <TrendingUp className="w-4 h-4 mr-2" />
                Demand Forecast
              </TabsTrigger>
              <TabsTrigger value="matching">
                <Package className="w-4 h-4 mr-2" />
                Package Matching
              </TabsTrigger>
            </TabsList>

            <TabsContent value="routing">
              <SmartRoutingPanel />
            </TabsContent>

            <TabsContent value="forecast">
              <DemandForecastPanel isDriver={true} />
            </TabsContent>

            <TabsContent value="matching">
              <PackageMatchingPanel />
            </TabsContent>
          </Tabs>
        </AnimatedSection>
      </div>
    </div>
  );
}
