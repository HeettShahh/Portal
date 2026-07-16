import { SustainabilityHub } from "../../shared/components/sustainability/SustainabilityHub";

export function SustainabilityPage({ onBack }: { onBack: () => void }) {
  return <SustainabilityHub onBack={onBack} />;
}