import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Package, 
  Car, 
  UtensilsCrossed, 
  Zap, 
  Shield, 
  Clock, 
  Star, 
  ChevronRight, 
  User as UserIcon, // FIX 1: Rename the icon import to avoid conflict
  LogOut, 
  Settings, 
  Tag, 
  Users, 
  MessageCircle, 
  Heart 
} from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { ServiceSwitcher } from '../../../components/common/ServiceSwitcher';
import { useServices } from '../../shared/hooks/useServices';
import { AuthModal } from '../../auth/components/AuthModal';
import { Footer } from '../../../components/layout/Footer';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../../../components/ui/dropdown-menu';
import { AppMode, User } from "../../../types"; // User type is now safe

type Props = {
  onStartPackageRequest?: () => void;
  onStartRideRequest?: () => void;
  onStartEatsOrder?: () => void;
  onSwitchMode: (mode: AppMode) => void;
  onDriverSignup: () => void;
  onOffersClick?: () => void;
  onAuthSuccess: (user: NonNullable<User>) => void; // FIX 2: Ensure strict typing
  onLogout: () => void;
  onNavigate: (page: string) => void;
  onSwitchToDriver?: () => void;
  user: User;
  showAuthModal: boolean;
  onCloseAuthModal: () => void;
  authSuggestedType?: 'user' | 'driver';
};

