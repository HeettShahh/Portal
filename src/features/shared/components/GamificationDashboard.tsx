// Advanced Gamification System - Points, Badges, Levels, Achievements
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Star, Zap, Target, Award, TrendingUp, Gift, Crown, Flame, Medal } from 'lucide-react';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Progress } from '../../../components/ui/progress';
import { Badge } from '../../../components/ui/badge';

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: any;
  points: number;
  unlocked: boolean;
  unlockedAt?: Date;
  progress: number;
  maxProgress: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

interface Level {
  level: number;
  name: string;
  minPoints: number;
  maxPoints: number;
  perks: string[];
  color: string;
}

interface GamificationData {
  points: number;
  level: number;
  streak: number;
  achievements: Achievement[];
  totalEarnings: number;
  totalDeliveries: number;
  rating: number;
}

const LEVELS: Level[] = [
  { level: 1, name: 'Rookie', minPoints: 0, maxPoints: 500, perks: ['Basic dashboard'], color: 'gray' },
  { level: 2, name: 'Explorer', minPoints: 500, maxPoints: 1500, perks: ['Priority support', '+5% earnings'], color: 'blue' },
  { level: 3, name: 'Expert', minPoints: 1500, maxPoints: 3500, perks: ['Premium zones', '+10% earnings', 'Custom profile'], color: 'purple' },
  { level: 4, name: 'Master', minPoints: 3500, maxPoints: 7500, perks: ['VIP support', '+15% earnings', 'Beta features'], color: 'yellow' },
  { level: 5, name: 'Legend', minPoints: 7500, maxPoints: 15000, perks: ['Exclusive zones', '+20% earnings', 'Personal manager'], color: 'orange' },
  { level: 6, name: 'Elite', minPoints: 15000, maxPoints: Infinity, perks: ['All perks', '+25% earnings', 'Partner program'], color: 'red' },
];

const MOCK_ACHIEVEMENTS: Achievement[] = [
  {
    id: '1',
    name: 'First Delivery',
    description: 'Complete your first delivery',
    icon: Trophy,
    points: 50,
    unlocked: true,
    unlockedAt: new Date('2026-01-15'),
    progress: 1,
    maxProgress: 1,
    rarity: 'common',
  },
  {
    id: '2',
    name: 'Speed Demon',
    description: 'Complete 10 deliveries in under 15 minutes each',
    icon: Zap,
    points: 200,
    unlocked: true,
    unlockedAt: new Date('2026-01-20'),
    progress: 10,
    maxProgress: 10,
    rarity: 'rare',
  },
  {
    id: '3',
    name: 'Century Club',
    description: 'Complete 100 deliveries',
    icon: Target,
    points: 500,
    unlocked: false,
    progress: 67,
    maxProgress: 100,
    rarity: 'epic',
  },
  {
    id: '4',
    name: 'Perfect Week',
    description: 'Maintain 5.0 rating for 7 consecutive days',
    icon: Star,
    points: 300,
    unlocked: true,
    unlockedAt: new Date('2026-01-25'),
    progress: 7,
    maxProgress: 7,
    rarity: 'rare',
  },
  {
    id: '5',
    name: 'Night Owl',
    description: 'Complete 50 deliveries after midnight',
    icon: Award,
    points: 250,
    unlocked: false,
    progress: 23,
    maxProgress: 50,
    rarity: 'rare',
  },
  {
    id: '6',
    name: 'Millionaire',
    description: 'Earn $10,000 in total',
    icon: Crown,
    points: 1000,
    unlocked: false,
    progress: 4567,
    maxProgress: 10000,
    rarity: 'legendary',
  },
  {
    id: '7',
    name: 'Hot Streak',
    description: 'Maintain a 30-day delivery streak',
    icon: Flame,
    points: 750,
    unlocked: false,
    progress: 12,
    maxProgress: 30,
    rarity: 'epic',
  },
  {
    id: '8',
    name: 'Five Star Elite',
    description: 'Receive 500 five-star ratings',
    icon: Medal,
    points: 600,
    unlocked: false,
    progress: 234,
    maxProgress: 500,
    rarity: 'epic',
  },
];


type GamificationProps = {
  onBack: () => void;
  userType: 'driver' | 'user';
};

