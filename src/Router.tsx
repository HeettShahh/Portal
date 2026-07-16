import { memo } from 'react';
import type { ReactNode } from 'react';
import type { Page, DeliveryRequest, DeliveryStatus, User } from './types';
import { LandingPage } from './pages/LandingPage';
import { PackageRequestForm } from './features/user/components/PackageRequestForm';
import { DriverMatching } from './features/user/components/DriverMatching';
import { TrackingMap } from './TrackingMap';
import { DeliveryConfirmation } from './features/user/components/DeliveryConfirmation';
import { DriverSignup } from './features/driver/components/DriverSignup';
import { OffersDeals } from './features/user/components/OffersDeals';
import { AboutPage } from './pages/public/AboutPage';
import { CareersPage } from './pages/public/CareersPage';
import { PressPage } from './pages/public/PressPage';
import { HelpPage } from './pages/public/HelpPage';
import { SafetyPage } from './pages/public/SafetyPage';
import { ContactPage } from './pages/public/ContactPage';
import { TermsPage } from './pages/public/TermsPage';
import { PrivacyPage } from './pages/public/PrivacyPage';
import { InsurancePage } from './pages/public/InsurancePageNew';
import { SettingsPage } from './features/user/pages/SettingsPage';
import { SavedAddressesPage } from './features/user/pages/SavedAddressesPage';
import { PaymentMethodsPage } from './features/user/pages/PaymentMethodsPage';
import { OrderHistoryPage } from './features/user/pages/OrderHistoryPage';
import { NotificationsPage } from './features/user/pages/NotificationsPage';
import { ProfilePage } from './features/user/pages/ProfilePage';
import { WalletPage } from './features/user/pages/WalletPage';
import { ReferralPage } from './features/user/pages/ReferralPage';
import { MessagingPage } from './features/user/pages/MessagingPage';
import { DriverDashboard } from './features/driver/pages/DriverDashboard';
import { ScheduledDeliveriesPage } from './features/user/pages/ScheduledDeliveriesPage';
import { LeaderboardPage } from './features/shared/pages/LeaderboardPage';
import { DriverServicesPage } from './pages/DriverServicesPage';
import { DriverTiersPage } from './pages/DriverTiersPage';
import { DriverQuestsPage } from './pages/DriverQuestsPage';
import { SmartFeaturesPage } from './features/user/pages/SmartFeaturesPage';
import { DriverSmartFeaturesPage } from './pages/DriverSmartFeaturesPage';
// TIER 5: Social & Community Features
import { CommunitiesPage } from './features/shared/pages/CommunitiesPage';
import { DriverForumsPage } from './pages/DriverForumsPage';
import { CarpoolMatchingPage } from './pages/CarpoolMatchingPage';
import { BusinessNetworkPage } from './pages/BusinessNetworkPage';
import { CommunityDetailPage } from './features/shared/pages/CommunityDetailPage';
import { SocialSharingPage } from './features/user/pages/SocialSharingPage';
import { GroupRidesPage } from './pages/GroupRidesPage';
import { CollaborativeDeliveryPage } from './pages/CollaborativeDeliveryPage';
import { ReferralCompetitionPage } from './features/user/pages/ReferralCompetitionPage';
import { CharityHubPage } from './pages/CharityHubPage';
// TIER 6: Advanced Features
import { AIInsights } from './features/AllInsights';
import { AnalyticsDashboard } from './features/AnalyticsDashboard';

type RouterProps = {
  currentPage: Page;
  deliveryRequest: DeliveryRequest | null;
  deliveryStatus: DeliveryStatus;
  onNavigate: (page: Page) => void;
  onStartRequest: () => void;
  onDriverSignup: () => void;
  onSubmitRequest: (request: DeliveryRequest) => void;
  onDriverMatched: () => void;
  onDeliveryComplete: () => void;
  onStartNew: () => void;
  onLogout: () => void;
  showAuthModal: boolean;
  onCloseAuthModal: () => void;
  onAuthSuccess: (userData: { email: string; name: string }) => void;
  user?: User | null;
};

