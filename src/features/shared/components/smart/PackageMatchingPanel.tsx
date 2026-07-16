/**
 * TIER 4: Package Matching Panel Component
 * Shows auto-match packages, batching, and add-stop opportunities
 */

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../../components/ui/card';
import { Button } from '../../../../components/ui/button';
import { Badge } from '../../../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../../components/ui/tabs';
import {
  Package,
  CheckCircle,
  XCircle,
  Zap,
  TrendingUp,
  MapPin,
  DollarSign,
  Clock,
  Navigation,
  Sparkles,
  Plus,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePackageMatching } from '../../../driver/hooks/usePackageMatching';
import { toast } from 'sonner';

// Mock delivery data for demo
const mockDeliveries = [
  {
    id: 'del-1',
    pickup: { address: '123 Main St, SF', lat: 37.7749, lng: -122.4194 },
    dropoff: { address: '456 Market St, SF', lat: 37.7899, lng: -122.3999 },
    payment: 18.5,
    priority: 'medium' as const,
  },
  {
    id: 'del-2',
    pickup: { address: '789 Pine St, SF', lat: 37.7769, lng: -122.4174 },
    dropoff: { address: '321 Oak St, SF', lat: 37.7919, lng: -122.3979 },
    payment: 22.0,
    priority: 'high' as const,
  },
  {
    id: 'del-3',
    pickup: { address: '555 Bush St, SF', lat: 37.7909, lng: -122.4059 },
    dropoff: { address: '888 Post St, SF', lat: 37.7879, lng: -122.4109 },
    payment: 16.0,
    priority: 'low' as const,
  },
  {
    id: 'del-4',
    pickup: { address: '999 Valencia St, SF', lat: 37.7599, lng: -122.4214 },
    dropoff: { address: '111 Mission St, SF', lat: 37.7929, lng: -122.3979 },
    payment: 25.0,
    priority: 'high' as const,
  },
];

