import { Button } from '../../../components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { DriverTierDisplay } from '../../driver/components/DriverTierDisplay';
import { useDriverProfile } from '../hooks/useDriverProfile';
import { useMultiServiceDriver } from '../hooks/useMultiServiceDriver';

type DriverTiersPageProps = {
  onBack: () => void;
};

export function DriverTiersPage({ onBack }: DriverTiersPageProps) {
  const { profile } = useDriverProfile();
  const { getTotalDeliveries } = useMultiServiceDriver();
  
  const totalDeliveries = getTotalDeliveries();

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
              <h1 className="text-xl font-semibold">Driver Tiers & Benefits</h1>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <DriverTierDisplay totalDeliveries={totalDeliveries} />
        </motion.div>
      </div>
    </div>
  );
}