export function GamificationDashboard({ onBack, userType }: GamificationProps) {
  const [data, setData] = useState<GamificationData>({
    points: 2450,
    level: 3,
    streak: 12,
    achievements: MOCK_ACHIEVEMENTS,
    totalEarnings: 4567,
    totalDeliveries: 67,
    rating: 4.9,
  });

  const currentLevel = LEVELS[data.level - 1];
  const nextLevel = LEVELS[data.level] || LEVELS[LEVELS.length - 1];
  const levelProgress = ((data.points - currentLevel.minPoints) / (currentLevel.maxPoints - currentLevel.minPoints)) * 100;

  const rarityColors = {
    common: 'from-gray-400 to-gray-600',
    rare: 'from-blue-400 to-blue-600',
    epic: 'from-purple-400 to-purple-600',
    legendary: 'from-yellow-400 to-orange-600',
  };

  const unlockedCount = data.achievements.filter(a => a.unlocked).length;

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="p-4 bg-linear-to-br from-purple-500/20 to-purple-600/20 border-purple-500/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Points</p>
                <p className="text-3xl font-bold text-white">{data.points.toLocaleString()}</p>
              </div>
              <Star className="w-8 h-8 text-purple-400" />
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="p-4 bg-linear-to-br from-blue-500/20 to-blue-600/20 border-blue-500/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Current Level</p>
                <p className="text-3xl font-bold text-white">{currentLevel.name}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-400" />
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="p-4 bg-linear-to-br from-orange-500/20 to-orange-600/20 border-orange-500/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Current Streak</p>
                <p className="text-3xl font-bold text-white">{data.streak} days</p>
              </div>
              <Flame className="w-8 h-8 text-orange-400" />
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="p-4 bg-linear-to-br from-green-500/20 to-green-600/20 border-green-500/30">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Achievements</p>
                <p className="text-3xl font-bold text-white">{unlockedCount}/{data.achievements.length}</p>
              </div>
              <Trophy className="w-8 h-8 text-green-400" />
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Level Progress */}
      <Card className="p-6 bg-linear-to-br from-gray-900 via-purple-900/20 to-gray-900 border-purple-500/30">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Crown className={`w-6 h-6 text-${currentLevel.color}-400`} />
                Level {currentLevel.level}: {currentLevel.name}
              </h3>
              <p className="text-sm text-gray-400 mt-1">
                {data.points - currentLevel.minPoints} / {currentLevel.maxPoints - currentLevel.minPoints} points
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-400">Next Level</p>
              <p className="text-lg font-semibold text-white">{nextLevel.name}</p>
            </div>
          </div>
          
          <div className="relative">
            <Progress value={levelProgress} className="h-3 bg-gray-700" />
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${levelProgress}%` }}
              className={`absolute top-0 left-0 h-3 rounded-full bg-linear-to-r from-purple-500 to-blue-500`}
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {currentLevel.perks.map((perk, index) => (
              <Badge key={index} variant="outline" className="justify-center border-purple-500/30 text-purple-300">
                {perk}
              </Badge>
            ))}
          </div>
        </div>
      </Card>

      {/* Achievements */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-bold text-white">Achievements</h3>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="border-purple-500/30">
              All
            </Button>
            <Button size="sm" variant="outline" className="border-purple-500/30">
              Unlocked
            </Button>
            <Button size="sm" variant="outline" className="border-purple-500/30">
              Locked
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {data.achievements.map((achievement, index) => (
            <motion.div
              key={achievement.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className={`p-4 relative overflow-hidden ${
                achievement.unlocked 
                  ? `bg-linear-to-br ${rarityColors[achievement.rarity]} border-white/30`
                  : 'bg-gray-800/50 border-gray-700/30'
              }`}>
                {achievement.unlocked && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-2 right-2"
                  >
                    <div className="bg-green-500 rounded-full p-1">
                      <Trophy className="w-3 h-3 text-white" />
                    </div>
                  </motion.div>
                )}

                <div className={`mb-3 ${achievement.unlocked ? 'opacity-100' : 'opacity-40'}`}>
                  <achievement.icon className="w-12 h-12 text-white" />
                </div>

                <h4 className={`font-bold mb-1 ${achievement.unlocked ? 'text-white' : 'text-gray-400'}`}>
                  {achievement.name}
                </h4>
                <p className={`text-xs mb-3 ${achievement.unlocked ? 'text-white/70' : 'text-gray-500'}`}>
                  {achievement.description}
                </p>

                <div className="space-y-2">
                  {!achievement.unlocked && (
                    <>
                      <Progress 
                        value={(achievement.progress / achievement.maxProgress) * 100} 
                        className="h-2 bg-gray-700"
                      />
                      <p className="text-xs text-gray-400">
                        {achievement.progress} / {achievement.maxProgress}
                      </p>
                    </>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className={`text-xs ${
                      achievement.unlocked ? 'border-white/30' : 'border-gray-600'
                    }`}>
                      {achievement.rarity}
                    </Badge>
                    <p className={`text-sm font-semibold ${
                      achievement.unlocked ? 'text-yellow-300' : 'text-gray-500'
                    }`}>
                      +{achievement.points} pts
                    </p>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Rewards Store */}
      <Card className="p-6 bg-linear-to-br from-yellow-900/20 via-orange-900/20 to-red-900/20 border-yellow-500/30">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Gift className="w-8 h-8 text-yellow-400" />
            <div>
              <h3 className="text-xl font-bold text-white">Rewards Store</h3>
              <p className="text-sm text-gray-400">Redeem your points for rewards</p>
            </div>
          </div>
          <Button className="bg-linear-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600">
            Browse Rewards
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-black/20 rounded-lg p-4 border border-yellow-500/20">
            <h4 className="font-semibold text-white mb-2">$5 Bonus</h4>
            <p className="text-sm text-gray-400 mb-3">Instant cash bonus</p>
            <p className="text-yellow-400 font-bold">500 points</p>
          </div>
          <div className="bg-black/20 rounded-lg p-4 border border-yellow-500/20">
            <h4 className="font-semibold text-white mb-2">Premium Badge</h4>
            <p className="text-sm text-gray-400 mb-3">30-day premium status</p>
            <p className="text-yellow-400 font-bold">1,000 points</p>
          </div>
          <div className="bg-black/20 rounded-lg p-4 border border-yellow-500/20">
            <h4 className="font-semibold text-white mb-2">VIP Support</h4>
            <p className="text-sm text-gray-400 mb-3">Priority 24/7 support</p>
            <p className="text-yellow-400 font-bold">2,000 points</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
