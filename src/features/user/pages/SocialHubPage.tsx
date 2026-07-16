import { SocialHub } from "../../shared/components/social/SocialHub";

export function SocialHubPage({ onBack }: { onBack: () => void }) {
  return <SocialHub onBack={onBack} />;
}
