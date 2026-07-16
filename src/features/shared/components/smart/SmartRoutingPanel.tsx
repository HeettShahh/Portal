/**
 * TIER 4: Smart Routing Panel Component
 * AI-powered route optimization with traffic, weather, and eco options
 */

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../../components/ui/card';
import { Button } from '../../../../components/ui/button';
import { Badge } from '../../../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../../components/ui/tabs';
import { ScrollArea } from '../../../../components/ui/scroll-area';
import { Separator } from '../../../../components/ui/separator';
import {
  Navigation,
  Zap,
  Cloud,
  Leaf,
  MapPin,
  Clock,
  DollarSign,
  TrendingDown,
  AlertTriangle,
  ParkingCircle,
  TreePine,
  Gauge,
  Route,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useSmartRouting } from '../../../driver/hooks/useSmartRouting';
import type { RouteStop, RouteOptimizationType } from '../../../../types/driver-tier4';

const optimizationTypes: { type: RouteOptimizationType; label: string; icon: any; color: string }[] = [
  { type: 'fastest', label: 'Fastest', icon: Zap, color: 'text-blue-600' },
  { type: 'shortest', label: 'Shortest', icon: Route, color: 'text-purple-600' },
  { type: 'eco-friendly', label: 'Eco-Friendly', icon: Leaf, color: 'text-green-600' },
  { type: 'avoid-traffic', label: 'Avoid Traffic', icon: Navigation, color: 'text-orange-600' },
];

