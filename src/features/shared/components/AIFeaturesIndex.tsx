// Portal v4.0 - All 12 New Features Index
// This component routes to all v4.0 features

import { PersonalizationHub } from './personalization/PersonalizationHub';
import { PriceComparisonHub } from './price-comparison/PriceComparisonHub';
import { SchedulingHub } from './scheduling/SchedulingHub';
import { SocialHub } from './social/SocialHub';
import { SustainabilityHub } from './sustainability/SustainabilityHub';
import { PackageInsuranceHub } from './PackageInsuranceHub';
import { SafetyCenterHub } from './SafetyCenterHub';
import { MultiStopHub } from './MultiStopHub';
import { FamilyAccountsHub } from './FamilyAccountsHub';
import { AccessibilityHub } from './AccessibilityHub';
import { OfflineModeHub } from './OfflineModeHub';
import { ARFeaturesHub } from './ARFeaturesHub';

interface Props {
  feature: string;
  onBack: () => void;
}

export function AllFeaturesIndex({ feature, onBack }: Props) {
  switch (feature) {
    case 'personalization':
      return <PersonalizationHub onBack={onBack} />;
    case 'price-comparison':
      return <PriceComparisonHub onBack={onBack} />;
    case 'scheduling':
      return <SchedulingHub onBack={onBack} />;
    case 'social-hub':
      return <SocialHub onBack={onBack} />;
    case 'sustainability':
      return <SustainabilityHub onBack={onBack} />;
    case 'package-insurance':
      return <PackageInsuranceHub onBack={onBack} />;
    case 'safety-center':
      return <SafetyCenterHub onBack={onBack} />;
    case 'multi-stop':
      return <MultiStopHub onBack={onBack} />;
    case 'family-accounts':
      return <FamilyAccountsHub onBack={onBack} />;
    case 'accessibility':
      return <AccessibilityHub onBack={onBack} />;
    case 'offline-mode':
      return <OfflineModeHub onBack={onBack} />;
    case 'ar-features':
      return <ARFeaturesHub onBack={onBack} />;
    default:
      return null;
  }
}
