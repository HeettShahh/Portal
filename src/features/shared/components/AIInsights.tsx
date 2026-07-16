// AI-Powered Insights Dashboard - Smart recommendations and predictions
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Brain, TrendingUp, Clock, DollarSign, MapPin, Zap, Target, Sparkles, Calendar, Users } from 'lucide-react';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Progress } from '../../../components/ui/progress';

interface Insight {
  id: string;
  category: 'earnings' | 'efficiency' | 'timing' | 'routes' | 'demand';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  action?: string;
  value?: string;
  icon: any;
  color: string;
}

const MOCK_INSIGHTS: Insight[] = [
  {
    id: '1',
    category: 'earnings',
    title: 'Peak Hour Opportunity',
    description: 'Working 6-9 PM could increase your earnings by 32% based on demand patterns.',
    impact: 'high',
    action: 'Set Schedule',
    value: '+$48/day',
    icon: DollarSign,
    color: 'green',
  },
  {
    id: '2',
    category: 'routes',
    title: 'Optimal Zone Switch',
    description: 'Moving to Financial District now could save 15 min average wait time.',
    impact: 'high',
    action: 'Navigate',
    value: '15 min saved',
    icon: MapPin,
    color: 'blue',
  },
  {
    id: '3',
    category: 'efficiency',
    title: 'Accept Rate Impact',
    description: 'Your 85% accept rate is optimal. Maintaining this keeps you in premium tier.',
    impact: 'medium',
    value: '85%',
    icon: Target,
    color: 'purple',
  },
  {
    id: '4',
    category: 'timing',
    title: 'Weather Alert',
    description: 'Rain predicted at 3 PM. Demand typically rises 40% during weather events.',
    impact: 'high',
    action: 'Stay Online',
    value: '+40% demand',
    icon: Clock,
    color: 'orange',
  },
  {
    id: '5',
    category: 'demand',
    title: 'Weekend Surge',
    description: 'This Saturday shows 2.3x surge probability in your favorite zones.',
    impact: 'high',
    value: '2.3x surge',
    icon: TrendingUp,
    color: 'red',
  },
];

