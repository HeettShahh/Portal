import { PersonalizationHub } from "../components/personalization/PersonalizationHub";

export function PersonalizationPage({ onBack }: { onBack: () => void }) {
  return <PersonalizationHub onBack={onBack} />;
}