export function SmartRoutingPanel() {
  const {
    optimizedRoutes,
    trafficPredictions,
    weatherAlerts,
    parkingSpots,
    loading,
    optimizeRoute,
    getTrafficPredictions,
    getWeatherAlerts,
    findParkingSpots,
    getEcoRoute,
    getRouteSummary,
  } = useSmartRouting();

  const [selectedOptimization, setSelectedOptimization] = useState<RouteOptimizationType>('fastest');
  const [showDemo, setShowDemo] = useState(false);

  // Demo stops for testing
  const demoStops: RouteStop[] = [
    {
      id: 'stop-1',
      address: '123 Market St, San Francisco, CA',
      lat: 37.7749,
      lng: -122.4194,
      type: 'pickup',
      deliveryId: 'delivery-1',
      estimatedTime: 5,
      priority: 'high',
    },
    {
      id: 'stop-2',
      address: '456 Mission St, San Francisco, CA',
      lat: 37.7849,
      lng: -122.4094,
      type: 'dropoff',
      deliveryId: 'delivery-1',
      estimatedTime: 15,
      priority: 'high',
    },
    {
      id: 'stop-3',
      address: '789 Howard St, San Francisco, CA',
      lat: 37.7799,
      lng: -122.3994,
      type: 'pickup',
      deliveryId: 'delivery-2',
      estimatedTime: 20,
      priority: 'medium',
    },
    {
      id: 'stop-4',
      address: '321 Folsom St, San Francisco, CA',
      lat: 37.7899,
      lng: -122.3894,
      type: 'dropoff',
      deliveryId: 'delivery-2',
      estimatedTime: 30,
      priority: 'medium',
    },
  ];

  const handleOptimize = () => {
    setShowDemo(true);
    const optimized = optimizeRoute(demoStops, selectedOptimization);
    getTrafficPredictions(optimized);
    getWeatherAlerts();
    findParkingSpots(demoStops[0].lat, demoStops[0].lng);
  };

  const handleEcoRoute = () => {
    setShowDemo(true);
    getEcoRoute(demoStops);
  };

  const summary = getRouteSummary();
  const latestRoute = optimizedRoutes[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-linear-to-br from-blue-600 to-purple-600 text-white border-0">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">AI-Powered Smart Routing</CardTitle>
              <CardDescription className="text-blue-100">
                Optimize your routes with AI, traffic prediction, and eco-friendly options
              </CardDescription>
            </div>
            <Navigation className="w-12 h-12 opacity-30" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white/10 rounded-lg p-3">
              <p className="text-xs opacity-90 mb-1">Routes Optimized</p>
              <p className="text-2xl font-bold">{summary.totalRoutes}</p>
            </div>
            <div className="bg-white/10 rounded-lg p-3">
              <p className="text-xs opacity-90 mb-1">Miles Saved</p>
              <p className="text-2xl font-bold">{summary.totalMilesSaved}</p>
            </div>
            <div className="bg-white/10 rounded-lg p-3">
              <p className="text-xs opacity-90 mb-1">Money Saved</p>
              <p className="text-2xl font-bold">${summary.totalMoneySaved}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Optimization Type Selector */}
      <Card>
        <CardHeader>
          <CardTitle>Select Optimization Type</CardTitle>
          <CardDescription>Choose how you want to optimize your route</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            {optimizationTypes.map((opt) => {
              const Icon = opt.icon;
              return (
                <motion.button
                  key={opt.type}
                  onClick={() => setSelectedOptimization(opt.type)}
                  className={`p-4 border-2 rounded-lg transition-all ${
                    selectedOptimization === opt.type
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-950'
                      : 'border-border hover:border-blue-300'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Icon className={`w-8 h-8 ${opt.color} mx-auto mb-2`} />
                  <p className="text-sm font-medium">{opt.label}</p>
                </motion.button>
              );
            })}
          </div>
          <div className="flex gap-3">
            <Button onClick={handleOptimize} disabled={loading} className="flex-1">
              <Zap className="w-4 h-4 mr-2" />
              {loading ? 'Optimizing...' : 'Optimize Route'}
            </Button>
            <Button onClick={handleEcoRoute} variant="outline" disabled={loading}>
              <Leaf className="w-4 h-4 mr-2" />
              Eco Comparison
            </Button>
          </div>
        </CardContent>
      </Card>

      {showDemo && latestRoute && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Tabs defaultValue="route" className="space-y-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="route">
                <Route className="w-4 h-4 mr-2" />
                Route
              </TabsTrigger>
              <TabsTrigger value="traffic">
                <Gauge className="w-4 h-4 mr-2" />
                Traffic
              </TabsTrigger>
              <TabsTrigger value="weather">
                <Cloud className="w-4 h-4 mr-2" />
                Weather
              </TabsTrigger>
              <TabsTrigger value="parking">
                <ParkingCircle className="w-4 h-4 mr-2" />
                Parking
              </TabsTrigger>
            </TabsList>

            {/* Optimized Route */}
            <TabsContent value="route">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Optimized Route</CardTitle>
                      <CardDescription>
                        {latestRoute.stops.length} stops • {latestRoute.totalDistance} mi • {latestRoute.totalTime} min
                      </CardDescription>
                    </div>
                    <Badge className="bg-blue-600">{latestRoute.optimizationType}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4 mb-4">
                    {latestRoute.stops.map((stop, index) => (
                      <motion.div
                        key={stop.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-start gap-3"
                      >
                        <div className="shrink-0">
                          <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold">
                            {index + 1}
                          </div>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant={stop.type === 'pickup' ? 'default' : 'secondary'}>
                              {stop.type}
                            </Badge>
                            <Badge
                              className={
                                stop.priority === 'high'
                                  ? 'bg-red-600'
                                  : stop.priority === 'medium'
                                  ? 'bg-yellow-600'
                                  : 'bg-green-600'
                              }
                            >
                              {stop.priority}
                            </Badge>
                          </div>
                          <p className="text-sm">{stop.address}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            <Clock className="w-3 h-3 inline mr-1" />
                            {stop.estimatedTime} min
                          </p>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <Separator className="my-4" />

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Total Distance</p>
                      <p className="text-lg font-bold">{latestRoute.totalDistance} mi</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Total Time</p>
                      <p className="text-lg font-bold">{latestRoute.totalTime} min</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Fuel Cost</p>
                      <p className="text-lg font-bold">${latestRoute.totalCost.toFixed(2)}</p>
                    </div>
                    {latestRoute.co2Saved && (
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">CO₂ Saved</p>
                        <p className="text-lg font-bold text-green-600">{latestRoute.co2Saved.toFixed(1)} lbs</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Traffic Predictions */}
            <TabsContent value="traffic">
              <Card>
                <CardHeader>
                  <CardTitle>Traffic Predictions</CardTitle>
                  <CardDescription>Real-time traffic analysis for your route</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96">
                    <div className="space-y-3">
                      {trafficPredictions.map((prediction, index) => (
                        <motion.div
                          key={prediction.segmentId}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="p-3 border rounded-lg"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <p className="text-sm font-medium">{prediction.roadName}</p>
                            <Badge
                              className={
                                prediction.predictedLevel === 'severe'
                                  ? 'bg-red-600'
                                  : prediction.predictedLevel === 'heavy'
                                  ? 'bg-orange-600'
                                  : 'bg-green-600'
                              }
                            >
                              {prediction.predictedLevel}
                            </Badge>
                          </div>
                          {prediction.delayMinutes > 0 && (
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <AlertTriangle className="w-3 h-3 text-orange-600" />
                              <span>+{prediction.delayMinutes} min delay expected</span>
                            </div>
                          )}
                          {prediction.alternativeAvailable && (
                            <p className="text-xs text-blue-600 mt-1">Alternative route available</p>
                          )}
                        </motion.div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Weather Alerts */}
            <TabsContent value="weather">
              <Card>
                <CardHeader>
                  <CardTitle>Weather Alerts</CardTitle>
                  <CardDescription>Weather conditions affecting your route</CardDescription>
                </CardHeader>
                <CardContent>
                  {weatherAlerts.length === 0 ? (
                    <div className="text-center py-12">
                      <Cloud className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">No weather alerts - Clear conditions!</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {weatherAlerts.map((alert, index) => (
                        <motion.div
                          key={alert.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className={`p-4 rounded-lg border-l-4 ${
                            alert.severity === 'high'
                              ? 'bg-red-50 dark:bg-red-950 border-red-600'
                              : alert.severity === 'medium'
                              ? 'bg-yellow-50 dark:bg-yellow-950 border-yellow-600'
                              : 'bg-blue-50 dark:bg-blue-950 border-blue-600'
                          }`}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <AlertTriangle
                                className={`w-5 h-5 ${
                                  alert.severity === 'high' ? 'text-red-600' : 'text-yellow-600'
                                }`}
                              />
                              <p className="font-medium capitalize">{alert.condition}</p>
                            </div>
                            <Badge>{alert.severity} severity</Badge>
                          </div>
                          <p className="text-sm mb-2">{alert.recommendation}</p>
                          <p className="text-xs text-muted-foreground">
                            Affected: {alert.affectedAreas.join(', ')}
                          </p>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Parking Suggestions */}
            <TabsContent value="parking">
              <Card>
                <CardHeader>
                  <CardTitle>Parking Suggestions</CardTitle>
                  <CardDescription>Real-time parking availability near your stops</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96">
                    <div className="space-y-3">
                      {parkingSpots.map((spot, index) => (
                        <motion.div
                          key={spot.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="p-3 border rounded-lg"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <ParkingCircle
                                className={`w-5 h-5 ${
                                  spot.available ? 'text-green-600' : 'text-red-600'
                                }`}
                              />
                              <p className="text-sm font-medium">{spot.location}</p>
                            </div>
                            <Badge className={spot.available ? 'bg-green-600' : 'bg-red-600'}>
                              {spot.available ? 'Available' : 'Full'}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                            <div>
                              <p className="font-medium">{spot.probability}%</p>
                              <p>Probability</p>
                            </div>
                            <div>
                              <p className="font-medium">${spot.price}/hr</p>
                              <p>Price</p>
                            </div>
                            <div>
                              <p className="font-medium">{spot.walkingDistance} ft</p>
                              <p>Walk</p>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>
      )}

      {/* Eco Stats */}
      {summary.totalCO2Reduced > 0 && (
        <Card className="bg-linear-to-br from-green-600 to-emerald-600 text-white border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TreePine className="w-6 h-6" />
              Environmental Impact
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white/10 rounded-lg p-3">
                <p className="text-xs opacity-90 mb-1">CO₂ Reduced</p>
                <p className="text-xl font-bold">{summary.totalCO2Reduced} lbs</p>
              </div>
              <div className="bg-white/10 rounded-lg p-3">
                <p className="text-xs opacity-90 mb-1">Fuel Saved</p>
                <p className="text-xl font-bold">{summary.totalFuelSaved} gal</p>
              </div>
              <div className="bg-white/10 rounded-lg p-3">
                <p className="text-xs opacity-90 mb-1">Time Saved</p>
                <p className="text-xl font-bold">{Math.floor(summary.totalTimeSaved / 60)}h {summary.totalTimeSaved % 60}m</p>
              </div>
              <div className="bg-white/10 rounded-lg p-3">
                <p className="text-xs opacity-90 mb-1">Trees Equivalent</p>
                <p className="text-xl font-bold">{(summary.totalCO2Reduced / 48).toFixed(1)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
