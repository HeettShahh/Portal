import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Switch } from '../../../components/ui/switch';
import { Button } from '../../../components/ui/button';
import { Separator } from '../../../components/ui/separator';
import { Progress } from '../../../components/ui/progress';
import { useMultiServiceDriver } from '../hooks/useMultiServiceDriver';
import { Package, Car, UtensilsCrossed, Star, DollarSign, TrendingUp, Award } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import type { ServiceType } from '../../../types/driver-tier3';

type ServicePreferencesPanelProps = {
  onClose?: () => void;
};

export function ServicePreferencesPanel({ onClose }: ServicePreferencesPanelProps) {
  const {
    preferences,
    earnings,
    toggleService,
    getEnabledServices,
    getServiceLabel,
    getServiceColor,
    isMultiServicePro,
    getServiceStats,
  } = useMultiServiceDriver();

  const serviceIcons = {
    packages: Package,
    rides: Car,
    food: UtensilsCrossed,
  };

  const handleToggleService = (service: ServiceType) => {
    const enabledServices = getEnabledServices();
    
    // Don't allow disabling if it's the only enabled service
    if (enabledServices.length === 1 && preferences[service].enabled) {
      toast.error('You must have at least one service enabled');
      return;
    }

    toggleService(service);
    const newStatus = !preferences[service].enabled;
    toast.success(
      newStatus
        ? `${getServiceLabel(service)} enabled`
        : `${getServiceLabel(service)} disabled`
    );
  };

  const services: ServiceType[] = ['packages', 'rides', 'food'];

  return (
    <div className="space-y-6">
      {/* Multi-Service Pro Badge */}
      {isMultiServicePro() && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-linear-to-r from-purple-600 to-pink-600 rounded-lg p-4 text-white"
        >
          <div className="flex items-center gap-3">
            <Award className="w-8 h-8" />
            <div>
              <h3 className="font-semibold">Multi-Service Pro</h3>
              <p className="text-sm text-purple-100">
                You're offering all three services! Earn 10% bonus on all deliveries.
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Service Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {services.map((service, index) => {
          const Icon = serviceIcons[service];
          const stats = getServiceStats(service);
          const enabled = stats.enabled;

          return (
            <motion.div
              key={service}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className={enabled ? 'border-2 border-primary' : 'opacity-60'}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className={`w-12 h-12 rounded-lg bg-linear-to-br ${getServiceColor(service)} flex items-center justify-center text-white`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <Switch
                      checked={enabled}
                      onCheckedChange={() => handleToggleService(service)}
                    />
                  </div>
                  <CardTitle className="mt-4">{getServiceLabel(service)}</CardTitle>
                  <CardDescription>
                    {enabled ? 'Currently accepting requests' : 'Not accepting requests'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {enabled ? (
                    <div className="space-y-3">
                      {/* Rating */}
                      <div>
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className="text-muted-foreground">Rating</span>
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-600 fill-yellow-600" />
                            <span className="font-semibold">{stats.rating.toFixed(1)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Total Deliveries/Rides */}
                      <div>
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className="text-muted-foreground">Total</span>
                          <span className="font-semibold">{stats.deliveries}</span>
                        </div>
                      </div>

                      <Separator />

                      {/* Earnings */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Today</span>
                          <span className="font-semibold text-green-600">
                            ${stats.earnings.today.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">This Week</span>
                          <span className="font-semibold">
                            ${stats.earnings.week.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Total</span>
                          <span className="font-semibold">
                            ${stats.earnings.total.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-sm text-muted-foreground mb-3">
                        Enable this service to start accepting requests
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleService(service)}
                      >
                        Enable Service
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Service Requirements */}
      <Card>
        <CardHeader>
          <CardTitle>Service Requirements</CardTitle>
          <CardDescription>
            Vehicle and equipment requirements for each service
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Package Specialist */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Package className="w-4 h-4 text-blue-600" />
                <h4 className="font-semibold">Package Specialist</h4>
              </div>
              <ul className="text-sm text-muted-foreground space-y-1 ml-6">
                <li>• Any vehicle type (bicycle, motorcycle, car, van)</li>
                <li>• Insulated bag recommended for fragile items</li>
                <li>• Valid driver's license (for motorized vehicles)</li>
              </ul>
            </div>

            <Separator />

            {/* Ride Specialist */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Car className="w-4 h-4 text-green-600" />
                <h4 className="font-semibold">Ride Specialist</h4>
              </div>
              <ul className="text-sm text-muted-foreground space-y-1 ml-6">
                <li>• 4-door vehicle required</li>
                <li>• Vehicle must be 2015 or newer</li>
                <li>• Minimum 4 passenger seats</li>
                <li>• Valid driver's license and insurance</li>
                <li>• Background check required</li>
              </ul>
            </div>

            <Separator />

            {/* Food Courier */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <UtensilsCrossed className="w-4 h-4 text-orange-600" />
                <h4 className="font-semibold">Food Courier</h4>
              </div>
              <ul className="text-sm text-muted-foreground space-y-1 ml-6">
                <li>• Any vehicle type</li>
                <li>• Insulated food delivery bag required</li>
                <li>• Temperature control bag for hot/cold items</li>
                <li>• Food handler's permit (in some cities)</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tips for Multi-Service */}
      <Card className="bg-linear-to-br from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 border-blue-200 dark:border-blue-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            Maximize Your Earnings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="text-sm space-y-2">
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-bold">•</span>
              <span>
                <strong>Enable multiple services</strong> to receive more delivery opportunities
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-bold">•</span>
              <span>
                <strong>Multi-Service Pro</strong> drivers earn 10% bonus on all deliveries
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-bold">•</span>
              <span>
                <strong>Switch services</strong> based on demand to stay busy during slow hours
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600 font-bold">•</span>
              <span>
                <strong>Maintain high ratings</strong> in each service for priority job assignments
              </span>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
