/**
 * TIER 4: Smart Features Page
 * Showcases all AI-powered features for users
 */

import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { ArrowLeft, Brain, Sparkles, Zap, TrendingDown } from 'lucide-react';
import { SmartRoutingPanel } from '../../shared/components/smart/SmartRoutingPanel';
import { DemandForecastPanel } from '../../shared/components/smart/DemandForecastPanel';
import { AnimatedSection } from '../../../components/common/AnimatedSection';
import { motion } from 'framer-motion';

type SmartFeaturesPageProps = {
  onBack: () => void;
};

export function SmartFeaturesPage({ onBack }: SmartFeaturesPageProps) {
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
              Back
            </Button>
            <div className="flex items-center gap-2">
              <Brain className="w-6 h-6 text-purple-600" />
              <h1 className="text-xl font-bold">Smart Features</h1>
              <Sparkles className="w-5 h-5 text-yellow-500" />
            </div>
            <div className="w-20" /> {/* Spacer */}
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
                AI-Powered Smart Features
              </CardTitle>
              <CardDescription className="text-white/90">
                Save time and money with our intelligent delivery optimization
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                  <Brain className="w-8 h-8 mb-2" />
                  <h3 className="font-medium mb-1">Smart Routing</h3>
                  <p className="text-sm text-white/80">
                    AI optimizes your routes considering traffic, weather, and more
                  </p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                  <TrendingDown className="w-8 h-8 mb-2" />
                  <h3 className="font-medium mb-1">Price Predictions</h3>
                  <p className="text-sm text-white/80">
                    Know when to order for the best prices with AI forecasting
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tabs */}
          <Tabs defaultValue="forecast" className="space-y-4">
            <TabsList className="grid w-full md:w-96 grid-cols-2">
              <TabsTrigger value="forecast">
                <TrendingDown className="w-4 h-4 mr-2" />
                Price Forecast
              </TabsTrigger>
              <TabsTrigger value="routing">
                <Zap className="w-4 h-4 mr-2" />
                Smart Routing
              </TabsTrigger>
            </TabsList>

            <TabsContent value="forecast">
              <DemandForecastPanel isDriver={false} />
            </TabsContent>

            <TabsContent value="routing">
              <SmartRoutingPanel />
            </TabsContent>
          </Tabs>
        </AnimatedSection>
      </div>
    </div>
  );
}