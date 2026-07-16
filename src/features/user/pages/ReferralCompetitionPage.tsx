import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Progress } from '../../../components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '../../../components/ui/avatar';
import { motion } from 'framer-motion';
import { AnimatedSection } from '../../../components/common/AnimatedSection';
import {
  ArrowLeft,
  Trophy,
  Medal,
  Gift,
  Users,
  TrendingUp,
  Share2,
  Crown,
  Star,
  Calendar,
  Target,
} from 'lucide-react';

type ReferralCompetitionPageProps = {
  onBack: () => void;
  onNavigate: (page: any) => void;
};

const mockCompetition = {
  id: 'comp1',
  name: 'February Referral Challenge',
  description: 'Invite the most friends this month and win exclusive prizes!',
  startDate: 'Feb 1, 2025',
  endDate: 'Feb 28, 2025',
  daysRemaining: 12,
  prizes: [
    { rank: 1, prize: '$500 Portal Credit + Lifetime Premium', icon: '🏆' },
    { rank: 2, prize: '$300 Portal Credit + 6 Months Premium', icon: '🥈' },
    { rank: 3, prize: '$150 Portal Credit + 3 Months Premium', icon: '🥉' },
    { rank: '4-10', prize: '$50 Portal Credit + 1 Month Premium', icon: '🎁' },
  ],
  participants: [
    {
      id: 'p1',
      name: 'Sarah Johnson',
      avatar: 'https://i.pravatar.cc/150?img=1',
      referralCount: 47,
      rank: 1,
      trend: 'up',
    },
    {
      id: 'p2',
      name: 'Michael Chen',
      avatar: 'https://i.pravatar.cc/150?img=2',
      referralCount: 42,
      rank: 2,
      trend: 'up',
    },
    {
      id: 'p3',
      name: 'Emma Williams',
      avatar: 'https://i.pravatar.cc/150?img=3',
      referralCount: 38,
      rank: 3,
      trend: 'down',
    },
    {
      id: 'p4',
      name: 'James Brown',
      avatar: 'https://i.pravatar.cc/150?img=4',
      referralCount: 35,
      rank: 4,
      trend: 'same',
    },
    {
      id: 'p5',
      name: 'Olivia Davis',
      avatar: 'https://i.pravatar.cc/150?img=5',
      referralCount: 32,
      rank: 5,
      trend: 'up',
    },
    {
      id: 'p6',
      name: 'Robert Miller',
      avatar: 'https://i.pravatar.cc/150?img=6',
      referralCount: 28,
      rank: 6,
      trend: 'down',
    },
    {
      id: 'p7',
      name: 'Sophia Martinez',
      avatar: 'https://i.pravatar.cc/150?img=7',
      referralCount: 25,
      rank: 7,
      trend: 'up',
    },
    {
      id: 'p8',
      name: 'William Garcia',
      avatar: 'https://i.pravatar.cc/150?img=8',
      referralCount: 22,
      rank: 8,
      trend: 'same',
    },
    {
      id: 'p9',
      name: 'Isabella Rodriguez',
      avatar: 'https://i.pravatar.cc/150?img=9',
      referralCount: 19,
      rank: 9,
      trend: 'up',
    },
    {
      id: 'p10',
      name: 'David Wilson',
      avatar: 'https://i.pravatar.cc/150?img=10',
      referralCount: 16,
      rank: 10,
      trend: 'down',
    },
  ],
  yourRank: 24,
  yourReferrals: 8,
};

const getRankIcon = (rank: number) => {
  if (rank === 1) return <Crown className="w-6 h-6 text-yellow-500" />;
  if (rank === 2) return <Medal className="w-6 h-6 text-gray-400" />;
  if (rank === 3) return <Medal className="w-6 h-6 text-orange-600" />;
  return <span className="text-lg font-bold">#{rank}</span>;
};

const getRankBadgeColor = (rank: number) => {
  if (rank === 1) return 'bg-linear-to-r from-yellow-400 to-yellow-600';
  if (rank === 2) return 'bg-linear-to-r from-gray-300 to-gray-500';
  if (rank === 3) return 'bg-linear-to-r from-orange-400 to-orange-600';
  return 'bg-blue-600';
};