export function PackageMatchingPanel() {
  const {
    matches,
    batches,
    addStops,
    runMatchingAlgorithm,
    acceptMatch,
    acceptBatch,
    acceptAddStop,
    getMatchingStats,
  } = usePackageMatching();

  const [loading, setLoading] = useState(false);

  const handleRunMatching = () => {
    setLoading(true);
    setTimeout(() => {
      runMatchingAlgorithm('driver-1', mockDeliveries, undefined, {
        lat: 37.7749,
        lng: -122.4194,
      });
      setLoading(false);
      toast.success('Matching algorithm complete!', {
        description: 'Found several optimization opportunities',
      });
    }, 1500);
  };

  const handleAcceptMatch = (matchId: string) => {
    acceptMatch(matchId);
    toast.success('Match accepted!', {
      description: 'Deliveries have been paired together',
    });
  };

  const handleAcceptBatch = (batchId: string) => {
    acceptBatch(batchId);
    toast.success('Batch accepted!', {
      description: 'Optimized route created for all packages',
    });
  };

  const handleAcceptAddStop = (stopId: string) => {
    acceptAddStop(stopId);
    toast.success('Add-stop accepted!', {
      description: 'Additional delivery added to your route',
    });
  };

  const stats = getMatchingStats();

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case 'perfect':
        return 'bg-green-600';
      case 'good':
        return 'bg-blue-600';
      default:
        return 'bg-yellow-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Matches Accepted</p>
                  <p className="text-2xl">{stats.matchesAccepted}</p>
                </div>
                <Zap className="w-8 h-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Batches Completed</p>
                  <p className="text-2xl">{stats.batchesCompleted}</p>
                </div>
                <Package className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Bonus Earnings</p>
                  <p className="text-2xl text-green-600">${stats.bonusEarnings.toFixed(2)}</p>
                </div>
                <DollarSign className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Miles Saved</p>
                  <p className="text-2xl">{stats.efficiencyGain}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Run Matching Button */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-600" />
            Smart Package Matching
          </CardTitle>
          <CardDescription>
            AI-powered algorithm to match packages, create batches, and find add-stop opportunities
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleRunMatching} disabled={loading} className="w-full" size="lg">
            {loading ? 'Analyzing deliveries...' : 'Run Matching Algorithm'}
            <Zap className="w-4 h-4 ml-2" />
          </Button>
        </CardContent>
      </Card>

      {/* Results Tabs */}
      <Tabs defaultValue="matches" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="matches">
            Matches ({matches.filter((m) => !m.accepted).length})
          </TabsTrigger>
          <TabsTrigger value="batches">
            Batches ({batches.filter((b) => b.status === 'pending').length})
          </TabsTrigger>
          <TabsTrigger value="addstops">
            Add-Stops ({addStops.filter((a) => !a.accepted).length})
          </TabsTrigger>
        </TabsList>

        {/* Package Matches */}
        <TabsContent value="matches">
          <Card>
            <CardHeader>
              <CardTitle>Package Matches</CardTitle>
              <CardDescription>
                Deliveries that can be efficiently combined together
              </CardDescription>
            </CardHeader>
            <CardContent>
              {matches.filter((m) => !m.accepted).length === 0 ? (
                <div className="text-center py-12">
                  <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No matches found</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Run the matching algorithm to find opportunities
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <AnimatePresence>
                    {matches
                      .filter((m) => !m.accepted)
                      .map((match, index) => (
                        <motion.div
                          key={match.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          transition={{ delay: index * 0.1 }}
                        >
                          <Card className="border-l-4 border-l-blue-600">
                            <CardContent className="pt-6">
                              <div className="flex items-start justify-between mb-4">
                                <div>
                                  <Badge className={getQualityColor(match.matchQuality)}>
                                    {match.matchQuality.toUpperCase()} MATCH
                                  </Badge>
                                  <p className="text-sm mt-2">{match.reason}</p>
                                </div>
                                <div className="text-right">
                                  <p className="text-2xl text-green-600">
                                    +${match.bonusEarnings.toFixed(2)}
                                  </p>
                                  <p className="text-xs text-muted-foreground">bonus earnings</p>
                                </div>
                              </div>

                              <div className="grid gap-2 mb-4 text-sm">
                                <div className="flex items-center gap-2">
                                  <Navigation className="w-4 h-4 text-muted-foreground" />
                                  <span>{match.savings.distance} mi saved</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Clock className="w-4 h-4 text-muted-foreground" />
                                  <span>{match.savings.time} min saved</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <DollarSign className="w-4 h-4 text-muted-foreground" />
                                  <span>${match.savings.money.toFixed(2)} fuel savings</span>
                                </div>
                              </div>

                              <div className="flex gap-2">
                                <Button
                                  onClick={() => handleAcceptMatch(match.id)}
                                  className="flex-1 bg-green-600 hover:bg-green-700"
                                >
                                  <CheckCircle className="w-4 h-4 mr-2" />
                                  Accept Match
                                </Button>
                                <Button variant="outline">
                                  <XCircle className="w-4 h-4" />
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      ))}
                  </AnimatePresence>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Batch Deliveries */}
        <TabsContent value="batches">
          <Card>
            <CardHeader>
              <CardTitle>Batch Deliveries</CardTitle>
              <CardDescription>
                Multiple packages optimized into efficient routes
              </CardDescription>
            </CardHeader>
            <CardContent>
              {batches.filter((b) => b.status === 'pending').length === 0 ? (
                <div className="text-center py-12">
                  <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No batches available</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Run the matching algorithm to create batches
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {batches
                    .filter((b) => b.status === 'pending')
                    .map((batch) => (
                      <Card key={batch.id} className="border-l-4 border-l-purple-600">
                        <CardContent className="pt-6">
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <h4 className="font-medium mb-1">
                                {batch.packages.length} Packages Batched
                              </h4>
                              <Badge className="bg-purple-600">
                                {batch.efficiency}% Efficiency
                              </Badge>
                            </div>
                            <div className="text-right">
                              <p className="text-2xl">${batch.totalPayment.toFixed(2)}</p>
                              <p className="text-sm text-green-600">
                                +${batch.batchBonus} bonus
                              </p>
                            </div>
                          </div>

                          <div className="space-y-2 mb-4">
                            {batch.packages.map((pkg, index) => (
                              <div
                                key={pkg.deliveryId}
                                className="text-sm bg-muted/50 p-2 rounded"
                              >
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-medium">#{index + 1}</span>
                                  <MapPin className="w-3 h-3" />
                                  <span className="flex-1 truncate">{pkg.pickup.address}</span>
                                </div>
                                <div className="flex items-center gap-2 ml-7">
                                  <Navigation className="w-3 h-3" />
                                  <span className="flex-1 truncate">{pkg.dropoff.address}</span>
                                  <span className="text-green-600">${pkg.payment}</span>
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="flex gap-2">
                            <Button
                              onClick={() => handleAcceptBatch(batch.id)}
                              className="flex-1 bg-purple-600 hover:bg-purple-700"
                            >
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Accept Batch
                            </Button>
                            <Button variant="outline">View Route</Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Add-a-Stop */}
        <TabsContent value="addstops">
          <Card>
            <CardHeader>
              <CardTitle>Add-a-Stop Opportunities</CardTitle>
              <CardDescription>
                Additional deliveries you can add to your current route for bonus pay
              </CardDescription>
            </CardHeader>
            <CardContent>
              {addStops.filter((a) => !a.accepted).length === 0 ? (
                <div className="text-center py-12">
                  <Plus className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-muted-foreground">No add-stop opportunities</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Accept a delivery first to see add-stop suggestions
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {addStops
                    .filter((a) => !a.accepted)
                    .map((stop) => (
                      <Card key={stop.id} className="border-l-4 border-l-orange-600">
                        <CardContent className="pt-6">
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <Badge className="bg-orange-600">
                                {stop.onRouteDeviation}% detour
                              </Badge>
                              <p className="text-xs text-muted-foreground mt-1">
                                Only {stop.extraTime} min extra
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-2xl text-green-600">
                                +${stop.bonusAmount.toFixed(2)}
                              </p>
                              <p className="text-xs text-muted-foreground">bonus</p>
                            </div>
                          </div>

                          <div className="space-y-2 mb-4 text-sm">
                            <div className="flex items-start gap-2">
                              <MapPin className="w-4 h-4 text-blue-600 mt-0.5" />
                              <div>
                                <p className="text-xs text-muted-foreground">Pickup</p>
                                <p>{stop.additionalPickup}</p>
                              </div>
                            </div>
                            <div className="flex items-start gap-2">
                              <Navigation className="w-4 h-4 text-green-600 mt-0.5" />
                              <div>
                                <p className="text-xs text-muted-foreground">Dropoff</p>
                                <p>{stop.additionalDropoff}</p>
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <Button
                              onClick={() => handleAcceptAddStop(stop.id)}
                              className="flex-1 bg-orange-600 hover:bg-orange-700"
                            >
                              <Plus className="w-4 h-4 mr-2" />
                              Add to Route
                            </Button>
                            <Button variant="outline">
                              <XCircle className="w-4 h-4" />
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
