// Advanced Features Hub - Central access to all premium features
import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  MessageSquare,
  Trophy,
  Activity,
  Mic,
  Camera,
  Users,
  Zap,
  TrendingUp,
  Gift,
  Crown,
  Star,
  ArrowRight,
} from 'lucide-react';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';

interface Feature {
  id: string;
  name: string;
  description: string;
  icon: any;
  category: 'communication' | 'gamification' | 'productivity' | 'social';
  status: 'active' | 'beta' | 'coming-soon';
  popular: boolean;
  color: string;
}

const FEATURES: Feature[] = [
  {
    id: 'live-chat',
    name: 'Live Chat',
    description: 'Real-time messaging with drivers/customers. Voice messages, photos, and quick replies.',
    icon: MessageSquare,
    category: 'communication',
    status: 'active',
    popular: true,
    color: 'blue',
  },
  {
    id: 'gamification',
    name: 'Achievements & Rewards',
    description: 'Earn points, unlock badges, level up, and redeem rewards for your accomplishments.',
    icon: Trophy,
    category: 'gamification',
    status: 'active',
    popular: true,
    color: 'yellow',
  },
  {
    id: 'heat-map',
    name: 'Live Heat Map',
    description: 'Real-time demand visualization with surge zones and earnings predictions.',
    icon: Activity,
    category: 'productivity',
    status: 'active',
    popular: true,
    color: 'red',
  },
  {
    id: 'voice-commands',
    name: 'Voice Commands',
    description: 'Hands-free control with voice recognition. Accept requests, navigate, and more.',
    icon: Mic,
    category: 'productivity',
    status: 'beta',
    popular: false,
    color: 'purple',
  },
  {
    id: 'photo-verification',
    name: 'Photo Verification',
    description: 'Capture delivery proof with photos. Timestamp and location included automatically.',
    icon: Camera,
    category: 'productivity',
    status: 'active',
    popular: false,
    color: 'green',
  },
  {
    id: 'split-payment',
    name: 'Split Payment',
    description: 'Share costs with friends. Split equally or customize amounts for each person.',
    icon: Users,
    category: 'social',
    status: 'active',
    popular: true,
    color: 'pink',
  },
  {
    id: 'ai-recommendations',
    name: 'AI Recommendations',
    description: 'Personalized suggestions for optimal routes, timing, and earnings.',
    icon: Sparkles,
    category: 'productivity',
    status: 'beta',
    popular: false,
    color: 'cyan',
  },
  {
    id: 'social-features',
    name: 'Social Sharing',
    description: 'Share your achievements, invite friends, and compete on leaderboards.',
    icon: Star,
    category: 'social',
    status: 'active',
    popular: false,
    color: 'orange',
  },
];

