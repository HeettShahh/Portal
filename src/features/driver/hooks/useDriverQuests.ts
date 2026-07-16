import { useState, useEffect } from 'react';
import type { Quest, Challenge, Milestone, QuestProgress, QuestStatus } from '../../../types/driver-tier3';

const STORAGE_KEY = 'portal_driver_quests';

// Mock initial quests data
const getInitialQuests = (): QuestProgress => {
  const now = new Date();
  const endOfDay = new Date(now);
  endOfDay.setHours(23, 59, 59, 999);
  
  const endOfWeek = new Date(now);
  endOfWeek.setDate(now.getDate() + (7 - now.getDay()));
  endOfWeek.setHours(23, 59, 59, 999);
  
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

  return {
    dailyQuests: [
      {
        id: 'daily-1',
        type: 'daily',
        title: 'Complete 5 Deliveries',
        description: 'Complete 5 deliveries today to earn a $10 bonus',
        target: 5,
        current: 2,
        reward: 10,
        rewardType: 'cash',
        expiresAt: endOfDay.toISOString(),
        status: 'active',
        icon: 'package',
      },
      {
        id: 'daily-2',
        type: 'daily',
        title: 'Maintain 4.8+ Rating',
        description: 'Keep your rating above 4.8 for the entire day',
        target: 1,
        current: 1,
        reward: 5,
        rewardType: 'cash',
        expiresAt: endOfDay.toISOString(),
        status: 'active',
        icon: 'star',
      },
      {
        id: 'daily-3',
        type: 'daily',
        title: 'Peak Hours Bonus',
        description: 'Complete deliveries during peak hours (6-9 PM)',
        target: 3,
        current: 0,
        reward: 15,
        rewardType: 'cash',
        expiresAt: endOfDay.toISOString(),
        status: 'active',
        icon: 'clock',
      },
    ],
    weeklyQuests: [
      {
        id: 'weekly-1',
        type: 'weekly',
        title: 'Complete 30 Rides',
        description: 'Complete 30 ride requests this week to earn $75',
        target: 30,
        current: 14,
        reward: 75,
        rewardType: 'cash',
        expiresAt: endOfWeek.toISOString(),
        status: 'active',
        icon: 'car',
      },
      {
        id: 'weekly-2',
        type: 'weekly',
        title: 'Deliver 50 Packages',
        description: 'Deliver 50 packages to unlock Gold tier early',
        target: 50,
        current: 23,
        reward: 100,
        rewardType: 'points',
        expiresAt: endOfWeek.toISOString(),
        status: 'active',
        icon: 'package',
      },
      {
        id: 'weekly-3',
        type: 'weekly',
        title: 'Zero Cancellations',
        description: 'Complete the week with zero cancellations',
        target: 1,
        current: 1,
        reward: 50,
        rewardType: 'points',
        expiresAt: endOfWeek.toISOString(),
        status: 'active',
        icon: 'check-circle',
      },
    ],
    monthlyMilestones: [
      {
        id: 'monthly-1',
        title: 'Top 10% Performer',
        description: 'Rank in the top 10% of drivers this month',
        requirement: 'Complete 200+ deliveries with 4.9+ rating',
        reward: 500,
        rewardType: 'cash',
        achieved: false,
        icon: 'trophy',
        category: 'performance',
      },
      {
        id: 'monthly-2',
        title: 'Most Improved Driver',
        description: 'Show the highest improvement in ratings',
        requirement: 'Increase your rating by 0.3+ points',
        reward: 0,
        rewardType: 'recognition',
        achieved: false,
        icon: 'trending-up',
        category: 'improvement',
      },
      {
        id: 'monthly-3',
        title: 'Safety Champion',
        description: 'Complete the month with zero incidents',
        requirement: 'Zero accidents, violations, or customer complaints',
        reward: 0,
        rewardType: 'badge',
        achieved: true,
        achievedDate: new Date(now.getFullYear(), now.getMonth(), 15).toISOString(),
        icon: 'shield',
        category: 'safety',
      },
    ],
    activeChallenges: [
      {
        id: 'challenge-1',
        type: 'weekly',
        title: 'Multi-Service Master',
        description: 'Complete 10 deliveries in each service category',
        target: 30,
        current: 18,
        reward: 150,
        rewardType: 'cash',
        expiresAt: endOfWeek.toISOString(),
        status: 'active',
        icon: 'zap',
        difficulty: 'hard',
      },
      {
        id: 'challenge-2',
        type: 'daily',
        title: 'Speed Demon',
        description: 'Complete 3 deliveries under estimated time',
        target: 3,
        current: 1,
        reward: 20,
        rewardType: 'cash',
        expiresAt: endOfDay.toISOString(),
        status: 'active',
        icon: 'zap',
        difficulty: 'medium',
      },
    ],
    totalRewardsEarned: 1245.50,
    completedToday: 3,
    completedThisWeek: 12,
    completedThisMonth: 45,
  };
};

