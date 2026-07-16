import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { Progress } from '../../../components/ui/progress';
import { motion } from 'framer-motion';
import { AnimatedSection } from '../../../components/common/AnimatedSection';
import {
  ArrowLeft,
  Trophy,
  Medal,
  TrendingUp,
  Package,
  DollarSign,
  Zap,
  Crown,
  Star,
  Award,
  Target,
} from 'lucide-react';

type LeaderboardPageProps = {
  onBack: () => void;
  appMode?: 'user' | 'driver';
};

const mockUserLeaderboard = [
  { rank: 1, name: 'Sarah Johnson', deliveries: 156, spent: 2340.50, badges: 12, level: 15, avatar: 'https://i.pravatar.cc/150?img=1' },
  { rank: 2, name: 'Michael Chen', deliveries: 142, spent: 2105.25, badges: 11, level: 14, avatar: 'https://i.pravatar.cc/150?img=2' },
  { rank: 3, name: 'Emma Williams', deliveries: 128, spent: 1890.75, badges: 10, level: 13, avatar: 'https://i.pravatar.cc/150?img=3' },
  { rank: 4, name: 'James Brown', deliveries: 115, spent: 1750.00, badges: 9, level: 12, avatar: 'https://i.pravatar.cc/150?img=4' },
  { rank: 5, name: 'Olivia Davis', deliveries: 98, spent: 1520.25, badges: 8, level: 11, avatar: 'https://i.pravatar.cc/150?img=5' },
  { rank: 6, name: 'Robert Miller', deliveries: 87, spent: 1340.50, badges: 7, level: 10, avatar: 'https://i.pravatar.cc/150?img=6' },
  { rank: 7, name: 'Sophia Martinez', deliveries: 76, spent: 1180.75, badges: 7, level: 9, avatar: 'https://i.pravatar.cc/150?img=7' },
  { rank: 8, name: 'William Garcia', deliveries: 65, spent: 980.00, badges: 6, level: 8, avatar: 'https://i.pravatar.cc/150?img=8' },
  { rank: 9, name: 'Isabella Rodriguez', deliveries: 54, spent: 820.50, badges: 5, level: 7, avatar: 'https://i.pravatar.cc/150?img=9' },
  { rank: 10, name: 'David Wilson', deliveries: 43, spent: 650.25, badges: 4, level: 6, avatar: 'https://i.pravatar.cc/150?img=10' },
];

const mockDriverLeaderboard = [
  { rank: 1, name: 'Marcus Rodriguez', deliveries: 1456, earnings: 24567.50, rating: 4.98, badges: 28, level: 32, avatar: 'https://i.pravatar.cc/150?img=11' },
  { rank: 2, name: 'Jennifer Liu', deliveries: 1389, earnings: 23145.25, rating: 4.97, badges: 26, level: 31, avatar: 'https://i.pravatar.cc/150?img=12' },
  { rank: 3, name: 'Carlos Mendez', deliveries: 1305, earnings: 21890.75, rating: 4.96, badges: 25, level: 30, avatar: 'https://i.pravatar.cc/150?img=13' },
  { rank: 4, name: 'Aisha Patel', deliveries: 1256, earnings: 20750.00, rating: 4.95, badges: 24, level: 29, avatar: 'https://i.pravatar.cc/150?img=14' },
  { rank: 5, name: 'Tyler Johnson', deliveries: 1198, earnings: 19520.25, rating: 4.94, badges: 23, level: 28, avatar: 'https://i.pravatar.cc/150?img=15' },
  { rank: 6, name: 'Nina Kowalski', deliveries: 1087, earnings: 18340.50, rating: 4.93, badges: 22, level: 27, avatar: 'https://i.pravatar.cc/150?img=16' },
  { rank: 7, name: 'Hassan Ahmed', deliveries: 976, earnings: 17180.75, rating: 4.92, badges: 21, level: 26, avatar: 'https://i.pravatar.cc/150?img=17' },
  { rank: 8, name: 'Sofia Rossi', deliveries: 865, earnings: 15980.00, rating: 4.91, badges: 20, level: 25, avatar: 'https://i.pravatar.cc/150?img=18' },
  { rank: 9, name: 'Andre Williams', deliveries: 754, earnings: 14820.50, rating: 4.90, badges: 19, level: 24, avatar: 'https://i.pravatar.cc/150?img=19' },
  { rank: 10, name: 'Yuki Tanaka', deliveries: 643, earnings: 13650.25, rating: 4.89, badges: 18, level: 23, avatar: 'https://i.pravatar.cc/150?img=20' },
];