export function AdvancedFeaturesHub({ userType, onFeatureSelect }: {
  userType: 'driver' | 'user';
  onFeatureSelect: (featureId: string) => void;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { id: 'all', name: 'All Features', icon: Sparkles },
    { id: 'communication', name: 'Communication', icon: MessageSquare },
    { id: 'gamification', name: 'Gamification', icon: Trophy },
    { id: 'productivity', name: 'Productivity', icon: Zap },
    { id: 'social', name: 'Social', icon: Users },
  ];

  const filteredFeatures = selectedCategory === 'all'
    ? FEATURES
    : FEATURES.filter(f => f.category === selectedCategory);

  const getColorClasses = (color: string) => {
    const colors: any = {
      blue: 'from-blue-500/20 to-blue-600/20 border-blue-500/30',
      yellow: 'from-yellow-500/20 to-yellow-600/20 border-yellow-500/30',
      red: 'from-red-500/20 to-red-600/20 border-red-500/30',
      purple: 'from-purple-500/20 to-purple-600/20 border-purple-500/30',
      green: 'from-green-500/20 to-green-600/20 border-green-500/30',
      pink: 'from-pink-500/20 to-pink-600/20 border-pink-500/30',
      cyan: 'from-cyan-500/20 to-cyan-600/20 border-cyan-500/30',
      orange: 'from-orange-500/20 to-orange-600/20 border-orange-500/30',
    };
    return colors[color] || colors.blue;
  };

  const getStatusBadge = (status: string) => {
    const badges: any = {
      active: { text: 'Active', class: 'bg-green-500/20 text-green-300 border-green-500/30' },
      beta: { text: 'Beta', class: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30' },
      'coming-soon': { text: 'Coming Soon', class: 'bg-gray-500/20 text-gray-300 border-gray-500/30' },
    };
    return badges[status] || badges.active;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', duration: 0.6 }}
        >
          <div className="inline-block p-4 bg-linear-to-br from-purple-500/20 to-blue-500/20 rounded-full border-2 border-purple-500/30">
            <Sparkles className="w-12 h-12 text-purple-400" />
          </div>
        </motion.div>
        <h1 className="text-4xl font-bold text-white">
          Advanced Features
        </h1>
        <p className="text-lg text-gray-400 max-w-2xl mx-auto">
          Unlock powerful tools and premium functionality to enhance your Portal experience
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-linear-to-br from-purple-500/20 to-purple-600/20 border-purple-500/30 text-center">
          <p className="text-3xl font-bold text-white mb-1">{FEATURES.length}</p>
          <p className="text-sm text-gray-400">Total Features</p>
        </Card>
        <Card className="p-4 bg-linear-to-br from-green-500/20 to-green-600/20 border-green-500/30 text-center">
          <p className="text-3xl font-bold text-white mb-1">
            {FEATURES.filter(f => f.status === 'active').length}
          </p>
          <p className="text-sm text-gray-400">Active Now</p>
        </Card>
        <Card className="p-4 bg-linear-to-br from-yellow-500/20 to-yellow-600/20 border-yellow-500/30 text-center">
          <p className="text-3xl font-bold text-white mb-1">
            {FEATURES.filter(f => f.status === 'beta').length}
          </p>
          <p className="text-sm text-gray-400">In Beta</p>
        </Card>
        <Card className="p-4 bg-linear-to-br from-blue-500/20 to-blue-600/20 border-blue-500/30 text-center">
          <p className="text-3xl font-bold text-white mb-1">
            {FEATURES.filter(f => f.popular).length}
          </p>
          <p className="text-sm text-gray-400">Most Popular</p>
        </Card>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-3 justify-center">
        {categories.map((category) => (
          <Button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            variant={selectedCategory === category.id ? 'default' : 'outline'}
            className={`${
              selectedCategory === category.id
                ? 'bg-linear-to-r from-purple-500 to-blue-500'
                : 'border-purple-500/30 hover:bg-purple-500/10'
            }`}
          >
            <category.icon className="w-4 h-4 mr-2" />
            {category.name}
          </Button>
        ))}
      </div>

      {/* Popular Features Banner */}
      {selectedCategory === 'all' && (
        <Card className="p-6 bg-linear-to-r from-yellow-500/20 via-orange-500/20 to-red-500/20 border-yellow-500/30">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-yellow-500/20 rounded-full">
              <Crown className="w-8 h-8 text-yellow-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-white mb-1">Most Popular Features</h3>
              <p className="text-sm text-gray-300">
                Try our most-loved features: {FEATURES.filter(f => f.popular).map(f => f.name).join(', ')}
              </p>
            </div>
            <Button className="bg-linear-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600">
              Explore
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </Card>
      )}

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredFeatures.map((feature, index) => {
          const statusBadge = getStatusBadge(feature.status);
          return (
            <motion.div
              key={feature.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card
                className={`p-6 cursor-pointer transition-all hover:scale-105 bg-linear-to-br ${getColorClasses(feature.color)} relative overflow-hidden group`}
                onClick={() => onFeatureSelect(feature.id)}
              >
                {/* Popular Badge */}
                {feature.popular && (
                  <div className="absolute top-3 right-3">
                    <Badge className="bg-yellow-500/20 text-yellow-300 border-yellow-500/30">
                      <Star className="w-3 h-3 mr-1" />
                      Popular
                    </Badge>
                  </div>
                )}

                {/* Glow Effect */}
                <div className="absolute inset-0 bg-linear-to-br from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity"></div>

                {/* Content */}
                <div className="relative space-y-4">
                  {/* Icon */}
                  <div className={`w-16 h-16 rounded-xl bg-linear-to-br ${getColorClasses(feature.color).replace('/20', '/30')} flex items-center justify-center`}>
                    <feature.icon className="w-8 h-8 text-white" />
                  </div>

                  {/* Info */}
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">{feature.name}</h3>
                    <p className="text-sm text-gray-300 mb-3">{feature.description}</p>
                    <Badge variant="outline" className={statusBadge.class}>
                      {statusBadge.text}
                    </Badge>
                  </div>

                  {/* CTA */}
                  <Button
                    className="w-full bg-white/10 hover:bg-white/20 border-white/20"
                    variant="outline"
                  >
                    {feature.status === 'coming-soon' ? 'Coming Soon' : 'Try Now'}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Bottom CTA */}
      <Card className="p-8 bg-linear-to-br from-purple-900/30 via-blue-900/30 to-purple-900/30 border-purple-500/30 text-center">
        <TrendingUp className="w-12 h-12 text-purple-400 mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-white mb-2">Want More Features?</h3>
        <p className="text-gray-400 mb-6 max-w-2xl mx-auto">
          We're constantly adding new features based on user feedback. Have an idea? Let us know!
        </p>
        <div className="flex gap-3 justify-center">
          <Button className="bg-linear-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600">
            Suggest a Feature
          </Button>
          <Button variant="outline" className="border-purple-500/30 hover:bg-purple-500/10">
            View Roadmap
          </Button>
        </div>
      </Card>
    </div>
  );
}
