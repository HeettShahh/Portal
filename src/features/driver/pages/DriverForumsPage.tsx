import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '../../../components/ui/avatar';
import { motion } from 'framer-motion';
import { AnimatedSection } from '../../../components/common/AnimatedSection';
import {
  ArrowLeft,
  MessageCircle,
  Search,
  TrendingUp,
  Clock,
  Eye,
  MessageSquare,
  Pin,
  CheckCircle2,
  Award,
  ThumbsUp,
  Filter,
} from 'lucide-react';
import type { Page } from '../../../types';

type DriverForumsPageProps = {
  onBack: () => void;
  onNavigate: (page: Page) => void;
};

const mockTopics = [
  {
    id: 't1',
    title: 'Best routes to avoid downtown traffic during rush hour?',
    description: 'Looking for alternative routes that save time',
    category: 'tips' as const,
    author: {
      name: 'Marcus Rodriguez',
      avatar: 'https://i.pravatar.cc/150?img=11',
      level: 32,
    },
    replies: 24,
    views: 1203,
    lastActivity: '2 hours ago',
    isPinned: true,
    isResolved: false,
  },
  {
    id: 't2',
    title: 'How often should I rotate my tires?',
    description: 'Doing a lot of deliveries, want to maximize tire life',
    category: 'vehicle' as const,
    author: {
      name: 'Jennifer Liu',
      avatar: 'https://i.pravatar.cc/150?img=12',
      level: 28,
    },
    replies: 18,
    views: 892,
    lastActivity: '4 hours ago',
    isPinned: false,
    isResolved: true,
  },
  {
    id: 't3',
    title: 'Safety tips for night deliveries',
    description: 'Share your best practices for staying safe after dark',
    category: 'safety' as const,
    author: {
      name: 'Carlos Mendez',
      avatar: 'https://i.pravatar.cc/150?img=13',
      level: 25,
    },
    replies: 45,
    views: 2104,
    lastActivity: '1 day ago',
    isPinned: true,
    isResolved: false,
  },
  {
    id: 't4',
    title: 'Smart routing algorithm tips',
    description: 'Maximizing earnings with multi-stop optimization',
    category: 'earnings' as const,
    author: {
      name: 'Aisha Patel',
      avatar: 'https://i.pravatar.cc/150?img=14',
      level: 30,
    },
    replies: 67,
    views: 3456,
    lastActivity: '5 hours ago',
    isPinned: false,
    isResolved: false,
  },
  {
    id: 't5',
    title: 'Best phone mounts for delivery drivers',
    description: 'Looking for sturdy mounts that work with GPS',
    category: 'tech' as const,
    author: {
      name: 'Tyler Johnson',
      avatar: 'https://i.pravatar.cc/150?img=15',
      level: 22,
    },
    replies: 31,
    views: 1567,
    lastActivity: '6 hours ago',
    isPinned: false,
    isResolved: true,
  },
];

const categoryColors = {
  tips: 'bg-blue-500',
  vehicle: 'bg-purple-500',
  safety: 'bg-red-500',
  earnings: 'bg-green-500',
  tech: 'bg-orange-500',
  general: 'bg-gray-500',
};

const categoryIcons = {
  tips: '💡',
  vehicle: '🚗',
  safety: '🛡️',
  earnings: '💰',
  tech: '⚙️',
  general: '💬',
};

