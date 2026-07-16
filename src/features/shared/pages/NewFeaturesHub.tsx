import { motion } from 'framer-motion';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { 
  Zap, BarChart3, Calendar, Share2, Leaf, Shield,
  MapPin, Users, Accessibility, Wifi, Camera,
  Sparkles, ChevronRight, TrendingUp, Award, Package
} from 'lucide-react';
import { Badge } from '../../../components/ui/badge';

interface Feature {
  id: string;
  title: string;
  description: string;
  icon: any;
  color: string;
  gradient: string;
  status: 'new' | 'beta' | 'live';
  route: string;
}

export function NewFeaturesHub({ onNavigate, onBack }: { onNavigate: (page: any) => void; onBack: () => void }) {
  const features: Feature[] = [
    {
      id: '1',
      title: 'Personalization Engine',
      description: 'Save favorite locations, set default preferences, and quick reorder your frequent services',
      icon: Zap,
      color: 'text-purple-600',
      gradient: 'from-purple-500 to-blue-500',
      status: 'live',
      route: 'personalization'
    },
    {
      id: '2',
      title: 'Smart Price Comparison',
      description: 'Compare prices across services, track trends, and get alerts for the best deals',
      icon: BarChart3,
      color: 'text-green-600',
      gradient: 'from-green-500 to-emerald-500',
      status: 'live',
      route: 'price-comparison'
    },
    {
      id: '3',
      title: 'Scheduled & Recurring Services',
      description: 'Schedule future deliveries or set up recurring services for your regular needs',
      icon: Calendar,
      color: 'text-blue-600',
      gradient: 'from-blue-500 to-indigo-500',
      status: 'live',
      route: 'scheduling'
    },
    {
      id: '4',
      title: 'Social & Sharing',
      description: 'Share tracking links, refer friends, and join group rides to split costs',
      icon: Share2,
      color: 'text-pink-600',
      gradient: 'from-pink-500 to-purple-500',
      status: 'live',
      route: 'social-hub'
    },
    {
      id: '5',
      title: 'Sustainability Dashboard',
      description: 'Track your carbon footprint, offset emissions, and choose eco-friendly delivery options',
      icon: Leaf,
      color: 'text-green-600',
      gradient: 'from-green-600 to-teal-600',
      status: 'live',
      route: 'sustainability'
    },
    {
      id: '6',
      title: 'Package Insurance & Proof',
      description: 'Declare package value, get photo proof, digital signatures, and file claims easily',
      icon: Shield,
      color: 'text-blue-600',
      gradient: 'from-blue-600 to-cyan-600',
      status: 'beta',
      route: 'package-insurance'
    },
    {
      id: '7',
      title: 'Safety & Trust Center',
      description: 'Emergency SOS, journey sharing, trusted contacts, and comprehensive safety features',
      icon: Shield,
      color: 'text-red-600',
      gradient: 'from-red-500 to-orange-500',
      status: 'beta',
      route: 'safety-center'
    },
    {
      id: '8',
      title: 'Multi-Stop Journey Builder',
      description: 'Plan routes with multiple pickups/dropoffs, visual optimization, and cost calculation',
      icon: MapPin,
      color: 'text-purple-600',
      gradient: 'from-purple-600 to-pink-600',
      status: 'beta',
      route: 'multi-stop'
    },
    {
      id: '9',
      title: 'Family & Business Accounts',
      description: 'Manage sub-accounts, set spending limits, unified billing, and expense tracking',
      icon: Users,
      color: 'text-indigo-600',
      gradient: 'from-indigo-500 to-purple-500',
      status: 'beta',
      route: 'family-accounts'
    },
    {
      id: '10',
      title: 'Accessibility Suite',
      description: 'Screen reader optimization, high contrast mode, audio navigation, and accessible vehicles',
      icon: Accessibility,
      color: 'text-orange-600',
      gradient: 'from-orange-500 to-yellow-500',
      status: 'new',
      route: 'accessibility'
    },
    {
      id: '11',
      title: 'Offline Mode & PWA',
      description: 'Work offline, cache data, queue requests, and install as a Progressive Web App',
      icon: Wifi,
      color: 'text-cyan-600',
      gradient: 'from-cyan-500 to-blue-500',
      status: 'new',
      route: 'offline-mode'
    },
    {
      id: '12',
      title: 'Augmented Reality',
      description: 'AR package placement preview, AR driver location, and AR navigation for drivers',
      icon: Camera,
      color: 'text-purple-600',
      gradient: 'from-purple-600 to-pink-600',
      status: 'new',
      route: 'ar-features'
    }
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new':
        return <Badge className="bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50">✨ New</Badge>;
      case 'beta':
        return <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/50">🚀 Beta</Badge>;
      case 'live':
        return <Badge className="bg-green-100 text-green-700 dark:bg-green-900/50">✓ Live</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-linear-to-r from-purple-600 via-blue-600 to-cyan-600 text-white p-6"
      >
        <div className="max-w-7xl mx-auto">
          <Button
            onClick={onBack}
            variant="ghost"
            className="text-white hover:bg-white/20 mb-4"
          >
            ← Back
          </Button>
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Portal v4.0 Features</h1>
          </div>
          <p className="text-white/90">
            Explore 12 powerful new features designed to enhance your Portal experience
          </p>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-4 bg-linear-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20">
            <div className="flex items-center gap-3">
              <div className="bg-green-600 p-3 rounded-lg">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold">12</div>
                <div className="text-sm text-muted-foreground">New Features</div>
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-linear-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-3 rounded-lg">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold">5</div>
                <div className="text-sm text-muted-foreground">Live Now</div>
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-linear-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20">
            <div className="flex items-center gap-3">
              <div className="bg-purple-600 p-3 rounded-lg">
                <Package className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold">4</div>
                <div className="text-sm text-muted-foreground">In Beta</div>
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-linear-to-br from-yellow-50 to-orange-50 dark:from-yellow-950/20 dark:to-orange-950/20">
            <div className="flex items-center gap-3">
              <div className="bg-yellow-600 p-3 rounded-lg">
                <Award className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold">3</div>
                <div className="text-sm text-muted-foreground">Coming Soon</div>
              </div>
            </div>
          </Card>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={feature.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Card className="p-6 h-full flex flex-col hover:shadow-xl transition-all cursor-pointer group">
                <div className="flex items-start justify-between mb-4">
                  <div className={`bg-linear-to-br ${feature.gradient} p-3 rounded-lg group-hover:scale-110 transition-transform`}>
                    <feature.icon className="w-6 h-6 text-white" />
                  </div>
                  {getStatusBadge(feature.status)}
                </div>

                <h3 className="text-lg font-bold mb-2 group-hover:text-purple-600 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground mb-4 flex-grow">
                  {feature.description}
                </p>

                <Button 
                  onClick={() => onNavigate(feature.route)}
                  className="w-full group-hover:bg-linear-to-r group-hover:from-purple-600 group-hover:to-blue-600 transition-all"
                >
                  Explore
                  <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-12"
        >
          <Card className="p-8 bg-linear-to-r from-purple-600 via-blue-600 to-cyan-600 text-white border-0">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h2 className="text-2xl font-bold mb-2">Ready to Experience Portal v4.0?</h2>
                <p className="text-white/90">
                  All features are fully functional with mock data. Start exploring now!
                </p>
              </div>
              <Button 
                size="lg" 
                className="bg-white text-purple-600 hover:bg-gray-100 hover:scale-105 transition-all whitespace-nowrap"
                onClick={() => onNavigate('personalization')}
              >
                <Sparkles className="w-5 h-5 mr-2" />
                Get Started
                <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
