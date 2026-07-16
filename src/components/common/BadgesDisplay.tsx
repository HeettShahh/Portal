import { motion } from 'framer-motion';
import { Lock, TrendingUp, Unlock, Package, DollarSign, Award, Zap, Star, Trophy } from 'lucide-react';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { useOrderHistory } from '../../features/user/hooks/useOrderHistory';
import { auth } from '../../firebaseConfig';
import { useMemo } from 'react';

// Define Badge Structure
interface BadgeType {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlocked: boolean;
  progress: number;
  maxProgress: number;
  requirement: string;
}

export function BadgesDisplay() {
  const { orders } = useOrderHistory(auth.currentUser?.uid);

  // --- Dynamic Badge Calculation ---
  const { unlockedBadges, lockedBadges, nextBadge, stats } = useMemo(() => {
    const totalDeliveries = orders.length;
    const completedOrders = orders.filter(o => o.status === 'delivered' || o.status === 'completed');
    const totalSpent = completedOrders.reduce((sum, o) => sum + (o.price || 0), 0);
    
    // Define All Badges with Logic
    const allBadges: BadgeType[] = [
      {
        id: 'early_adopter',
        name: 'Early Adopter',
        description: 'Joined the platform early.',
        icon: <Star />,
        rarity: 'common',
        unlocked: true, // Always unlocked for this version
        progress: 1,
        maxProgress: 1,
        requirement: 'Create an account'
      },
      {
        id: 'first_delivery',
        name: 'First Steps',
        description: 'Completed your first delivery.',
        icon: <Package />,
        rarity: 'common',
        unlocked: totalDeliveries >= 1,
        progress: Math.min(totalDeliveries, 1),
        maxProgress: 1,
        requirement: '1 Delivery'
      },
      {
        id: 'regular',
        name: 'Regular',
        description: 'Completed 5 deliveries.',
        icon: <Zap />,
        rarity: 'common',
        unlocked: totalDeliveries >= 5,
        progress: Math.min(totalDeliveries, 5),
        maxProgress: 5,
        requirement: '5 Deliveries'
      },
      {
        id: 'loyal',
        name: 'Loyal Customer',
        description: 'Completed 10 deliveries.',
        icon: <Award />,
        rarity: 'rare',
        unlocked: totalDeliveries >= 10,
        progress: Math.min(totalDeliveries, 10),
        maxProgress: 10,
        requirement: '10 Deliveries'
      },
      {
        id: 'power_user',
        name: 'Power User',
        description: 'Completed 50 deliveries.',
        icon: <Trophy />,
        rarity: 'epic',
        unlocked: totalDeliveries >= 50,
        progress: Math.min(totalDeliveries, 50),
        maxProgress: 50,
        requirement: '50 Deliveries'
      },
      {
        id: 'big_spender',
        name: 'Big Spender',
        description: 'Spent over $500 on deliveries.',
        icon: <DollarSign />,
        rarity: 'rare',
        unlocked: totalSpent >= 500,
        progress: Math.min(totalSpent, 500),
        maxProgress: 500,
        requirement: '$500 Spent'
      },
      {
        id: 'high_roller',
        name: 'High Roller',
        description: 'Spent over $2000 on deliveries.',
        icon: <DollarSign />,
        rarity: 'legendary',
        unlocked: totalSpent >= 2000,
        progress: Math.min(totalSpent, 2000),
        maxProgress: 2000,
        requirement: '$2000 Spent'
      }
    ];

    const unlocked = allBadges.filter(b => b.unlocked);
    const locked = allBadges.filter(b => !b.unlocked);
    
    // Find the closest next badge
    const next = locked.sort((a, b) => (b.progress / b.maxProgress) - (a.progress / a.maxProgress))[0];

    const xp = Math.floor((totalSpent * 10) + (totalDeliveries * 50));
    const level = Math.floor(xp / 1000) + 1;

    return { 
      unlockedBadges: unlocked, 
      lockedBadges: locked, 
      nextBadge: next,
      stats: { xp, level, totalDeliveries }
    };
  }, [orders]);

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'legendary': return 'bg-gradient-to-r from-yellow-400 to-orange-500';
      case 'epic': return 'bg-gradient-to-r from-purple-500 to-pink-500';
      case 'rare': return 'bg-gradient-to-r from-blue-500 to-cyan-500';
      default: return 'bg-gradient-to-r from-gray-400 to-gray-600';
    }
  };

  const getRarityLabel = (rarity: string) => {
    return rarity.charAt(0).toUpperCase() + rarity.slice(1);
  };

  const BadgeCard = ({ badge, index }: { badge: BadgeType; index: number }) => (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className={`relative overflow-hidden ${!badge.unlocked ? 'opacity-60' : ''}`}>
        <div className={`absolute top-0 left-0 right-0 h-1 ${getRarityColor(badge.rarity)}`} />
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center text-3xl ${badge.unlocked ? 'bg-primary/10' : 'bg-muted'}`}>
              {badge.icon}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h4>{badge.name}</h4>
                <Badge variant="outline" className={`text-xs ${getRarityColor(badge.rarity)} text-white border-0`}>
                  {getRarityLabel(badge.rarity)}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-2">{badge.description}</p>
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{badge.requirement}</span>
                  <span>{Math.round(badge.progress)} / {badge.maxProgress}</span>
                </div>
                <Progress value={(badge.progress / badge.maxProgress) * 100} className="h-2" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl mb-2">🏆</div>
              <p className="text-2xl">{unlockedBadges.length}</p>
              <p className="text-xs text-muted-foreground">Badges Unlocked</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl mb-2">📊</div>
              <p className="text-2xl">Level {stats.level}</p>
              <p className="text-xs text-muted-foreground">{stats.xp} XP</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl mb-2">🔥</div>
              {/* Fallback to 0 if not calculated yet */}
              <p className="text-2xl">0</p> 
              <p className="text-xs text-muted-foreground">Day Streak</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl mb-2">📦</div>
              <p className="text-2xl">{stats.totalDeliveries}</p>
              <p className="text-xs text-muted-foreground">Total Deliveries</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Next Badge Progress */}
      {nextBadge && (
        <Card className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-blue-500/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Next Badge
            </CardTitle>
            <CardDescription>You're almost there!</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center text-3xl">
                {nextBadge.icon}
              </div>
              <div className="flex-1">
                <h4 className="mb-1">{nextBadge.name}</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  {nextBadge.description}
                </p>
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span>{nextBadge.requirement}</span>
                    <span className="text-blue-600">
                      {Math.round((nextBadge.progress / nextBadge.maxProgress) * 100)}%
                    </span>
                  </div>
                  <Progress value={(nextBadge.progress / nextBadge.maxProgress) * 100} className="h-2" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Badges Tabs */}
      <Tabs defaultValue="unlocked" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="unlocked">
            <Unlock className="w-4 h-4 mr-2" />
            Unlocked ({unlockedBadges.length})
          </TabsTrigger>
          <TabsTrigger value="locked">
            <Lock className="w-4 h-4 mr-2" />
            Locked ({lockedBadges.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="unlocked" className="space-y-4">
          {unlockedBadges.length > 0 ? (
            unlockedBadges.map((badge, index) => (
              <BadgeCard key={badge.id} badge={badge} index={index} />
            ))
          ) : (
            <Card>
              <CardContent className="pt-6 text-center py-12">
                <div className="text-5xl mb-4">🎯</div>
                <h3 className="mb-2">No Badges Yet</h3>
                <p className="text-sm text-muted-foreground">
                  Start sending packages to unlock your first badge!
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="locked" className="space-y-4">
          {lockedBadges.map((badge, index) => (
            <BadgeCard key={badge.id} badge={badge} index={index} />
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}