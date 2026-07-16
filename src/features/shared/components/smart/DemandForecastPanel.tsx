/**
 * TIER 4: Demand Forecast Panel for Users
 * Best time to order, price predictions, locked pricing
 */

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../../components/ui/card';
import { Button } from '../../../../components/ui/button';
import { Badge } from '../../../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../../components/ui/tabs';
import { ScrollArea } from '../../../../components/ui/scroll-area';
import {
  TrendingDown,
  Clock,
  Lock,
  Calendar,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useDemandForecast } from '../../hooks/useDemandForecast';
import { toast } from 'sonner';
import type { DemandLevel } from '../../../../types/driver-tier4';

const demandColors: Record<DemandLevel, string> = {
  'very-low': 'bg-green-600',
  low: 'bg-lime-600',
  medium: 'bg-yellow-600',
  high: 'bg-orange-600',
  'very-high': 'bg-red-600',
};

const demandLabels: Record<DemandLevel, string> = {
  'very-low': 'Very Low',
  low: 'Low',
  medium: 'Moderate',
  high: 'High',
  'very-high': 'Very High',
};

type DemandForecastPanelProps = {
  isDriver?: boolean;
};

export function DemandForecastPanel({ isDriver = false }: DemandForecastPanelProps) {
  const {
    lockedPrices,
    getDemandPredictions,
    getBestTimeToOrder,
    getPriceCalendar,
    lockPrice,
    useLockedPrice,
  } = useDemandForecast();

  const [basePrice] = useState(25); // Example base price
  const [selectedDate] = useState(new Date());

  const predictions = getDemandPredictions(selectedDate);
  const bestTime = getBestTimeToOrder(basePrice);
  const priceCalendar = getPriceCalendar(basePrice);
  const currentHour = new Date().getHours();
  const currentPrediction = predictions[currentHour];

  const handleLockPrice = () => {
    const locked = lockPrice(
      'package',
      basePrice,
      '123 Market St',
      '456 Mission St',
      24
    );
    toast.success('Price Locked!', {
      description: `Saved $${locked.savings.toFixed(2)} - Valid for 24 hours`,
    });
  };

  const handleUsePrice = (id: string) => {
    useLockedPrice(id);
    toast.success('Locked price applied to your order!');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-linear-to-br from-purple-600 to-pink-600 text-white border-0">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">Smart Pricing Forecast</CardTitle>
              <CardDescription className="text-purple-100">
                Save money by ordering at the best times
              </CardDescription>
            </div>
            <TrendingDown className="w-12 h-12 opacity-30" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/10 rounded-lg p-3">
              <p className="text-xs opacity-90 mb-1">Current Demand</p>
              <Badge className={`${demandColors[currentPrediction.demandLevel]} text-white`}>
                {demandLabels[currentPrediction.demandLevel]}
              </Badge>
              <p className="text-sm mt-1">{currentPrediction.surgeMultiplier}x pricing</p>
            </div>
            <div className="bg-white/10 rounded-lg p-3">
              <p className="text-xs opacity-90 mb-1">Potential Savings</p>
              <p className="text-2xl font-bold">{bestTime.savingsPercent}%</p>
              <p className="text-sm">${bestTime.savingsAmount.toFixed(2)} off</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="best-time" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="best-time">
            <Clock className="w-4 h-4 mr-2" />
            Best Time
          </TabsTrigger>
          <TabsTrigger value="calendar">
            <Calendar className="w-4 h-4 mr-2" />
            Price Calendar
          </TabsTrigger>
          <TabsTrigger value="locked">
            <Lock className="w-4 h-4 mr-2" />
            Locked Prices ({lockedPrices.filter((p) => p.status === 'active').length})
          </TabsTrigger>
        </TabsList>

        {/* Best Time to Order */}
        <TabsContent value="best-time">
          <div className="space-y-4">
            <Card className="border-2 border-green-600">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-green-600">Recommended Time</CardTitle>
                    <CardDescription>{bestTime.reason}</CardDescription>
                  </div>
                  <CheckCircle2 className="w-8 h-8 text-green-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-3xl font-bold text-green-600">
                      {new Date(bestTime.recommendedTime).toLocaleTimeString('en-US', {
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Estimated price: ${bestTime.estimatedPrice.toFixed(2)}
                    </p>
                  </div>
                  <Badge className="bg-green-600 text-white text-lg">
                    Save {bestTime.savingsPercent}%
                  </Badge>
                </div>

                <Button onClick={handleLockPrice} className="w-full bg-green-600 hover:bg-green-700">
                  <Lock className="w-4 h-4 mr-2" />
                  Lock This Price Now
                </Button>
              </CardContent>
            </Card>

            {/* Alternative Times */}
            <Card>
              <CardHeader>
                <CardTitle>Alternative Times</CardTitle>
                <CardDescription>Other good times to order today</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {bestTime.alternativeTimes.map((alt, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div>
                        <p className="font-medium">
                          {/* FIX: Use alt.time instead of alt.hour */}
                          {new Date(alt.time).getHours()}:00
                        </p>
                        <Badge className={`${demandColors[alt.demandLevel]} text-white text-xs`}>
                          {demandLabels[alt.demandLevel]}
                        </Badge>
                      </div>
                      <p className="text-lg font-bold">${alt.price.toFixed(2)}</p>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Current Hour Prediction */}
            <Card>
              <CardHeader>
                <CardTitle>Current Pricing</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Base Price</p>
                    <p className="text-xl font-bold">${basePrice}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Surge</p>
                    <p className="text-xl font-bold">{currentPrediction.surgeMultiplier}x</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">You Pay</p>
                    <p className="text-xl font-bold text-orange-600">
                      ${(basePrice * currentPrediction.surgeMultiplier).toFixed(2)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Price Calendar */}
        <TabsContent value="calendar">
          <Card>
            <CardHeader>
              <CardTitle>7-Day Price Forecast</CardTitle>
              <CardDescription>Plan ahead and save on future deliveries</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-125">
                <div className="space-y-4">
                  {priceCalendar.map((day, dayIndex) => {
                    const date = new Date(day.date);
                    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
                    const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

                    return (
                      <motion.div
                        key={day.date}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: dayIndex * 0.1 }}
                      >
                        <Card>
                          <CardHeader className="pb-3">
                            <CardTitle className="text-lg">
                              {dayName}, {dateStr}
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="grid grid-cols-6 gap-2">
                              {[6, 9, 12, 15, 18, 21].map((hour) => {
                                const prediction = day.predictions[hour];
                                if (!prediction) return null;
                                return (
                                  <div key={hour} className="text-center">
                                    <p className="text-xs text-muted-foreground mb-1">
                                      {hour}:00
                                    </p>
                                    <Badge
                                      className={`${demandColors[prediction.demandLevel]} text-white w-full text-xs justify-center`}
                                    >
                                      ${prediction.price.toFixed(0)}
                                    </Badge>
                                  </div>
                                );
                              })}
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Locked Prices */}
        <TabsContent value="locked">
          <Card>
            <CardHeader>
              <CardTitle>Your Locked Prices</CardTitle>
              <CardDescription>Use these prices anytime before expiration</CardDescription>
            </CardHeader>
            <CardContent>
              {lockedPrices.length === 0 ? (
                <div className="text-center py-12">
                  <Lock className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground mb-4">No locked prices yet</p>
                  <Button onClick={handleLockPrice}>
                    <Lock className="w-4 h-4 mr-2" />
                    Lock Current Price
                  </Button>
                </div>
              ) : (
                <ScrollArea className="h-96">
                  <div className="space-y-3">
                    {lockedPrices.map((locked, index) => (
                      <motion.div
                        key={locked.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className={`p-4 border-2 rounded-lg ${
                          locked.status === 'active'
                            ? 'border-green-600 bg-green-50 dark:bg-green-950'
                            : 'border-border opacity-60'
                        }`}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <Badge
                              className={
                                locked.status === 'active'
                                  ? 'bg-green-600'
                                  : locked.status === 'used'
                                  ? 'bg-blue-600'
                                  : 'bg-gray-600'
                              }
                            >
                              {locked.status}
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-1">
                              {locked.serviceType}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-green-600">
                              ${locked.lockedPrice.toFixed(2)}
                            </p>
                            <p className="text-xs line-through text-muted-foreground">
                              ${locked.marketPrice.toFixed(2)}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-1 text-sm mb-3">
                          <p className="text-muted-foreground">
                            <strong>From:</strong> {locked.route.pickup}
                          </p>
                          <p className="text-muted-foreground">
                            <strong>To:</strong> {locked.route.dropoff}
                          </p>
                        </div>

                        <div className="flex items-center justify-between">
                          <p className="text-xs text-muted-foreground">
                            <Clock className="w-3 h-3 inline mr-1" />
                            Expires {new Date(locked.validUntil).toLocaleString()}
                          </p>
                          {locked.status === 'active' && (
                            <Button
                              size="sm"
                              onClick={() => handleUsePrice(locked.id)}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              Use Now
                            </Button>
                          )}
                        </div>

                        {locked.savings > 0 && (
                          <div className="mt-2 p-2 bg-green-100 dark:bg-green-900 rounded text-xs text-green-700 dark:text-green-300 flex items-center gap-1">
                            <TrendingDown className="w-3 h-3" />
                            Saved ${locked.savings.toFixed(2)}
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

      {/* FIX: Added closing Tabs tag */}
      </Tabs>

      {/* Info Card */}
      <Card className="bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-blue-900 dark:text-blue-100 mb-1">
                How Price Forecasting Works
              </p>
              <p className="text-blue-700 dark:text-blue-300">
                Our AI analyzes historical demand patterns, current driver availability, and real-time
                conditions to predict the best times to order. Lock in low prices during off-peak hours
                and use them whenever you need!
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}