export function DriverForumsPage({ onBack, onNavigate }: DriverForumsPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredTopics = mockTopics.filter((topic) => {
    const matchesSearch =
      searchQuery === '' ||
      topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      topic.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === 'all' || topic.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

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
                <MessageCircle className="w-6 h-6 text-green-500" />
                <h1 className="text-xl">Driver Forums</h1>
              </div>
            </div>
            <Button className="gap-2">
              <MessageSquare className="w-4 h-4" />
              New Topic
            </Button>
          </div>
        </div>
      </motion.nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <AnimatedSection className="mb-8">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-8"
          >
            <h2 className="text-3xl mb-3">Driver Community Forum</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Share tips, ask questions, and learn from experienced drivers
            </p>
          </motion.div>

          {/* Search and Filters */}
          <div className="max-w-4xl mx-auto mb-6">
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search topics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Category Filters */}
            <div className="flex flex-wrap gap-2">
              <Button
                variant={selectedCategory === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory('all')}
              >
                All Topics
              </Button>
              <Button
                variant={selectedCategory === 'tips' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory('tips')}
              >
                💡 Tips
              </Button>
              <Button
                variant={selectedCategory === 'vehicle' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory('vehicle')}
              >
                🚗 Vehicle
              </Button>
              <Button
                variant={selectedCategory === 'safety' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory('safety')}
              >
                🛡️ Safety
              </Button>
              <Button
                variant={selectedCategory === 'earnings' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory('earnings')}
              >
                💰 Earnings
              </Button>
              <Button
                variant={selectedCategory === 'tech' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedCategory('tech')}
              >
                ⚙️ Tech
              </Button>
            </div>
          </div>
        </AnimatedSection>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <AnimatedSection delay={0.1}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Topics</p>
                    <p className="text-2xl font-bold">1,234</p>
                  </div>
                  <MessageSquare className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>

          <AnimatedSection delay={0.2}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Active Today</p>
                    <p className="text-2xl font-bold">456</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>

          <AnimatedSection delay={0.3}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Members</p>
                    <p className="text-2xl font-bold">8.9K</p>
                  </div>
                  <Award className="w-8 h-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>

          <AnimatedSection delay={0.4}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Resolved</p>
                    <p className="text-2xl font-bold">892</p>
                  </div>
                  <CheckCircle2 className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>
        </div>

        {/* Topics List */}
        <AnimatedSection>
          <Card>
            <CardHeader>
              <CardTitle>Discussion Topics</CardTitle>
              <CardDescription>
                {filteredTopics.length} topic{filteredTopics.length !== 1 ? 's' : ''}{' '}
                found
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {filteredTopics.map((topic, index) => (
                  <motion.div
                    key={topic.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="p-4 hover:bg-accent/50 transition-colors cursor-pointer group"
                  >
                    <div className="flex gap-4">
                      {/* Author Avatar */}
                      <Avatar className="w-12 h-12 shrink-0">
                        <AvatarImage src={topic.author.avatar} />
                        <AvatarFallback>
                          {topic.author.name.substring(0, 2)}
                        </AvatarFallback>
                      </Avatar>

                      {/* Topic Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start gap-2 mb-2">
                          {topic.isPinned && (
                            <Pin className="w-4 h-4 text-orange-500 shrink-0 mt-1" />
                          )}
                          <div className="flex-1">
                            <h3 className="font-semibold group-hover:text-blue-500 transition-colors mb-1">
                              {topic.title}
                            </h3>
                            <p className="text-sm text-muted-foreground mb-2">
                              {topic.description}
                            </p>
                          </div>
                          {topic.isResolved && (
                            <Badge variant="outline" className="bg-green-500/10 text-green-500 shrink-0">
                              <CheckCircle2 className="w-3 h-3 mr-1" />
                              Resolved
                            </Badge>
                          )}
                        </div>

                        {/* Meta Information */}
                        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                          <Badge variant="secondary" className="gap-1">
                            <span>{categoryIcons[topic.category]}</span>
                            {topic.category}
                          </Badge>
                          <div className="flex items-center gap-1">
                            <Avatar className="w-4 h-4">
                              <AvatarImage src={topic.author.avatar} />
                            </Avatar>
                            <span>{topic.author.name}</span>
                            <Badge variant="outline" className="ml-1">
                              L{topic.author.level}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-1">
                            <MessageSquare className="w-4 h-4" />
                            {topic.replies} replies
                          </div>
                          <div className="flex items-center gap-1">
                            <Eye className="w-4 h-4" />
                            {topic.views.toLocaleString()} views
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {topic.lastActivity}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </AnimatedSection>

        {/* Popular Contributors */}
        <AnimatedSection className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5 text-yellow-500" />
                Top Contributors This Week
              </CardTitle>
              <CardDescription>
                Drivers who are helping the community the most
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                {[
                  {
                    name: 'Marcus Rodriguez',
                    avatar: 'https://i.pravatar.cc/150?img=11',
                    contributions: 42,
                    helpfulVotes: 189,
                  },
                  {
                    name: 'Jennifer Liu',
                    avatar: 'https://i.pravatar.cc/150?img=12',
                    contributions: 38,
                    helpfulVotes: 156,
                  },
                  {
                    name: 'Carlos Mendez',
                    avatar: 'https://i.pravatar.cc/150?img=13',
                    contributions: 35,
                    helpfulVotes: 142,
                  },
                ].map((contributor, index) => (
                  <motion.div
                    key={contributor.name}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="hover:shadow-lg transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3 mb-3">
                          <Avatar className="w-12 h-12">
                            <AvatarImage src={contributor.avatar} />
                            <AvatarFallback>
                              {contributor.name.substring(0, 2)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <p className="font-semibold">{contributor.name}</p>
                            <Badge variant="outline" className="text-xs">
                              Top Contributor
                            </Badge>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <p className="text-muted-foreground">Posts</p>
                            <p className="font-semibold">{contributor.contributions}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Helpful</p>
                            <p className="font-semibold flex items-center gap-1">
                              <ThumbsUp className="w-3 h-3" />
                              {contributor.helpfulVotes}
                            </p>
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
      </div>
    </div>
  );
}