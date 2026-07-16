import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button'
import { Progress } from '../../../components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { Separator } from '../../../components/ui/separator';
import { useDriverQuests } from '../hooks/useDriverQuests';
import {
  Trophy,
  Target,
  Zap,
  Clock,
  Calendar,
  Star,
  Package,
  Car,
  CheckCircle,
  Gift,
  TrendingUp,
  Award,
  Shield,
  Flame,
  DollarSign,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import type { Quest, Challenge, Milestone } from '../../../types/driver-tier3';

export function QuestsDashboard() {
  const {
    quests,
    claimQuestReward,
    getActiveQuests,
    getCompletedQuests,
    getTotalPendingRewards,
    getDifficultyColor,
  } = useDriverQuests();

  const [activeTab, setActiveTab] = useState('daily');

  const handleClaimReward = (questId: string, questTitle: string, reward: number) => {
    claimQuestReward(questId);
    toast.success(`Claimed $${reward} from "${questTitle}"! 🎉`);
  };

  const questIcons: Record<string, any> = {
    package: Package,
    star: Star,
    clock: Clock,
    car: Car,
    'check-circle': CheckCircle,
    zap: Zap,
    trophy: Trophy,
    'trending-up': TrendingUp,
    shield: Shield,
  };

  const getQuestIcon = (iconName: string) => {
    const Icon = questIcons[iconName] || Target;
    return Icon;
  };

  const totalPendingRewards = getTotalPendingRewards();

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-linear-to-br from-orange-600 to-red-600 text-white border-0">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100 text-sm mb-1">Pending Rewards</p>
                  <p className="text-3xl font-bold">${totalPendingRewards.toFixed(2)}</p>
                </div>
                <Gift className="w-12 h-12 opacity-50" />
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
                  <p className="text-sm text-muted-foreground mb-1">Today</p>
                  <p className="text-2xl font-bold">{quests.completedToday}</p>
                  <p className="text-xs text-muted-foreground">quests completed</p>
                </div>
                <Clock className="w-8 h-8 text-blue-600" />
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
                  <p className="text-sm text-muted-foreground mb-1">This Week</p>
                  <p className="text-2xl font-bold">{quests.completedThisWeek}</p>
                  <p className="text-xs text-muted-foreground">quests completed</p>
                </div>
                <Calendar className="w-8 h-8 text-purple-600" />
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
                  <p className="text-sm text-muted-foreground mb-1">Total Earned</p>
                  <p className="text-2xl font-bold">${quests.totalRewardsEarned.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">from quests</p>
                </div>
                <Trophy className="w-8 h-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Quests Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full md:w-full grid-cols-3">
          <TabsTrigger value="daily" className="gap-2">
            <Clock className="w-4 h-4" />
            Daily
          </TabsTrigger>
          <TabsTrigger value="weekly" className="gap-2">
            <Calendar className="w-4 h-4" />
            Weekly
          </TabsTrigger>
          <TabsTrigger value="monthly" className="gap-2">
            <Trophy className="w-4 h-4" />
            Monthly
          </TabsTrigger>
        </TabsList>

        {/* Daily Quests */}
        <TabsContent value="daily" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-600" />
                Daily Quests
              </CardTitle>
              <CardDescription>
                Complete these quests before midnight to earn bonuses
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {quests.dailyQuests.map((quest, index) => (
                  <QuestCard
                    key={quest.id}
                    quest={quest}
                    index={index}
                    onClaim={handleClaimReward}
                    getIcon={getQuestIcon}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Weekly Quests */}
        <TabsContent value="weekly" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-purple-600" />
                Weekly Challenges
              </CardTitle>
              <CardDescription>
                Complete these challenges by the end of the week
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {quests.weeklyQuests.map((quest, index) => (
                  <QuestCard
                    key={quest.id}
                    quest={quest}
                    index={index}
                    onClaim={handleClaimReward}
                    getIcon={getQuestIcon}
                  />
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Active Challenges */}
          {quests.activeChallenges.length > 0 && (
            <Card className="border-orange-200 dark:border-orange-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-orange-600" />
                  Special Challenges
                </CardTitle>
                <CardDescription>
                  Limited-time challenges with bigger rewards
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {quests.activeChallenges.map((challenge, index) => (
                    <ChallengeCard
                      key={challenge.id}
                      challenge={challenge}
                      index={index}
                      onClaim={handleClaimReward}
                      getIcon={getQuestIcon}
                      getDifficultyColor={getDifficultyColor}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Monthly Milestones */}
        <TabsContent value="monthly" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-600" />
                Monthly Milestones
              </CardTitle>
              <CardDescription>
                Prestigious achievements with exclusive rewards
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {quests.monthlyMilestones.map((milestone, index) => (
                  <MilestoneCard
                    key={milestone.id}
                    milestone={milestone}
                    index={index}
                    getIcon={getQuestIcon}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Quest Tips */}
      <Card className="bg-linear-to-br from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 border-blue-200 dark:border-blue-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5 text-blue-600" />
            Quest Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="text-sm space-y-2">
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-bold">•</span>
              <span>
                <strong>Stack quests:</strong> Work on multiple quests simultaneously to maximize earnings
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-bold">•</span>
              <span>
                <strong>Peak hours:</strong> Complete deliveries during 6-9 PM for bonus multipliers
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-bold">•</span>
              <span>
                <strong>Claim rewards:</strong> Don't forget to claim completed quest rewards
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-bold">•</span>
              <span>
                <strong>Track progress:</strong> Check your quest dashboard regularly to stay on track
              </span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

// Quest Card Component
type QuestCardProps = {
  quest: Quest;
  index: number;
  onClaim: (id: string, title: string, reward: number) => void;
  getIcon: (icon: string) => any;
};

function QuestCard({ quest, index, onClaim, getIcon }: QuestCardProps) {
  const Icon = getIcon(quest.icon);
  const progress = (quest.current / quest.target) * 100;
  const isCompleted = quest.status === 'completed';
  const isClaimed = quest.status === 'claimed';

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className={isCompleted && !isClaimed ? 'border-2 border-green-500' : ''}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                isCompleted
                  ? 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400'
                  : 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400'
              }`}
            >
              {isCompleted ? <CheckCircle className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h4 className="font-semibold mb-1">{quest.title}</h4>
                  <p className="text-sm text-muted-foreground">{quest.description}</p>
                </div>
                <div className="ml-4 text-right shrink-0">
                  {quest.rewardType === 'cash' && (
                    <div className="flex items-center gap-1 text-green-600 font-semibold">
                      <DollarSign className="w-4 h-4" />
                      {quest.reward}
                    </div>
                  )}
                  {quest.rewardType === 'points' && (
                    <Badge variant="secondary">{quest.reward} pts</Badge>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    Progress: {quest.current}/{quest.target}
                  </span>
                  <span className="font-medium">{progress.toFixed(0)}%</span>
                </div>
                <Progress value={progress} className="h-2" />

                {isCompleted && !isClaimed && (
                  <Button
                    onClick={() => onClaim(quest.id, quest.title, quest.reward)}
                    className="w-full mt-2 bg-green-600 hover:bg-green-700"
                    size="sm"
                  >
                    <Gift className="w-4 h-4 mr-2" />
                    Claim ${quest.reward}
                  </Button>
                )}

                {isClaimed && (
                  <Badge variant="secondary" className="w-full justify-center">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Claimed
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// Challenge Card Component
type ChallengeCardProps = {
  challenge: Challenge;
  index: number;
  onClaim: (id: string, title: string, reward: number) => void;
  getIcon: (icon: string) => any;
  getDifficultyColor: (difficulty: 'easy' | 'medium' | 'hard') => string;
};

function ChallengeCard({ challenge, index, onClaim, getIcon, getDifficultyColor }: ChallengeCardProps) {
  const Icon = getIcon(challenge.icon);
  const progress = (challenge.current / challenge.target) * 100;
  const isCompleted = challenge.status === 'completed';
  const isClaimed = challenge.status === 'claimed';

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className={`border-orange-200 dark:border-orange-800 ${isCompleted && !isClaimed ? 'border-2 border-green-500' : ''}`}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-linear-to-br from-orange-500 to-red-500 flex items-center justify-center shrink-0 text-white">
              {isCompleted ? <CheckCircle className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-semibold">{challenge.title}</h4>
                    <Badge className={getDifficultyColor(challenge.difficulty)}>
                      {challenge.difficulty}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{challenge.description}</p>
                </div>
                <div className="ml-4 text-right shrink-0">
                  <div className="flex items-center gap-1 text-green-600 font-semibold text-lg">
                    <DollarSign className="w-5 h-5" />
                    {challenge.reward}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    Progress: {challenge.current}/{challenge.target}
                  </span>
                  <span className="font-medium">{progress.toFixed(0)}%</span>
                </div>
                <Progress value={progress} className="h-2" />

                {isCompleted && !isClaimed && (
                  <Button
                    onClick={() => onClaim(challenge.id, challenge.title, challenge.reward)}
                    className="w-full mt-2 bg-linear-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700"
                    size="sm"
                  >
                    <Gift className="w-4 h-4 mr-2" />
                    Claim ${challenge.reward}
                  </Button>
                )}

                {isClaimed && (
                  <Badge variant="secondary" className="w-full justify-center">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Claimed
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// Milestone Card Component
type MilestoneCardProps = {
  milestone: Milestone;
  index: number;
  getIcon: (icon: string) => any;
};

function MilestoneCard({ milestone, index, getIcon }: MilestoneCardProps) {
  const Icon = getIcon(milestone.icon);
  const isAchieved = milestone.achieved;

  const categoryColors = {
    performance: 'from-yellow-500 to-orange-500',
    improvement: 'from-blue-500 to-purple-500',
    safety: 'from-green-500 to-emerald-500',
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <Card className={isAchieved ? 'border-2 border-yellow-500 bg-yellow-50/50 dark:bg-yellow-950/20' : 'opacity-60'}>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div
              className={`w-12 h-12 rounded-lg bg-linear-to-br ${categoryColors[milestone.category]} flex items-center justify-center shrink-0 text-white`}
            >
              {isAchieved ? <Trophy className="w-6 h-6" /> : <Icon className="w-6 h-6 opacity-50" />}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <h4 className="font-semibold mb-1">{milestone.title}</h4>
                  <p className="text-sm text-muted-foreground">{milestone.description}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    <strong>Requirement:</strong> {milestone.requirement}
                  </p>
                </div>
                <div className="ml-4 shrink-0">
                  {isAchieved ? (
                    <Badge className="bg-yellow-500 text-yellow-900">
                      <Trophy className="w-3 h-3 mr-1" />
                      Achieved
                    </Badge>
                  ) : (
                    <Badge variant="outline">Locked</Badge>
                  )}
                </div>
              </div>

              {milestone.rewardType === 'cash' && (
                <div className="flex items-center gap-1 text-green-600 font-semibold mt-2">
                  <DollarSign className="w-4 h-4" />
                  {milestone.reward} Bonus
                </div>
              )}

              {milestone.rewardType === 'recognition' && (
                <Badge variant="secondary" className="mt-2">
                  <Award className="w-3 h-3 mr-1" />
                  Recognition Badge
                </Badge>
              )}

              {isAchieved && milestone.achievedDate && (
                <p className="text-xs text-muted-foreground mt-2">
                  Achieved on {new Date(milestone.achievedDate).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