export function ReferralCompetitionPage({ onBack, onNavigate }: ReferralCompetitionPageProps) {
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
                <h1 className="text-xl">Referral Competition</h1>
              </div>
            </div>
          </div>
        </div>
      </motion.nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <AnimatedSection className="text-center mb-8">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Trophy className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
            <h2 className="text-3xl mb-3">{mockCompetition.name}</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {mockCompetition.description}
            </p>
          </motion.div>
        </AnimatedSection>

        {/* Competition Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <AnimatedSection delay={0.1}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Days Remaining</p>
                    <p className="text-3xl font-bold text-orange-500">
                      {mockCompetition.daysRemaining}
                    </p>
                  </div>
                  <Calendar className="w-8 h-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>

          <AnimatedSection delay={0.2}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Your Referrals</p>
                    <p className="text-3xl font-bold text-blue-500">
                      {mockCompetition.yourReferrals}
                    </p>
                  </div>
                  <Users className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>

          <AnimatedSection delay={0.3}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Your Rank</p>
                    <p className="text-3xl font-bold text-purple-500">
                      #{mockCompetition.yourRank}
                    </p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>
        </div>

        {/* Prizes */}
        <AnimatedSection className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gift className="w-5 h-5 text-purple-500" />
                Prizes & Rewards
              </CardTitle>
              <CardDescription>What you can win this month</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {mockCompetition.prizes.map((prize, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="hover:shadow-lg transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-center gap-4">
                          <div className="text-4xl">{prize.icon}</div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="outline">
                                {typeof prize.rank === 'number'
                                  ? `${prize.rank}st Place`
                                  : `Rank ${prize.rank}`}
                              </Badge>
                            </div>
                            <p className="font-semibold">{prize.prize}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </AnimatedSection>

        {/* Your Progress */}
        <AnimatedSection className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-500" />
                Your Progress
              </CardTitle>
              <CardDescription>
                You need {10 - mockCompetition.yourReferrals} more referrals to reach top 10
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Progress to Top 10</span>
                    <span className="text-sm text-muted-foreground">
                      {mockCompetition.yourReferrals} / 16 referrals
                    </span>
                  </div>
                  <Progress
                    value={(mockCompetition.yourReferrals / 16) * 100}
                    className="h-3"
                  />
                </div>

                <div className="pt-4 border-t">
                  <Button className="w-full gap-2" size="lg">
                    <Share2 className="w-4 h-4" />
                    Share Your Referral Link
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </AnimatedSection>

        {/* Leaderboard */}
        <AnimatedSection>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-500" />
                Leaderboard
              </CardTitle>
              <CardDescription>
                Top {mockCompetition.participants.length} participants this month
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {mockCompetition.participants.map((participant, index) => (
                  <motion.div
                    key={participant.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="p-4 hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      {/* Rank */}
                      <div className="w-12 flex justify-center">
                        {getRankIcon(participant.rank)}
                      </div>

                      {/* Avatar & Name */}
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={participant.avatar} />
                        <AvatarFallback>
                          {participant.name.substring(0, 2)}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1">
                        <p className="font-semibold">{participant.name}</p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Users className="w-3 h-3" />
                          <span>{participant.referralCount} referrals</span>
                          {participant.trend === 'up' && (
                            <Badge variant="outline" className="bg-green-500/10 text-green-500">
                              ↑ Rising
                            </Badge>
                          )}
                          {participant.trend === 'down' && (
                            <Badge variant="outline" className="bg-red-500/10 text-red-500">
                              ↓ Falling
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Referral Count */}
                      <div className="text-right">
                        <div
                          className={`w-16 h-16 ${getRankBadgeColor(
                            participant.rank
                          )} rounded-full flex items-center justify-center text-white`}
                        >
                          <span className="text-2xl font-bold">
                            {participant.referralCount}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </AnimatedSection>

        {/* CTA */}
        <AnimatedSection className="mt-8">
          <Card className="bg-linear-to-r from-yellow-500/10 to-orange-500/10 border-yellow-500/20">
            <CardContent className="p-8 text-center">
              <Trophy className="w-12 h-12 mx-auto mb-4 text-yellow-500" />
              <h3 className="text-2xl font-semibold mb-2">
                Climb the Leaderboard & Win Big!
              </h3>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                Share your referral link with friends and family. Every successful referral gets
                you closer to winning amazing prizes!
              </p>
              <div className="flex gap-4 justify-center">
                <Button size="lg" className="gap-2">
                  <Share2 className="w-4 h-4" />
                  Invite Friends Now
                </Button>
                <Button size="lg" variant="outline">
                  View Rules & Terms
                </Button>
              </div>
            </CardContent>
          </Card>
        </AnimatedSection>
      </div>
    </div>
  );
}