export function AIInsights({ userType, onBack }: { 
  userType: 'driver' | 'user' 
  onBack: () => void;
  }) {
  const [insights] = useState<Insight[]>(MOCK_INSIGHTS);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { id: 'all', name: 'All Insights', icon: Brain },
    { id: 'earnings', name: 'Earnings', icon: DollarSign },
    { id: 'efficiency', name: 'Efficiency', icon: Zap },
    { id: 'timing', name: 'Timing', icon: Clock },
    { id: 'routes', name: 'Routes', icon: MapPin },
    { id: 'demand', name: 'Demand', icon: TrendingUp },
  ];

  const filteredInsights = selectedCategory === 'all'
    ? insights
    : insights.filter(i => i.category === selectedCategory);

  const getImpactColor = (impact: string) => {
    const colors: any = {
      high: 'text-green-400 bg-green-500/20 border-green-500/30',
      medium: 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30',
      low: 'text-gray-400 bg-gray-500/20 border-gray-500/30',
    };
    return colors[impact] || colors.medium;
  };

  const predictions = {
    todayEarnings: 156,
    projectedEarnings: 189,
    efficiency: 92,
    optimalHours: '6-9 PM',
    bestZone: 'Downtown',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="inline-block p-4 bg-linear-to-br from-purple-500/20 to-blue-500/20 rounded-full border-2 border-purple-500/30"
        >
          <Brain className="w-12 h-12 text-purple-400" />
        </motion.div>
        <h1 className="text-4xl font-bold text-white">
          AI-Powered Insights
        </h1>
        <p className="text-lg text-gray-400 max-w-2xl mx-auto">
          Smart recommendations powered by machine learning
        </p>
      </div>

      {/* Predictions Summary */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="p-4 bg-linear-to-br from-green-500/20 to-emerald-500/20 border-green-500/30">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-400">Today's Earnings</p>
            <DollarSign className="w-5 h-5 text-green-400" />
          </div>
          <p className="text-2xl font-bold text-white">${predictions.todayEarnings}</p>
        </Card>

        <Card className="p-4 bg-linear-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-400">Projected</p>
            <TrendingUp className="w-5 h-5 text-blue-400" />
          </div>
          <p className="text-2xl font-bold text-white">${predictions.projectedEarnings}</p>
          <p className="text-xs text-blue-300">+${predictions.projectedEarnings - predictions.todayEarnings}</p>
        </Card>

        <Card className="p-4 bg-linear-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-400">Efficiency</p>
            <Zap className="w-5 h-5 text-purple-400" />
          </div>
          <p className="text-2xl font-bold text-white">{predictions.efficiency}%</p>
        </Card>

        <Card className="p-4 bg-linear-to-br from-orange-500/20 to-red-500/20 border-orange-500/30">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-400">Optimal Hours</p>
            <Clock className="w-5 h-5 text-orange-400" />
          </div>
          <p className="text-xl font-bold text-white">{predictions.optimalHours}</p>
        </Card>

        <Card className="p-4 bg-linear-to-br from-cyan-500/20 to-blue-500/20 border-cyan-500/30">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-400">Best Zone</p>
            <MapPin className="w-5 h-5 text-cyan-400" />
          </div>
          <p className="text-xl font-bold text-white">{predictions.bestZone}</p>
        </Card>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 justify-center">
        {categories.map((cat) => (
          <Button
            key={cat.id}
            size="sm"
            onClick={() => setSelectedCategory(cat.id)}
            variant={selectedCategory === cat.id ? 'default' : 'outline'}
            className={`${
              selectedCategory === cat.id
                ? 'bg-linear-to-r from-purple-500 to-blue-500'
                : 'border-purple-500/30 hover:bg-purple-500/10'
            }`}
          >
            <cat.icon className="w-4 h-4 mr-2" />
            {cat.name}
          </Button>
        ))}
      </div>

      {/* Insights Grid */}
      <div className="space-y-4">
        {filteredInsights.map((insight, index) => (
          <motion.div
            key={insight.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card className={`p-6 bg-linear-to-br from-${insight.color}-500/10 to-${insight.color}-600/10 border-${insight.color}-500/30`}>
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div className={`p-3 rounded-xl bg-${insight.color}-500/20`}>
                  <insight.icon className={`w-6 h-6 text-${insight.color}-400`} />
                </div>

                {/* Content */}
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-lg font-bold text-white mb-1">{insight.title}</h3>
                      <p className="text-sm text-gray-300">{insight.description}</p>
                    </div>
                    <Badge variant="outline" className={getImpactColor(insight.impact)}>
                      {insight.impact} impact
                    </Badge>
                  </div>

                  {insight.value && (
                    <div className="mt-3 p-3 bg-black/20 rounded-lg inline-block">
                      <p className={`text-lg font-bold text-${insight.color}-400`}>{insight.value}</p>
                    </div>
                  )}

                  {insight.action && (
                    <div className="mt-4">
                      <Button size="sm" className={`bg-${insight.color}-500 hover:bg-${insight.color}-600`}>
                        {insight.action}
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* AI Learning Section */}
      <Card className="p-6 bg-linear-to-br from-purple-900/30 via-blue-900/30 to-purple-900/30 border-purple-500/30">
        <div className="flex items-center gap-3 mb-4">
          <Sparkles className="w-6 h-6 text-purple-400" />
          <h3 className="text-xl font-bold text-white">AI Learning Progress</h3>
        </div>
        <p className="text-sm text-gray-400 mb-4">
          Our AI has analyzed 1,247 of your deliveries to provide personalized insights
        </p>
        <Progress value={83} className="h-2 bg-gray-700 mb-2" />
        <p className="text-xs text-gray-500">83% accuracy - Improving daily</p>
      </Card>
    </div>
  );
}