// Simple page components configuration
const pageComponents: Record<Page, (props: any) => ReactNode | null> = {
  landing: (props) => <LandingPage {...props} />,
  request: (props) => <PackageRequestForm onSubmit={props.onSubmitRequest} onBack={props.onBack} />,
  'package-request': (props) => <PackageRequestForm onSubmit={props.onSubmitRequest} onBack={props.onBack} />,
  'ride-request': (props) => <PackageRequestForm onSubmit={props.onSubmitRequest} onBack={props.onBack} />,
  'food-order': (props) => <LandingPage {...props} />,
  'eats-browse': (props) => <LandingPage {...props} />,
  'eats-restaurant': (props) => <LandingPage {...props} />,
  matching: (props) => props.deliveryRequest ? (
    <DriverMatching request={props.deliveryRequest} onDriverFound={props.onDriverMatched || props.onDriverFound} />
  ) : null,
  'driver-matching': (props) => props.deliveryRequest ? (
    <DriverMatching request={props.deliveryRequest} onDriverFound={props.onDriverMatched || props.onDriverFound} />
  ) : null,
  tracking: (props) => props.deliveryRequest ? (
    <TrackingMap request={props.deliveryRequest} onDeliveryComplete={props.onDeliveryComplete} />
  ) : null,
  confirmed: (props) => props.deliveryRequest ? (
    <DeliveryConfirmation request={props.deliveryRequest} onStartNew={props.onStartNew} />
  ) : null,
  'delivery-confirmation': (props) => props.deliveryRequest ? (
    <DeliveryConfirmation request={props.deliveryRequest} onStartNew={props.onStartNew} />
  ) : null,
  'driver-signup': (props) => <DriverSignup onBack={props.onBack} onComplete={() => props.onNavigate('driver-dashboard')} />,
  offers: (props) => <OffersDeals onBack={props.onBack} />,
  about: (props) => <AboutPage onBack={props.onBack} onNavigate={props.onNavigate} />,
  careers: (props) => <CareersPage onBack={props.onBack} onNavigate={props.onNavigate} />,
  press: (props) => <PressPage onBack={props.onBack} onNavigate={props.onNavigate} />,
  help: (props) => <HelpPage onBack={props.onBack} onNavigate={props.onNavigate} />,
  safety: (props) => <SafetyPage onBack={props.onBack} onNavigate={props.onNavigate} />,
  contact: (props) => <ContactPage onBack={props.onBack} onNavigate={props.onNavigate} />,
  terms: (props) => <TermsPage onBack={props.onBack} onNavigate={props.onNavigate} />,
  privacy: (props) => <PrivacyPage onBack={props.onBack} onNavigate={props.onNavigate} />,
  insurance: (props) => <InsurancePage onBack={props.onBack} onNavigate={props.onNavigate} />,
  settings: (props) => <SettingsPage onBack={props.onBack} user={props.user} onLogout={props.onLogout} onNavigate={props.onNavigate} />,
  'saved-addresses': (props) => <SavedAddressesPage onBack={props.onBack} />,
  'payment-methods': (props) => <PaymentMethodsPage onBack={props.onBack} />,
  'order-history': (props) => <OrderHistoryPage onBack={props.onBack} onNavigate={props.onNavigate} />,
  notifications: (props) => <NotificationsPage onBack={props.onBack} />,
  'notification-hub': (props) => <NotificationsPage onBack={props.onBack} />,
  profile: (props) => <ProfilePage onBack={props.onBack} />,
  wallet: (props) => <WalletPage onBack={props.onBack} />,
  referrals: (props) => <ReferralPage onBack={props.onBack} />,
  messages: (props) => <MessagingPage onBack={props.onBack} />,
  messaging: (props) => <MessagingPage onBack={props.onBack} />,
  'driver-landing': (props) => <LandingPage {...props} />,
  'driver-dashboard': (props) => <DriverDashboard onBack={props.onBack} onNavigate={props.onNavigate} />,
  'driver-jobs': (props) => <DriverDashboard onBack={props.onBack} onNavigate={props.onNavigate} />,
  'driver-active-deliveries': (props) => <DriverDashboard onBack={props.onBack} onNavigate={props.onNavigate} />,
  'driver-earnings': (props) => <DriverDashboard onBack={props.onBack} onNavigate={props.onNavigate} />,
  'driver-schedule': (props) => <DriverDashboard onBack={props.onBack} onNavigate={props.onNavigate} />,
  'driver-stats': (props) => <DriverDashboard onBack={props.onBack} onNavigate={props.onNavigate} />,
  'driver-vehicle': (props) => <DriverDashboard onBack={props.onBack} onNavigate={props.onNavigate} />,
  'driver-profile': (props) => <DriverDashboard onBack={props.onBack} onNavigate={props.onNavigate} />,
  'driver-settings': (props) => <DriverDashboard onBack={props.onBack} onNavigate={props.onNavigate} />,
  'driver-messages': (props) => <DriverDashboard onBack={props.onBack} onNavigate={props.onNavigate} />,
  'driver-messaging': (props) => <DriverDashboard onBack={props.onBack} onNavigate={props.onNavigate} />,
  'driver-notifications': (props) => <DriverDashboard onBack={props.onBack} onNavigate={props.onNavigate} />,
  'scheduled-deliveries': (props) => <ScheduledDeliveriesPage onBack={props.onBack} />,
  leaderboard: (props) => <LeaderboardPage onBack={props.onBack} />,
  'driver-services': (props) => <DriverServicesPage onBack={props.onBack} />,
  'driver-tiers': (props) => <DriverTiersPage onBack={props.onBack} />,
  'driver-quests': (props) => <DriverQuestsPage onBack={props.onBack} />,
  'smart-features': (props) => <SmartFeaturesPage onBack={props.onBack} />,
  'driver-smart': (props) => <DriverSmartFeaturesPage onBack={props.onBack} />,
  subscriptions: (props) => <LandingPage {...props} />,
  subscription: (props) => <LandingPage {...props} />,
  // TIER 5: Social & Community Features
  communities: (props) => <CommunitiesPage onBack={props.onBack} onNavigate={props.onNavigate} />,
  'driver-forums': (props) => <DriverForumsPage onBack={props.onBack} onNavigate={props.onNavigate} />,
  carpool: (props) => <CarpoolMatchingPage onBack={props.onBack} onNavigate={props.onNavigate} />,
  'carpool-matching': (props) => <CarpoolMatchingPage onBack={props.onBack} onNavigate={props.onNavigate} />,
  'business-network': (props) => <BusinessNetworkPage onBack={props.onBack} onNavigate={props.onNavigate} />,
  'community-detail': (props) => <CommunityDetailPage onBack={props.onBack} onNavigate={props.onNavigate} />,
  'social-sharing': (props) => <SocialSharingPage onBack={props.onBack} onNavigate={props.onNavigate} />,
  'group-rides': (props) => <GroupRidesPage onBack={props.onBack} onNavigate={props.onNavigate} />,
  'collaborative-delivery': (props) => <CollaborativeDeliveryPage onBack={props.onBack} onNavigate={props.onNavigate} />,
  'referral-competition': (props) => <ReferralCompetitionPage onBack={props.onBack} onNavigate={props.onNavigate} />,
  'charity-hub': (props) => <CharityHubPage onBack={props.onBack} onNavigate={props.onNavigate} />,
  // Charity program detail pages
  'round-up-donations': (props) => <CharityHubPage onBack={props.onBack} onNavigate={props.onNavigate} />,
  'food-rescue': (props) => <CharityHubPage onBack={props.onBack} onNavigate={props.onNavigate} />,
  'medical-delivery': (props) => <CharityHubPage onBack={props.onBack} onNavigate={props.onNavigate} />,
  'disaster-relief': (props) => <CharityHubPage onBack={props.onBack} onNavigate={props.onNavigate} />,
  // TIER 6: Advanced Features
  'advanced-features': (props) => <LandingPage {...props} />,
  'live-chat': (props) => <MessagingPage onBack={props.onBack} />,
  gamification: (props) => <LeaderboardPage onBack={props.onBack} />,
  'heat-map': (props) => <DriverDashboard onBack={props.onBack} onNavigate={props.onNavigate} />,
  'voice-commands': (props) => <SettingsPage onBack={props.onBack} user={props.user} onLogout={props.onLogout} onNavigate={props.onNavigate} />,
  'photo-verification': (props) => <SettingsPage onBack={props.onBack} user={props.user} onLogout={props.onLogout} onNavigate={props.onNavigate} />,
  'split-payment': (props) => <PaymentMethodsPage onBack={props.onBack} />,
  'ai-insights': (props) => <AIInsights userType={props.user?.accountType || 'user'} />,
  'analytics-dashboard': (props) => <AnalyticsDashboard userType={props.user?.accountType || 'user'} />,
};

export const Router = memo(function Router({
  currentPage,
  deliveryRequest,
  onNavigate,
  onStartRequest,
  onDriverSignup,
  onSubmitRequest,
  onDriverMatched,
  onDeliveryComplete,
  onStartNew,
  onLogout,
  showAuthModal,
  onCloseAuthModal,
  onAuthSuccess,
  user,
}: RouterProps) {
  const onBack = () => onNavigate('landing');

  const props = {
    deliveryRequest,
    onNavigate,
    onStartRequest,
    onDriverSignup,
    onSubmitRequest,
    onDriverMatched,
    onDeliveryComplete,
    onStartNew,
    onBack,
    onLogout,
    showAuthModal,
    onCloseAuthModal,
    onAuthSuccess,
    onOffersClick: () => onNavigate('offers'),
    user: user || null,
  };

  const PageComponent = pageComponents[currentPage];
  return PageComponent ? PageComponent(props) : null;
});