const currentUserRank = { rank: 47, name: 'You', deliveries: 18, spent: 275.50, badges: 3, level: 3, avatar: 'https://i.pravatar.cc/150?img=33' };
const currentDriverRank = { rank: 156, name: 'You', deliveries: 89, earnings: 1456.75, rating: 4.85, badges: 8, level: 12, avatar: 'https://i.pravatar.cc/150?img=33' };

export function LeaderboardPage({ onBack, appMode = 'user' }: LeaderboardPageProps) {
  const isDriverMode = appMode === 'driver';
  const leaderboard = isDriverMode ? mockDriverLeaderboard : mockUserLeaderboard;
  const currentRank = isDriverMode ? currentDriverRank : currentUserRank;

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-6 h-6 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-6 h-6 text-gray-400" />;
    if (rank === 3) return <Medal className="w-6 h-6 text-orange-600" />;
    return <span className="text-lg">#{rank}</span>;
  };

  const getRankBadgeColor = (rank: number) => {
    if (rank === 1) return 'bg-linear-to-r from-yellow-400 to-yellow-600';
    if (rank === 2) return 'bg-linear-to-r from-gray-300 to-gray-500';
    if (rank === 3) return 'bg-linear-to-r from-orange-400 to-orange-600';
    return 'bg-blue-600';
  };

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
                <Trophy className="w-6 h-6 text-yellow-500" />
                <h1 className="text-xl">Leaderboard</h1>
              </div>
            </div>
          </div>
        </div>
      </motion.nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatedSection>
          {/* Your Rank Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Card className="mb-8 bg-linear-to-r from-blue-500/10 to-purple-500/10 border-2 border-blue-500/20">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-200">
                      <img src={currentRank.avatar} alt="Your avatar" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h3 className="mb-1">Your Rank</h3>
                      <p className="text-2xl text-blue-600">#{currentRank.rank}</p>
                      <p className="text-sm text-muted-foreground">Level {currentRank.level}</p>
                    </div>
                  </div>
                  <div className="text-right space-y-2">
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">{currentRank.deliveries} deliveries</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm">{currentRank.badges} badges</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {isDriverMode ? (
                        <>
                          <Star className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">{(currentRank as any).rating} rating</span>
                        </>
                      ) : (
                        <>
                          <DollarSign className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">${(currentRank as any).spent?.toFixed(2)}</span>
                        </>
                      )}
                    </div>
                    {isDriverMode && (
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">${(currentRank as any).earnings?.toFixed(2)}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-4">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Next rank in 7 deliveries</span>
                    <span className="text-blue-600">72%</span>
                  </div>
                  <Progress value={72} className="h-2" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <Tabs defaultValue="deliveries" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="deliveries">
                <Package className="w-4 h-4 mr-2" />
                Deliveries
              </TabsTrigger>
              <TabsTrigger value="spending">
                <DollarSign className="w-4 h-4 mr-2" />
                Spending
              </TabsTrigger>
              <TabsTrigger value="badges">
                <Award className="w-4 h-4 mr-2" />
                Badges
              </TabsTrigger>
            </TabsList>

            {/* Deliveries Leaderboard */}
            <TabsContent value="deliveries">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>Top Senders</CardTitle>
                    <CardDescription>Users with the most deliveries this month</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {leaderboard.map((user, index) => (
                        <motion.div
                          key={user.rank}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="flex items-center gap-4 p-3 rounded-lg hover:bg-accent/50 transition-colors"
                        >
                          <div className="flex items-center justify-center w-12">
                            {getRankIcon(user.rank)}
                          </div>
                          <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200 shrink-0">
                            <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex-1">
                            <h4>{user.name}</h4>
                            <p className="text-sm text-muted-foreground">Level {user.level}</p>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center gap-2 mb-1">
                              <Package className="w-4 h-4 text-blue-600" />
                              <span>{user.deliveries}</span>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {user.badges} badges
                            </Badge>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>

            {/* Spending Leaderboard */}
            <TabsContent value="spending">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>Top Spenders</CardTitle>
                    <CardDescription>Users with the highest spending this month</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {leaderboard
                        // FIX: Cast to any to handle mixed types (Users vs Drivers)
                        .sort((a, b) => ((b as any).spent || 0) - ((a as any).spent || 0))
                        .map((user, index) => {
                          // FIX: Safely access spent, defaulting to 0 if undefined
                          const spentAmount = (user as any).spent || 0;

                          return (
                            <motion.div
                              key={user.rank}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.05 }}
                              className="flex items-center gap-4 p-3 rounded-lg hover:bg-accent/50 transition-colors"
                            >
                              <div className="flex items-center justify-center w-12">
                                {getRankIcon(index + 1)}
                              </div>
                              <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200 shrink-0">
                                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                              </div>
                              <div className="flex-1">
                                <h4>{user.name}</h4>
                                <p className="text-sm text-muted-foreground">Level {user.level}</p>
                              </div>
                              <div className="text-right">
                                <div className="flex items-center gap-2 mb-1">
                                  <DollarSign className="w-4 h-4 text-green-600" />
                                  {/* FIX: Use the safe variable here */}
                                  <span>${spentAmount.toFixed(2)}</span>
                                </div>
                                <Badge variant="outline" className="text-xs">
                                  {user.deliveries} deliveries
                                </Badge>
                              </div>
                            </motion.div>
                          );
                        })}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>

            {/* Badges Leaderboard */}
            <TabsContent value="badges">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>Badge Collectors</CardTitle>
                    <CardDescription>Users with the most achievements unlocked</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {leaderboard
                        .sort((a, b) => b.badges - a.badges)
                        .map((user, index) => (
                          <motion.div
                            key={user.rank}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="flex items-center gap-4 p-3 rounded-lg hover:bg-accent/50 transition-colors"
                          >
                            <div className="flex items-center justify-center w-12">
                              {getRankIcon(index + 1)}
                            </div>
                            <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200 shrink-0">
                              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                            </div>
                            <div className="flex-1">
                              <h4>{user.name}</h4>
                              <p className="text-sm text-muted-foreground">Level {user.level}</p>
                            </div>
                            <div className="text-right">
                              <div className="flex items-center gap-2 mb-1">
                                <Award className="w-4 h-4 text-purple-600" />
                                <span>{user.badges} badges</span>
                              </div>
                              <Badge variant="outline" className="text-xs">
                                {user.deliveries} deliveries
                              </Badge>
                            </div>
                          </motion.div>
                        ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>
          </Tabs>

          {/* Rewards Info */}
          <motion.div
            className="mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-linear-to-r from-purple-500/10 to-pink-500/10 border-purple-500/20">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-linear-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center shrink-0">
                    <Star className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="mb-2">Climb the Leaderboard, Earn Rewards!</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Top 10 users each month receive exclusive rewards including delivery discounts, 
                      priority support, and special badges. Keep sending to climb higher!
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Badge className="bg-yellow-500 hover:bg-yellow-600">
                        <Trophy className="w-3 h-3 mr-1" />
                        1st Place: 25% off
                      </Badge>
                      <Badge className="bg-gray-500 hover:bg-gray-600">
                        <Medal className="w-3 h-3 mr-1" />
                        2nd Place: 15% off
                      </Badge>
                      <Badge className="bg-orange-500 hover:bg-orange-600">
                        <Medal className="w-3 h-3 mr-1" />
                        3rd Place: 10% off
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </AnimatedSection>
      </div>
    </div>
  );
}