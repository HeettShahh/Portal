import { PriceComparisonHub } from "../../shared/components/price-comparison/PriceComparisonHub";

export function PriceComparisonPage({ onBack }: { onBack: () => void }) {
  return <PriceComparisonHub onBack={onBack} />;
}