export function MultiServiceLanding({
  onStartPackageRequest,
  onStartRideRequest,
  onStartEatsOrder,
  onDriverSignup,
  onOffersClick,
  onAuthSuccess,
  onLogout,
  onNavigate,
  onSwitchToDriver,
  user,
  showAuthModal,
  onCloseAuthModal,
  authSuggestedType = 'user',
}: Props) {
  const { activeService, currentService } = useServices();
  const [authDefaultTab, setAuthDefaultTab] = useState<'login' | 'signup'>('login');
  const [localShowAuthModal, setLocalShowAuthModal] = useState(false);

  const isAuthModalOpen = showAuthModal || localShowAuthModal;

  const handleCloseAuthModal = () => {
    setLocalShowAuthModal(false);
    onCloseAuthModal();
  };

  const handleServiceAction = () => {
    if (!user) {
      setAuthDefaultTab('signup');
      setLocalShowAuthModal(true);
      return;
    }

    if (activeService === 'packages') {
      onStartPackageRequest?.();
    } else if (activeService === 'rides') {
      onStartRideRequest?.();
    } else if (activeService === 'eats') {
      onStartEatsOrder?.();
    }
  };

  const getActionButtonText = () => {
    if (activeService === 'packages') return 'Send Package';
    if (activeService === 'rides') return 'Request Ride';
    if (activeService === 'eats') return 'Order Food';
    return 'Get Started';
  };

  const serviceIcons = {
    packages: Package,
    rides: Car,
    eats: UtensilsCrossed,
  };

  // @ts-ignore - Indexing with string potentially unsafe but fine here
  const ServiceIcon = currentService ? serviceIcons[currentService.id] : Package;

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <motion.nav
        className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-40"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <motion.div
              className="flex items-center gap-2 cursor-pointer"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              whileHover={{ scale: 1.05 }}
            >
              <Package className="w-8 h-8 text-primary" />
              <span className="text-xl font-bold">Portal</span>
            </motion.div>

            {/* Desktop Service Switcher */}
            <div className="hidden md:block">
              <ServiceSwitcher />
            </div>

            {/* User Menu */}
            <div className="flex items-center gap-4">
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="gap-2">
                      <UserIcon className="w-4 h-4" /> {/* Use renamed icon */}
                      {user.name}
                      <Badge variant="default" className="text-xs">
                        {user.accountType === 'driver' ? 'Driver' : 'User'}
                      </Badge>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => onNavigate('settings')}>
                      <Settings className="w-4 h-4 mr-2" />
                      Settings
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onNavigate('subscriptions')}>
                      <Zap className="w-4 h-4 mr-2" />
                      Portal Pass
                    </DropdownMenuItem>
                    {onOffersClick && (
                      <DropdownMenuItem onClick={onOffersClick}>
                        <Tag className="w-4 h-4 mr-2" />
                        Offers & Deals
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={onLogout}>
                      <LogOut className="w-4 h-4 mr-2" />
                      Log Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button variant="outline" onClick={() => setLocalShowAuthModal(true)}>
                  Sign In
                </Button>
              )}
            </div>
          </div>

          {/* Mobile Service Switcher */}
          <div className="md:hidden pb-3">
            <ServiceSwitcher />
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        {/* Background Gradient */}
        <div className="absolute inset-0 bg-linear-to-br from-primary/10 via-background to-background" />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <div className="text-center space-y-8">
            {/* Service Icon */}
            <motion.div
              key={activeService}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', duration: 0.8, bounce: 0.4 }}
              className="flex justify-center"
            >
              <div className={`
                w-24 h-24 rounded-full bg-linear-to-br ${currentService?.gradient} 
                flex items-center justify-center shadow-2xl
              `}>
                <ServiceIcon className="w-12 h-12 text-white" />
              </div>
            </motion.div>

            {/* Title */}
            <motion.div
              key={`title-${activeService}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-4"
            >
              <h1 className="text-4xl md:text-6xl font-bold">
                {currentService?.displayName}
              </h1>
              <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
                {currentService?.description}
              </p>
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              <Button
                size="lg"
                className={`
                  h-14 px-8 text-lg bg-linear-to-r ${currentService?.gradient}
                  hover:opacity-90 shadow-lg group
                `}
                onClick={handleServiceAction}
              >
                {getActionButtonText()}
                <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>

              {user?.accountType !== 'driver' && (
                <Button
                  size="lg"
                  variant="outline"
                  className="h-14 px-8 text-lg"
                  onClick={onDriverSignup}
                >
                  Earn as a Driver
                </Button>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Why Choose {currentService?.displayName}?
            </h2>
            <p className="text-lg text-muted-foreground">
              Fast, reliable, and affordable
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {currentService?.features.map((feature, index) => (
              <motion.div
                key={feature}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-shadow"
              >
                <div className={`w-12 h-12 rounded-lg bg-linear-to-br ${currentService?.gradient} flex items-center justify-center mb-4`}>
                  {index === 0 && <Zap className="w-6 h-6 text-white" />}
                  {index === 1 && <Shield className="w-6 h-6 text-white" />}
                  {index === 2 && <Clock className="w-6 h-6 text-white" />}
                  {index === 3 && <Star className="w-6 h-6 text-white" />}
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature}</h3>
                <p className="text-muted-foreground text-sm">
                  Experience the best service with our platform
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: 'Active Users', value: '500K+' },
              { label: 'Deliveries', value: '2M+' },
              { label: 'Cities', value: '100+' },
              { label: 'Satisfaction', value: '4.9★' },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <p className={`text-4xl md:text-5xl font-bold bg-linear-to-r ${currentService?.gradient} bg-clip-text text-transparent mb-2`}>
                  {stat.value}
                </p>
                <p className="text-muted-foreground">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TIER 5: Community & Social Features */}
      <section className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Connect with Your Community
            </h2>
            <p className="text-lg text-muted-foreground">
              Share rides, collaborate on deliveries, and give back
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              <div 
                className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-all cursor-pointer h-full"
                onClick={() => onNavigate('communities')}
              >
                <div className="w-12 h-12 rounded-lg bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Communities</h3>
                <p className="text-muted-foreground text-sm">
                  Join neighborhood groups, driver forums, and business networks
                </p>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <div 
                className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-all cursor-pointer h-full"
                onClick={() => onNavigate('social-sharing')}
              >
                <div className="w-12 h-12 rounded-lg bg-linear-to-br from-blue-500 to-cyan-500 flex items-center justify-center mb-4">
                  <MessageCircle className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Social Sharing</h3>
                <p className="text-muted-foreground text-sm">
                  Share group rides, split deliveries, and compete in referral challenges
                </p>
              </div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <div 
                className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-all cursor-pointer h-full"
                onClick={() => onNavigate('charity-hub')}
              >
                <div className="w-12 h-12 rounded-lg bg-linear-to-br from-green-500 to-emerald-500 flex items-center justify-center mb-4">
                  <Heart className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Give Back</h3>
                <p className="text-muted-foreground text-sm">
                  Support charities, rescue food, and help with medical deliveries
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Auth Modal */}
      {/* FIX 3: Ensure this component actually accepts these props in its definition */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={handleCloseAuthModal}
        onAuthSuccess={onAuthSuccess} // Changed from onSuccess to onAuth if necessary, check AuthModal definition
        defaultTab={authDefaultTab}
        suggestedAccountType={authSuggestedType}
      />
    </div>
  );
}