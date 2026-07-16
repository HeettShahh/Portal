import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { 
  ArrowLeft, 
  TrendingUp, 
  Award, 
  Target, 
  Clock, 
  Star, 
  Package, 
  DollarSign,
  Loader2 
} from 'lucide-react';
import { AnimatedSection, AnimatedCard } from '../../../components/common/AnimatedSection';
import { useDriverStats, TimePeriod } from '../hooks/useDriverStats';

type DriverStatsPageProps = {
  onBack: () => void;
};

export function DriverStatsPage({ onBack }: DriverStatsPageProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('month');

  // Fetch Real Stats
  const { stats: currentStats, loading } = useDriverStats(selectedPeriod);

  // Dynamic Achievements (Strictly based on real data)
  const achievements = [
    { 
      id: 1, 
      name: '100 Deliveries', 
      icon: Package, 
      unlocked: currentStats.deliveries >= 100, 
      color: 'text-blue-600' 
    },
    { 
      id: 2, 
      name: '5-Star Pro', 
      icon: Star, 
      // STRICT: Must have actual ratings to unlock
      unlocked: currentStats.rating >= 4.8 && currentStats.ratingCount >= 5, 
      color: 'text-yellow-600' 
    },
    { 
      id: 3, 
      name: 'Speed Demon', 
      icon: TrendingUp, 
      unlocked: currentStats.avgDeliveryTime > 0 && currentStats.avgDeliveryTime < 25 && currentStats.deliveries >= 5, 
      color: 'text-green-600' 
    },
    { 
      id: 4, 
      name: 'Top Earner', 
      icon: DollarSign, 
      unlocked: currentStats.earnings >= 1000, 
      color: 'text-gray-400' 
    },
    { 
      id: 5, 
      name: 'Perfect Week', 
      icon: Award, 
      unlocked: currentStats.acceptance === 100 && currentStats.completion === 100 && currentStats.deliveries > 5, 
      color: 'text-indigo-600' 
    },
    { 
      id: 6, 
      name: 'Distance King', 
      icon: Target, 
      unlocked: currentStats.totalDistance >= 500, 
      color: 'text-gray-400' 
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950">
      {/* Header */}
      <motion.div 
        className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 sticky top-0 z-40 shadow-lg"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="text-white hover:bg-white/10"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold">Performance Stats</h1>
              <p className="text-blue-100">Track your delivery performance</p>
            </div>
          </div>

          {/* Period Selector */}
          <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
            {(['day', 'week', 'month', 'year', 'all'] as const).map((period) => (
              <Button
                key={period}
                variant={selectedPeriod === period ? 'secondary' : 'ghost'}
                onClick={() => setSelectedPeriod(period)}
                className={`capitalize ${selectedPeriod === period ? 'bg-white text-blue-600' : 'text-white hover:bg-white/10'}`}
              >
                {/* ✅ FIXED: Better labels */}
                {period === 'all' ? 'All Time' : period === 'day' ? 'Today' : `This ${period}`}
              </Button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Content */}
      <AnimatedSection className="p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
            </div>
          ) : (
            <>
              {/* Overall Performance */}
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                
                {/* 1. Deliveries */}
                <AnimatedCard delay={0.1}>
                  <Card className="border-blue-200 dark:border-blue-800">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
                        <Package className="w-4 h-4 text-blue-600" />
                        Total Deliveries
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-3xl font-bold text-blue-600">{currentStats.deliveries}</p>
                      <div className="flex items-center gap-1 mt-1 text-sm text-green-600">
                        <TrendingUp className="w-3 h-3" />
                        <span>Real-time</span>
                      </div>
                    </CardContent>
                  </Card>
                </AnimatedCard>

                {/* 2. Earnings */}
                <AnimatedCard delay={0.2}>
                  <Card className="border-blue-200 dark:border-blue-800">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-green-600" />
                        Total Earnings
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-3xl font-bold text-green-600">${currentStats.earnings.toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {currentStats.deliveries > 0 
                          ? `$${(currentStats.earnings / currentStats.deliveries).toFixed(2)} / delivery` 
                          : '$0.00 / delivery'}
                      </p>
                    </CardContent>
                  </Card>
                </AnimatedCard>

                {/* 3. Ratings (Weighted Logic) */}
                <AnimatedCard delay={0.3}>
                  <Card className="border-blue-200 dark:border-blue-800">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
                        <Star className="w-4 h-4 text-yellow-600" />
                        Average Rating
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-baseline gap-2">
                        <p className="text-3xl font-bold text-yellow-600">
                          {currentStats.rating > 0 ? currentStats.rating.toFixed(1) : '0.0'}
                        </p>
                        <span className="text-xs text-muted-foreground">
                          ({currentStats.ratingCount} reviews)
                        </span>
                      </div>
                      <div className="flex items-center gap-1 mt-1">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`w-3 h-3 ${i < Math.round(currentStats.rating) ? 'fill-yellow-600 text-yellow-600' : 'text-gray-300'}`} 
                          />
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </AnimatedCard>

                {/* 4. Active Hours (From Shifts) */}
                <AnimatedCard delay={0.4}>
                  <Card className="border-blue-200 dark:border-blue-800">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm text-muted-foreground flex items-center gap-2">
                        <Clock className="w-4 h-4 text-indigo-600" />
                        Active Hours
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-3xl font-bold text-indigo-600">{currentStats.activeHours}h</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {currentStats.activeHours > 0 
                          ? `$${(currentStats.earnings / currentStats.activeHours).toFixed(2)} / hour` 
                          : 'No completed shifts'}
                      </p>
                    </CardContent>
                  </Card>
                </AnimatedCard>
              </div>

              {/* Performance Metrics */}
              <AnimatedCard delay={0.5}>
                <Card className="border-blue-200 dark:border-blue-800">
                  <CardHeader>
                    <CardTitle>Performance Metrics</CardTitle>
                    <CardDescription>Based on your completed orders</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-3">
                      
                      {/* Acceptance */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Acceptance Rate</span>
                          <span className="font-medium text-blue-600">{currentStats.acceptance}%</span>
                        </div>
                        <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-600" style={{ width: `${currentStats.acceptance}%` }} />
                        </div>
                      </div>

                      {/* Completion */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Completion Rate</span>
                          <span className="font-medium text-green-600">{currentStats.completion}%</span>
                        </div>
                        <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div className="h-full bg-green-600" style={{ width: `${currentStats.completion}%` }} />
                        </div>
                      </div>

                      {/* On-Time */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">On-Time Rate</span>
                          <span className="font-medium text-indigo-600">{currentStats.onTimeRate}%</span>
                        </div>
                        <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-600" style={{ width: `${currentStats.onTimeRate}%` }} />
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2 pt-4 border-t border-gray-100 dark:border-gray-800">
                      <div className="flex items-center justify-between p-4 bg-border rounded-lg dark:bg-blue-850/20">
                        <div className="flex items-center gap-3">
                          <Clock className="w-5 h-5 text-blue-600" />
                          <div>
                            <p className="text-sm text-muted-foreground">Avg Delivery Time</p>
                            <p className="font-medium">
                              {currentStats.avgDeliveryTime > 0 ? `${currentStats.avgDeliveryTime} mins` : '--'}
                            </p>
                          </div>
                        </div>
                        <Badge className="bg-blue-500">Fast</Badge>
                      </div>

                      <div className="flex items-center justify-between p-4 rounded-lg bg-border dark:bg-indigo-950/20">
                        <div className="flex items-center gap-3">
                          <Target className="w-5 h-5 text-indigo-600" />
                          <div>
                            <p className="text-sm text-muted-foreground">Total Distance</p>
                            <p className="font-medium">{currentStats.totalDistance} miles</p>
                          </div>
                        </div>
                        <Badge className="bg-white">Explorer</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </AnimatedCard>

              {/* Achievements */}
              <AnimatedCard delay={0.6}>
                <Card className="border-blue-200 dark:border-blue-800">
                  <CardHeader>
                    <CardTitle>Achievements</CardTitle>
                    <CardDescription>Badges earned based on live stats</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-4 md:grid-cols-3">
                      {achievements.map((achievement) => {
                        const Icon = achievement.icon;
                        return (
                          <div
                            key={achievement.id}
                            className={`p-4 rounded-lg border-2 transition-all ${
                              achievement.unlocked 
                                ? 'border-blue-600 dark:border-blue-600 dark:bg-blue-950/20 opacity-100' 
                                : 'border dark:border-gray-900 dark:bg-gray-950/20 opacity-50'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-full ${achievement.unlocked ? 'bg-white dark:bg-gray-900' : 'bg-gray-200 dark:bg-gray-800'}`}>
                                <Icon className={`w-6 h-6 ${achievement.color}`} />
                              </div>
                              <div>
                                <p className="font-medium">{achievement.name}</p>
                                {achievement.unlocked ? (
                                  <Badge className="mt-1 bg-green-500 hover:bg-green-600">Unlocked</Badge>
                                ) : (
                                  <Badge variant="secondary" className="mt-1">Locked</Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </AnimatedCard>
            </>
          )}
        </div>
      </AnimatedSection>
    </div>
  );
}