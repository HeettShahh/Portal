import { ComingSoonPage } from './ComingSoonPage';
import { MessageSquare, Mic, Camera, CreditCard, Heart, Utensils, Truck, AlertTriangle } from 'lucide-react';

// Restaurant Menu Page (eats-restaurant)
export function RestaurantMenuPage({ onBack }: { onBack: () => void }) {
  return (
    <ComingSoonPage
      onBack={onBack}
      title="Restaurant Menu"
      description="Browse menu items, customize orders, and add to cart"
      icon={<Utensils className="w-16 h-16 text-white" />}
      features={[
        'Full menu with categories',
        'Item customization',
        'Add to cart functionality',
        'Special instructions',
        'Dietary filters',
        'Real-time pricing',
      ]}
    />
  );
}

// Live Chat Page
export function LiveChatPage({ onBack }: { onBack: () => void }) {
  return (
    <ComingSoonPage
      onBack={onBack}
      title="Live Chat"
      description="Real-time messaging with drivers and support"
      icon={<MessageSquare className="w-16 h-16 text-white" />}
      features={[
        'Real-time messaging',
        'Driver chat during delivery',
        'Support chat 24/7',
        'File sharing',
        'Voice messages',
        'Read receipts',
      ]}
    />
  );
}

// Voice Commands Page
export function VoiceCommandsPage({ onBack }: { onBack: () => void }) {
  return (
    <ComingSoonPage
      onBack={onBack}
      title="Voice Commands"
      description="Control Portal with your voice for hands-free operation"
      icon={<Mic className="w-16 h-16 text-white" />}
      features={[
        'Request deliveries by voice',
        'Check delivery status',
        'Navigate the app',
        'Call driver',
        'Multi-language support',
        'Wake word detection',
      ]}
    />
  );
}

// Photo Verification Page
export function PhotoVerificationPage({ onBack }: { onBack: () => void }) {
  return (
    <ComingSoonPage
      onBack={onBack}
      title="Photo Verification"
      description="Enhanced security with photo proof of delivery and pickup"
      icon={<Camera className="w-16 h-16 text-white" />}
      features={[
        'Photo proof of pickup',
        'Photo proof of delivery',
        'Package condition verification',
        'ID verification',
        'Timestamp and location',
        'Automatic photo capture',
      ]}
    />
  );
}

// Split Payment Page
export function SplitPaymentPage({ onBack }: { onBack: () => void }) {
  return (
    <ComingSoonPage
      onBack={onBack}
      title="Split Payment"
      description="Split delivery costs with friends and family"
      icon={<CreditCard className="w-16 h-16 text-white" />}
      features={[
        'Split by percentage',
        'Split by amount',
        'Equal split',
        'Custom splits',
        'Request payment',
        'Automatic collection',
      ]}
    />
  );
}

// Round-up Donations Page
export function RoundUpDonationsPage({ onBack }: { onBack: () => void }) {
  return (
    <ComingSoonPage
      onBack={onBack}
      title="Round-up Donations"
      description="Round up your deliveries to donate to charity"
      icon={<Heart className="w-16 h-16 text-white" />}
      features={[
        'Automatic round-up to nearest dollar',
        'Choose your favorite charity',
        'Monthly donation reports',
        'Tax receipts',
        'Company matching',
        'Impact tracking',
      ]}
    />
  );
}

// Food Rescue Page
export function FoodRescuePage({ onBack }: { onBack: () => void }) {
  return (
    <ComingSoonPage
      onBack={onBack}
      title="Food Rescue"
      description="Help reduce food waste by delivering surplus food to those in need"
      icon={<Utensils className="w-16 h-16 text-white" />}
      features={[
        'Partner with restaurants',
        'Donate surplus food',
        'Free delivery for donations',
        'Track food saved',
        'Community impact',
        'Volunteer opportunities',
      ]}
    />
  );
}

// Medical Delivery Page
export function MedicalDeliveryPage({ onBack }: { onBack: () => void }) {
  return (
    <ComingSoonPage
      onBack={onBack}
      title="Medical Delivery"
      description="Priority delivery for medical supplies and prescriptions"
      icon={<Truck className="w-16 h-16 text-white" />}
      features={[
        'Prescription delivery',
        'Medical supply transport',
        'Temperature-controlled delivery',
        'Priority routing',
        'HIPAA compliance',
        'Insurance integration',
      ]}
    />
  );
}

// Disaster Relief Page
export function DisasterReliefPage({ onBack }: { onBack: () => void }) {
  return (
    <ComingSoonPage
      onBack={onBack}
      title="Disaster Relief"
      description="Emergency mode for disaster relief and crisis response"
      icon={<AlertTriangle className="w-16 h-16 text-white" />}
      features={[
        'Emergency supply delivery',
        'Free delivery during crises',
        'Volunteer driver network',
        'Priority routing',
        'Coordination with relief orgs',
        'Real-time crisis updates',
      ]}
    />
  );
}
