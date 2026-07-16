import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  CheckCircle,
  Edit,
  MapPin,
  Navigation,
  Package,
  Plus,
  Repeat,
  Trash2,
  User,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { AnimatedSection } from '../../../components/common/AnimatedSection';
import { Alert, AlertDescription } from '../../../components/ui/alert';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../../components/ui/dialog';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select';
import { Separator } from '../../../components/ui/separator';
import { Switch } from '../../../components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { Textarea } from '../../../components/ui/textarea';
import { GoogleAddressInput } from '../../shared/components/GoogleAddressInput'; // Adjust path if needed
import { useScheduledDeliveries } from '../hooks/useScheduledDeliveries';

type ScheduledDeliveriesPageProps = {
  onBack: () => void;
};

export function ScheduledDeliveriesPage({ onBack }: ScheduledDeliveriesPageProps) {
  const {
    scheduledDeliveries,
    addScheduledDelivery,
    updateScheduledDelivery,
    cancelScheduledDelivery,
    deleteScheduledDelivery,
    getUpcomingDeliveries,
    getPastDeliveries,
    getRecurringDeliveries,
    getStatusColor,
    getStatusLabel,
    getRecurringLabel,
    formatDateTime,
  } = useScheduledDeliveries();

  const [showNewDialog, setShowNewDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingDelivery, setEditingDelivery] = useState<string | null>(null);

  // Form state
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [packageSize, setPackageSize] = useState<'small' | 'medium' | 'large'>('small');
  const [packageDescription, setPackageDescription] = useState('');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurringPattern, setRecurringPattern] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [recurringDays, setRecurringDays] = useState<number[]>([]);
  const [recurringEndDate, setRecurringEndDate] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const upcomingDeliveries = getUpcomingDeliveries();
  const pastDeliveries = getPastDeliveries();
  const recurringDeliveries = getRecurringDeliveries();

  // Form State
  const [pickup, setPickup] = useState({ address: '', lat: 0, lng: 0 });
  const [dropoff, setDropoff] = useState({ address: '', lat: 0, lng: 0 });
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [desc, setDesc] = useState('');

  // --- Form State ---
  const [pickupAddress, setPickupAddress] = useState('');
  const [pickupLat, setPickupLat] = useState(0);
  const [pickupLng, setPickupLng] = useState(0);

  const [dropoffAddress, setDropoffAddress] = useState('');
  const [dropoffLat, setDropoffLat] = useState(0);
  const [dropoffLng, setDropoffLng] = useState(0);

  const handleCreateScheduledDelivery = async () => {
    if (!pickupAddress || !dropoffAddress || !scheduledDate || !scheduledTime) {
      toast.error('Please fill in all required fields');
      return;
    }
    const basePrices = { small: 10, medium: 15, large: 20 };
    const estimatedPrice = basePrices[packageSize] + Math.random() * 10;

    await addScheduledDelivery({
      pickupAddress,
      pickupLat, // ✅ Passing Lat/Lng
      pickupLng,
      dropoffAddress,
      dropoffLat, // ✅ Passing Lat/Lng
      dropoffLng,
      scheduledDate,
      scheduledTime,
      packageSize,
      packageDescription,
      specialInstructions: specialInstructions || undefined,
      recurring: isRecurring,
      recurringPattern: isRecurring ? recurringPattern : undefined,
      recurringDays: isRecurring && recurringPattern === 'weekly' ? recurringDays : undefined,
      recurringEndDate: isRecurring && recurringEndDate ? recurringEndDate : undefined,
      estimatedPrice,
    });
    toast.success('Delivery scheduled successfully!');
    resetForm();
    setShowNewDialog(false);
  };

  const resetForm = () => {
    setPickupAddress('');
    setPickupLat(0);
    setPickupLng(0);
    setDropoffAddress('');
    setDropoffLat(0);
    setDropoffLng(0);
    setScheduledDate('');
    setScheduledTime('');
    setPackageSize('small');
    setPackageDescription('');
    setSpecialInstructions('');
    setIsRecurring(false);
    setRecurringDays([]);
    setRecurringEndDate('');
  };

  const handleCancelDelivery = (id: string) => {
    cancelScheduledDelivery(id);
    toast.success('Delivery cancelled');
  };

  const handleDeleteDelivery = (id: string) => {
    deleteScheduledDelivery(id);
    toast.success('Delivery deleted');
  };
  
  const handleEditDelivery = (delivery: any) => {
    setEditingDelivery(delivery.id);
    setPickupAddress(delivery.pickupAddress);
    setPickupLat(delivery.pickupLat || 0);
    setPickupLng(delivery.pickupLng || 0);

    setDropoffAddress(delivery.dropoffAddress);
    setDropoffLat(delivery.dropoffLat || 0);
    setDropoffLng(delivery.dropoffLng || 0);

    setPackageDescription(delivery.packageDescription);
    setSpecialInstructions(delivery.specialInstructions || '');
    setPackageSize(delivery.packageSize);
    
    setScheduledDate(delivery.scheduledDate);
    setScheduledTime(delivery.scheduledTime);
    
    setIsRecurring(delivery.recurring || false);
    setRecurringPattern(delivery.recurringPattern || 'weekly');
    setRecurringDays(delivery.recurringDays || []);
    setRecurringEndDate(delivery.recurringEndDate || '');

    setShowEditDialog(true);
    toast.info('Edit delivery details below');
  };
  
  const handleUpdateDelivery = () => {
    if (!editingDelivery) return;
    
    const partialUpdate = {
      pickupAddress,
      pickupLat,
      pickupLng,
      dropoffAddress,
      dropoffLat,
      dropoffLng,
      scheduledDate,
      scheduledTime,
      packageSize,
      packageDescription,
      specialInstructions: specialInstructions || undefined,
    };
    
    updateScheduledDelivery(editingDelivery, partialUpdate);
    toast.success('Delivery updated successfully!');
    setShowEditDialog(false);
    setEditingDelivery(null);
    resetForm();
  };

  const toggleRecurringDay = (day: number) => {
    setRecurringDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="min-h-screen bg-background">
      <style>{`
        .pac-container {
          z-index: 10000 !important;
        }
      `}</style>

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
              <h1 className="text-xl">Scheduled Deliveries</h1>
            </div>
            <Button onClick={() => setShowNewDialog(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Schedule New
            </Button>
          </div>
        </div>
      </motion.nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatedSection>
          {/* Stats */}
          <div className="grid gap-4 md:grid-cols-3 mb-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Upcoming</p>
                      <p className="text-2xl">{upcomingDeliveries.length}</p>
                    </div>
                    <CalendarIcon className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Recurring</p>
                      <p className="text-2xl">{recurringDeliveries.length}</p>
                    </div>
                    <Repeat className="w-8 h-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Completed</p>
                      <p className="text-2xl">{pastDeliveries.filter(d => d.status === 'completed').length}</p>
                    </div>
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Deliveries Tabs */}
          <Tabs defaultValue="upcoming">
            <TabsList className="grid w-full md:w-[600px] grid-cols-3">
              <TabsTrigger value="upcoming">
                Upcoming ({upcomingDeliveries.length})
              </TabsTrigger>
              <TabsTrigger value="recurring">
                Recurring ({recurringDeliveries.length})
              </TabsTrigger>
              <TabsTrigger value="past">
                Past ({pastDeliveries.length})
              </TabsTrigger>
            </TabsList>

            {/* Upcoming Deliveries */}
            <TabsContent value="upcoming">
              <Card>
                <CardHeader>
                  <CardTitle>Upcoming Deliveries</CardTitle>
                  <CardDescription>Your scheduled deliveries in chronological order</CardDescription>
                </CardHeader>
                <CardContent>
                  {upcomingDeliveries.length === 0 ? (
                    <div className="text-center py-12">
                      <CalendarIcon className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground mb-4">No upcoming scheduled deliveries</p>
                      <Button onClick={() => setShowNewDialog(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Schedule a Delivery
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <AnimatePresence>
                        {upcomingDeliveries.map((delivery, index) => (
                          <motion.div
                            key={delivery.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            transition={{ delay: index * 0.05 }}
                          >
                            <Card className="hover:shadow-md transition-shadow">
                              <CardContent className="p-4">
                                <div className="flex items-start justify-between mb-3">
                                  <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white">
                                      <CalendarIcon className="w-6 h-6" />
                                    </div>
                                    <div>
                                      <div className="flex items-center gap-2 mb-1">
                                        <p className="text-sm">
                                          {formatDateTime(delivery.scheduledDate, delivery.scheduledTime)}
                                        </p>
                                        <Badge className={getStatusColor(delivery.status)}>
                                          {getStatusLabel(delivery.status)}
                                        </Badge>
                                      </div>
                                      {delivery.recurring && (
                                        <Badge variant="outline" className="text-xs">
                                          <Repeat className="w-3 h-3 mr-1" />
                                          {getRecurringLabel(delivery)}
                                        </Badge>
                                      )}
                                    </div>
                                  </div>
                                  <p className="text-lg text-green-600">
                                    ${delivery.estimatedPrice.toFixed(2)}
                                  </p>
                                </div>
                                <div className="space-y-2 mb-3">
                                  <div className="flex items-start gap-2">
                                    <MapPin className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                    <div className="flex-1 min-w-0">
                                      <p className="text-xs text-muted-foreground">Pickup</p>
                                      <p className="text-sm truncate">{delivery.pickupAddress}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-start gap-2">
                                    <Navigation className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                                    <div className="flex-1 min-w-0">
                                      <p className="text-xs text-muted-foreground">Dropoff</p>
                                      <p className="text-sm truncate">{delivery.dropoffAddress}</p>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                                  <span className="flex items-center gap-1">
                                    <Package className="w-3 h-3" />
                                    {delivery.packageSize} - {delivery.packageDescription}
                                  </span>
                                </div>
                                {delivery.driverName && (
                                  <div className="bg-green-50 dark:bg-green-900/20 p-2 rounded text-xs mb-3 flex items-center gap-2">
                                    <User className="w-3 h-3 text-green-600" />
                                    <span>Driver assigned: {delivery.driverName}</span>
                                  </div>
                                )}
                                <div className="flex gap-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleEditDelivery(delivery)}
                                  >
                                    <Edit className="w-4 h-4 mr-2" />
                                    Edit
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleCancelDelivery(delivery.id)}
                                    className="text-red-600"
                                  >
                                    <XCircle className="w-4 h-4 mr-2" />
                                    Cancel
                                  </Button>
                                </div>
                              </CardContent>
                            </Card>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Recurring Deliveries */}
            <TabsContent value="recurring">
              <Card>
                <CardHeader>
                  <CardTitle>Recurring Deliveries</CardTitle>
                  <CardDescription>Manage your recurring delivery schedules</CardDescription>
                </CardHeader>
                <CardContent>
                  {recurringDeliveries.length === 0 ? (
                    <div className="text-center py-12">
                      <Repeat className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground mb-4">No recurring deliveries set up</p>
                      <Button onClick={() => setShowNewDialog(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Create Recurring Delivery
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {recurringDeliveries.map((delivery) => (
                        <Card key={delivery.id}>
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <Badge variant="outline" className="mb-2">
                                  <Repeat className="w-3 h-3 mr-1" />
                                  {getRecurringLabel(delivery)}
                                </Badge>
                                <p className="text-sm text-muted-foreground">
                                  Next: {formatDateTime(delivery.scheduledDate, delivery.scheduledTime)}
                                </p>
                                {delivery.recurringEndDate && (
                                  <p className="text-xs text-muted-foreground mt-1">
                                    Until: {new Date(delivery.recurringEndDate).toLocaleDateString()}
                                  </p>
                                )}
                              </div>
                              <p className="text-lg text-green-600">
                                ${delivery.estimatedPrice.toFixed(2)}
                              </p>
                            </div>
                            <div className="space-y-2 mb-3">
                              <div className="flex items-start gap-2">
                                <MapPin className="w-4 h-4 text-blue-600 mt-0.5" />
                                <div>
                                  <p className="text-xs text-muted-foreground">Route</p>
                                  <p className="text-sm">
                                    {delivery.pickupAddress} → {delivery.dropoffAddress}
                                  </p>
                                </div>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button variant="outline" size="sm" onClick={() => handleEditDelivery(delivery)}>
                                <Edit className="w-4 h-4 mr-2" />
                                Edit Schedule
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDeleteDelivery(delivery.id)}
                                className="text-red-600"
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Past Deliveries */}
            <TabsContent value="past">
              <Card>
                <CardHeader>
                  <CardTitle>Past Deliveries</CardTitle>
                  <CardDescription>Your delivery history</CardDescription>
                </CardHeader>
                <CardContent>
                  {pastDeliveries.length === 0 ? (
                    <div className="text-center py-12">
                      <Package className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">No past deliveries</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {pastDeliveries.map((delivery) => (
                        <Card key={delivery.id} className="opacity-75">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <p className="text-sm">
                                  {formatDateTime(delivery.scheduledDate, delivery.scheduledTime)}
                                </p>
                                <Badge className={getStatusColor(delivery.status)}>
                                  {getStatusLabel(delivery.status)}
                                </Badge>
                              </div>
                              <p className="text-sm text-green-600">
                                ${delivery.estimatedPrice.toFixed(2)}
                              </p>
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {delivery.pickupAddress} → {delivery.dropoffAddress}
                            </div>
                            {delivery.orderId && (
                              <p className="text-xs text-muted-foreground mt-2">
                                Order ID: {delivery.orderId}
                              </p>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </AnimatedSection>
      </div>

      {/* New Scheduled Delivery Dialog */}
      <Dialog open={showNewDialog} onOpenChange={setShowNewDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Schedule New Delivery</DialogTitle>
            <DialogDescription>Plan your delivery in advance</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Pickup Address */}
            <div className="space-y-2">
              <Label htmlFor="pickup-address">Pickup Address *</Label>
              <GoogleAddressInput
                id="pickup-address"
                name="pickup-address"
                placeholder="Search pickup location..."
                defaultValue={pickupAddress}
                onAddressSelect={(result) => setPickupAddress(result.address)}
                onInputChange={(val) => setPickupAddress(val)}
              />
            </div>
            {/* Dropoff Address with Google Autocomplete */}
            <div className="space-y-2">
              <Label htmlFor="dropoff-address">Dropoff Address *</Label>
              <GoogleAddressInput
                id="dropoff-address"     // <--- UNIQUE ID
                name="dropoff-address"
                placeholder="Search destination..."
                defaultValue={dropoffAddress}
                onAddressSelect={(result) => setDropoffAddress(result.address)}
                onInputChange={(val) => setDropoffAddress(val)}
              />
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date">Date *</Label>
                <Input
                  id="date"
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="time">Time *</Label>
                <Input
                  id="time"
                  type="time"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="package-size">Package Size</Label>
              <Select value={packageSize} onValueChange={(value: any) => setPackageSize(value)}>
                <SelectTrigger id="package-size">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">Small (up to 5 lbs)</SelectItem>
                  <SelectItem value="medium">Medium (5-20 lbs)</SelectItem>
                  <SelectItem value="large">Large (20+ lbs)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Package Description</Label>
              <Input
                id="description"
                value={packageDescription}
                onChange={(e) => setPackageDescription(e.target.value)}
                placeholder="e.g., Documents, Electronics, etc."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="instructions">Special Instructions (Optional)</Label>
              <Textarea
                id="instructions"
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="Any special handling or delivery instructions"
                rows={3}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label>Make this delivery recurring</Label>
                <p className="text-sm text-muted-foreground">
                  Set up automatic scheduling for regular deliveries
                </p>
              </div>
              <Switch checked={isRecurring} onCheckedChange={setIsRecurring} />
            </div>
            {isRecurring && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="recurring-pattern">Recurring Pattern</Label>
                  <Select
                    value={recurringPattern}
                    onValueChange={(value: any) => setRecurringPattern(value)}
                  >
                    <SelectTrigger id="recurring-pattern">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="monthly">Monthly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {recurringPattern === 'weekly' && (
                  <div className="space-y-2">
                    <Label>Select Days</Label>
                    <div className="flex gap-2">
                      {weekDays.map((day, index) => (
                        <Button
                          key={index}
                          variant={recurringDays.includes(index) ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => toggleRecurringDay(index)}
                        >
                          {day}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="end-date">End Date (Optional)</Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={recurringEndDate}
                    onChange={(e) => setRecurringEndDate(e.target.value)}
                    min={scheduledDate}
                  />
                </div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { resetForm(); setShowNewDialog(false); }}>
              Cancel
            </Button>
            <Button onClick={handleCreateScheduledDelivery}>
              <CalendarIcon className="w-4 h-4 mr-2" />
              Schedule Delivery
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Edit Scheduled Delivery Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Delivery</DialogTitle>
            <DialogDescription>Update your delivery details</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Pickup Address */}
            <div className="space-y-2">
              <Label htmlFor="edit-pickup-address">Pickup Address *</Label>
              <GoogleAddressInput
                id ="edit-pickup-address"
                placeholder="Search pickup location..."
                defaultValue={pickupAddress}
                onAddressSelect={(result) => setPickupAddress(result.address)}
                onInputChange={(val) => setPickupAddress(val)}
                skipMaps={true}
              />
            </div>
            {/* Dropoff Address */}
            <div className="space-y-2">
              <Label htmlFor="edit-dropoff-address">Dropoff Address *</Label>
              <GoogleAddressInput
                id = "edit-dropoff-address"
                placeholder="Search destination..."
                defaultValue={dropoffAddress}
                onAddressSelect={(result) => setDropoffAddress(result.address)}
                onInputChange={(val) => setDropoffAddress(val)}
                skipMaps={true}
              />
            </div>
            <Separator />
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-date">Date *</Label>
                <Input
                  id="edit-date"
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-time">Time *</Label>
                <Input
                  id="edit-time"
                  type="time"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-package-size">Package Size</Label>
              <Select value={packageSize} onValueChange={(value: any) => setPackageSize(value)}>
                <SelectTrigger id="edit-package-size">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">Small (up to 5 lbs)</SelectItem>
                  <SelectItem value="medium">Medium (5-20 lbs)</SelectItem>
                  <SelectItem value="large">Large (20+ lbs)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Package Description</Label>
              <Input
                id="edit-description"
                value={packageDescription}
                onChange={(e) => setPackageDescription(e.target.value)}
                placeholder="e.g., Documents, Electronics, etc."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-instructions">Special Instructions (Optional)</Label>
              <Textarea
                id="edit-instructions"
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="Any special handling or delivery instructions"
                rows={3}
              />
            </div>
            {isRecurring && (
              <Alert>
                <Repeat className="w-4 h-4" />
                <AlertDescription>
                  To edit recurring settings, please delete this series and create a new one.
                </AlertDescription>
              </Alert>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { resetForm(); setShowEditDialog(false); }}>
              Cancel
            </Button>
            <Button onClick={handleUpdateDelivery}>
              <CheckCircle className="w-4 h-4 mr-2" />
              Update Delivery
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}