export function useDriverQuests() {
  const [quests, setQuests] = useState<QuestProgress>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading quests:', error);
    }
    return getInitialQuests();
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(quests));
    } catch (error) {
      console.error('Error saving quests:', error);
    }
  }, [quests]);

  const updateQuestProgress = (questId: string, progress: number) => {
    setQuests((prev) => {
      // Check daily quests
      const updatedDailyQuests = prev.dailyQuests.map((quest) => {
        if (quest.id === questId) {
          const newCurrent = Math.min(progress, quest.target);
          const newStatus: QuestStatus = newCurrent >= quest.target ? 'completed' : 'active';
          return { ...quest, current: newCurrent, status: newStatus };
        }
        return quest;
      });

      // Check weekly quests
      const updatedWeeklyQuests = prev.weeklyQuests.map((quest) => {
        if (quest.id === questId) {
          const newCurrent = Math.min(progress, quest.target);
          const newStatus: QuestStatus = newCurrent >= quest.target ? 'completed' : 'active';
          return { ...quest, current: newCurrent, status: newStatus };
        }
        return quest;
      });

      // Check challenges
      const updatedChallenges = prev.activeChallenges.map((challenge) => {
        if (challenge.id === questId) {
          const newCurrent = Math.min(progress, challenge.target);
          const newStatus: QuestStatus = newCurrent >= challenge.target ? 'completed' : 'active';
          return { ...challenge, current: newCurrent, status: newStatus };
        }
        return challenge;
      });

      return {
        ...prev,
        dailyQuests: updatedDailyQuests,
        weeklyQuests: updatedWeeklyQuests,
        activeChallenges: updatedChallenges,
      };
    });
  };

  const claimQuestReward = (questId: string) => {
    setQuests((prev) => {
      let rewardAmount = 0;
      
      // Find and claim from daily quests
      const updatedDailyQuests = prev.dailyQuests.map((quest) => {
        if (quest.id === questId && quest.status === 'completed') {
          rewardAmount = quest.rewardType === 'cash' ? quest.reward : 0;
          return { ...quest, status: 'claimed' as QuestStatus };
        }
        return quest;
      });

      // Find and claim from weekly quests
      const updatedWeeklyQuests = prev.weeklyQuests.map((quest) => {
        if (quest.id === questId && quest.status === 'completed') {
          rewardAmount = quest.rewardType === 'cash' ? quest.reward : 0;
          return { ...quest, status: 'claimed' as QuestStatus };
        }
        return quest;
      });

      // Find and claim from challenges
      const updatedChallenges = prev.activeChallenges.map((challenge) => {
        if (challenge.id === questId && challenge.status === 'completed') {
          rewardAmount = challenge.rewardType === 'cash' ? challenge.reward : 0;
          return { ...challenge, status: 'claimed' as QuestStatus };
        }
        return challenge;
      });

      return {
        ...prev,
        dailyQuests: updatedDailyQuests,
        weeklyQuests: updatedWeeklyQuests,
        activeChallenges: updatedChallenges,
        totalRewardsEarned: prev.totalRewardsEarned + rewardAmount,
      };
    });
  };

  const achieveMilestone = (milestoneId: string) => {
    setQuests((prev) => ({
      ...prev,
      monthlyMilestones: prev.monthlyMilestones.map((milestone) =>
        milestone.id === milestoneId
          ? { ...milestone, achieved: true, achievedDate: new Date().toISOString() }
          : milestone
      ),
    }));
  };

  const getActiveQuests = () => {
    return [
      ...quests.dailyQuests.filter((q) => q.status === 'active'),
      ...quests.weeklyQuests.filter((q) => q.status === 'active'),
      ...quests.activeChallenges.filter((c) => c.status === 'active'),
    ];
  };

  const getCompletedQuests = () => {
    return [
      ...quests.dailyQuests.filter((q) => q.status === 'completed'),
      ...quests.weeklyQuests.filter((q) => q.status === 'completed'),
      ...quests.activeChallenges.filter((c) => c.status === 'completed'),
    ];
  };

  const getTotalPendingRewards = () => {
    const completed = getCompletedQuests();
    return completed.reduce((total, quest) => {
      if (quest.rewardType === 'cash') {
        return total + quest.reward;
      }
      return total;
    }, 0);
  };

  const getDifficultyColor = (difficulty: 'easy' | 'medium' | 'hard') => {
    const colors = {
      easy: 'bg-green-500 text-white',
      medium: 'bg-yellow-500 text-yellow-900',
      hard: 'bg-red-500 text-white',
    };
    return colors[difficulty];
  };

  return {
    quests,
    updateQuestProgress,
    claimQuestReward,
    achieveMilestone,
    getActiveQuests,
    getCompletedQuests,
    getTotalPendingRewards,
    getDifficultyColor,
  };
}
