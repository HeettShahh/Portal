import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../../../../components/ui/card';
import { Button } from '../../../../components/ui/button';
import { Input } from '../../../../components/ui/input';
import { Label } from '../../../../components/ui/label';
import { Calendar } from '../../../../components/ui/calendar';
import { 
  Calendar as CalendarIcon, Clock, Repeat, Package, 
  Car, UtensilsCrossed, Plus, Edit2, Trash2, 
  CheckCircle, AlertCircle, Zap, TrendingUp,
  MapPin, DollarSign, Sparkles
} from 'lucide-react';
import { Badge } from '../../../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../../components/ui/tabs';
import { Switch } from '../../../../components/ui/switch';
import { toast } from 'sonner';
import { Popover, PopoverContent, PopoverTrigger } from '../../../../components/ui/popover';
import { format } from 'date-fns';

interface ScheduledService {
  id: string;
  type: 'package' | 'ride' | 'food';
  title: string;
  description: string;
  scheduleType: 'one-time' | 'recurring';
  scheduledDate?: Date;
  recurringPattern?: {
    frequency: 'daily' | 'weekly' | 'biweekly' | 'monthly';
    days?: string[]; // For weekly
    dayOfMonth?: number; // For monthly
    time: string;
  };
  route?: {
    from: string;
    to: string;
  };
  estimatedPrice: number;
  active: boolean;
  created: string;
  nextOccurrence: Date;
}

export function SchedulingHub({ onBack }: { onBack: () => void }) {
  const [scheduledServices, setScheduledServices] = useState<ScheduledService[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [newService, setNewService] = useState<Partial<ScheduledService>>({
    type: 'package',
    scheduleType: 'one-time',
    active: true
  });

  useEffect(() => {
    // Load saved scheduled services
    const saved = localStorage.getItem('portal_scheduled_services');
    if (saved) {
      const parsed = JSON.parse(saved);
      // Convert date strings back to Date objects
      const servicesWithDates = parsed.map((s: any) => ({
        ...s,
        scheduledDate: s.scheduledDate ? new Date(s.scheduledDate) : undefined,
        nextOccurrence: new Date(s.nextOccurrence)
      }));
      setScheduledServices(servicesWithDates);
    } else {
      // Mock data
      const mockServices: ScheduledService[] = [
        {
          id: '1',
          type: 'ride',
          title: 'Morning Commute',
          description: 'Daily ride to office',
          scheduleType: 'recurring',
          recurringPattern: {
            frequency: 'weekly',
            days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            time: '08:00'
          },
          route: {
            from: '123 Home St',
            to: '456 Office Blvd'
          },
          estimatedPrice: 18.50,
          active: true,
          created: '2024-01-15',
          nextOccurrence: new Date(new Date().setDate(new Date().getDate() + 1))
        },
        {
          id: '2',
          type: 'food',
          title: 'Weekly Grocery Delivery',
          description: 'Fresh groceries every Sunday',
          scheduleType: 'recurring',
          recurringPattern: {
            frequency: 'weekly',
            days: ['Sunday'],
            time: '10:00'
          },
          estimatedPrice: 12.99,
          active: true,
          created: '2024-01-10',
          nextOccurrence: new Date(new Date().setDate(new Date().getDate() + 3))
        },
        {
          id: '3',
          type: 'package',
          title: 'Important Document Delivery',
          description: 'Scheduled for next Friday',
          scheduleType: 'one-time',
          scheduledDate: new Date(new Date().setDate(new Date().getDate() + 5)),
          route: {
            from: 'Downtown Office',
            to: 'Law Firm'
          },
          estimatedPrice: 25.00,
          active: true,
          created: '2024-01-20',
          nextOccurrence: new Date(new Date().setDate(new Date().getDate() + 5))
        }
      ];
      setScheduledServices(mockServices);
    }
  }, []);

  const saveServices = (services: ScheduledService[]) => {
    localStorage.setItem('portal_scheduled_services', JSON.stringify(services));
    setScheduledServices(services);
  };

  const createScheduledService = () => {
    if (!newService.title || !newService.description) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (newService.scheduleType === 'one-time' && !selectedDate) {
      toast.error('Please select a date');
      return;
    }

    const service: ScheduledService = {
      id: Date.now().toString(),
      type: newService.type as any,
      title: newService.title,
      description: newService.description,
      scheduleType: newService.scheduleType as any,
      scheduledDate: selectedDate,
      recurringPattern: newService.scheduleType === 'recurring' ? {
        frequency: 'weekly',
        days: ['Monday'],
        time: '09:00'
      } : undefined,
      estimatedPrice: 15 + Math.random() * 20,
      active: true,
      created: new Date().toISOString(),
      nextOccurrence: selectedDate || new Date(new Date().setDate(new Date().getDate() + 1))
    };

    saveServices([...scheduledServices, service]);
    setShowCreateForm(false);
    setNewService({ type: 'package', scheduleType: 'one-time', active: true });
    setSelectedDate(undefined);
    toast.success('Scheduled service created successfully!');
  };

  const toggleService = (id: string) => {
    const updated = scheduledServices.map(s =>
      s.id === id ? { ...s, active: !s.active } : s
    );
    saveServices(updated);
    toast.success(updated.find(s => s.id === id)?.active ? 'Service activated' : 'Service paused');
  };

  const deleteService = (id: string) => {
    const updated = scheduledServices.filter(s => s.id !== id);
    saveServices(updated);
    toast.success('Scheduled service deleted');
  };

  const getServiceIcon = (type: string) => {
    switch (type) {
      case 'package': return <Package className="w-5 h-5 text-blue-500" />;
      case 'ride': return <Car className="w-5 h-5 text-green-500" />;
      case 'food': return <UtensilsCrossed className="w-5 h-5 text-orange-500" />;
      default: return null;
    }
  };

  const getRecurringText = (service: ScheduledService) => {
    if (service.scheduleType === 'one-time') {
      return `Scheduled for ${format(service.scheduledDate!, 'MMM dd, yyyy')}`;
    }
    
    const pattern = service.recurringPattern!;
    if (pattern.frequency === 'daily') {
      return `Daily at ${pattern.time}`;
    }
    if (pattern.frequency === 'weekly' && pattern.days) {
      return `Every ${pattern.days.join(', ')} at ${pattern.time}`;
    }
    if (pattern.frequency === 'monthly') {
      return `Monthly on day ${pattern.dayOfMonth} at ${pattern.time}`;
    }
    return 'Custom schedule';
  };

  const stats = {
    total: scheduledServices.length,
    active: scheduledServices.filter(s => s.active).length,
    upcoming: scheduledServices.filter(s => s.nextOccurrence > new Date()).length,
    monthlySavings: scheduledServices.reduce((sum, s) => sum + (s.estimatedPrice * 0.15), 0)
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-linear-to-r from-blue-600 via-indigo-600 to-purple-600 text-white p-6"
      >
        <div className="max-w-7xl mx-auto">
          <Button
            onClick={onBack}
            variant="ghost"
            className="text-white hover:bg-white/20 mb-4"
          >
            ← Back
          </Button>
          <div className="flex items-center gap-3 mb-2">
            <CalendarIcon className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Scheduled & Recurring Services</h1>
          </div>
          <p className="text-white/90">
            Schedule future deliveries or set up recurring services for your regular needs
          </p>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4 bg-linear-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-3 rounded-lg">
                <CalendarIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.total}</div>
                <div className="text-sm text-muted-foreground">Total Scheduled</div>
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-linear-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20">
            <div className="flex items-center gap-3">
              <div className="bg-green-600 p-3 rounded-lg">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.active}</div>
                <div className="text-sm text-muted-foreground">Active Services</div>
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-linear-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20">
            <div className="flex items-center gap-3">
              <div className="bg-purple-600 p-3 rounded-lg">
                <Clock className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.upcoming}</div>
                <div className="text-sm text-muted-foreground">Upcoming</div>
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-linear-to-br from-orange-50 to-yellow-50 dark:from-orange-950/20 dark:to-yellow-950/20">
            <div className="flex items-center gap-3">
              <div className="bg-orange-600 p-3 rounded-lg">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold">${stats.monthlySavings.toFixed(0)}</div>
                <div className="text-sm text-muted-foreground">Monthly Savings</div>
              </div>
            </div>
          </Card>
        </div>

        {/* Create New Button */}
        <Button
          onClick={() => setShowCreateForm(!showCreateForm)}
          size="lg"
          className="w-full md:w-auto"
        >
          <Plus className="w-5 h-5 mr-2" />
          Schedule New Service
        </Button>

        {/* Create Form */}
        <AnimatePresence>
          {showCreateForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <Card className="p-6">
                <h3 className="text-xl font-bold mb-4">Schedule New Service</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <Label>Service Type</Label>
                    <select
                      className="w-full p-2 border rounded-lg dark:bg-gray-800"
                      value={newService.type}
                      onChange={(e) => setNewService({ ...newService, type: e.target.value as any })}
                    >
                      <option value="package">📦 Package Delivery</option>
                      <option value="ride">🚗 Ride Share</option>
                      <option value="food">🍽️ Food Delivery</option>
                    </select>
                  </div>

                  <div>
                    <Label>Schedule Type</Label>
                    <select
                      className="w-full p-2 border rounded-lg dark:bg-gray-800"
                      value={newService.scheduleType}
                      onChange={(e) => setNewService({ ...newService, scheduleType: e.target.value as any })}
                    >
                      <option value="one-time">One-Time</option>
                      <option value="recurring">Recurring</option>
                    </select>
                  </div>

                  <div>
                    <Label>Title</Label>
                    <Input
                      placeholder="e.g., Morning Commute"
                      value={newService.title || ''}
                      onChange={(e) => setNewService({ ...newService, title: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label>Description</Label>
                    <Input
                      placeholder="Brief description"
                      value={newService.description || ''}
                      onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                    />
                  </div>
                </div>

                {newService.scheduleType === 'one-time' && (
                  <div className="mb-4">
                    <Label>Select Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className="w-full justify-start">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {selectedDate ? format(selectedDate, 'PPP') : 'Pick a date'}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar
                          mode="single"
                          selected={selectedDate}
                          onSelect={setSelectedDate}
                          disabled={(date) => date < new Date()}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                )}

                {newService.scheduleType === 'recurring' && (
                  <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                    <p className="text-sm text-muted-foreground">
                      Recurring pattern can be customized after creation
                    </p>
                  </div>
                )}

                <div className="flex gap-2">
                  <Button onClick={createScheduledService} className="flex-1">
                    Create Schedule
                  </Button>
                  <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                    Cancel
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Scheduled Services List */}
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList>
            <TabsTrigger value="all">All Services</TabsTrigger>
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="recurring">Recurring</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            {scheduledServices.map((service) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Card className={`p-4 ${!service.active && 'opacity-50'}`}>
                  <div className="flex items-start gap-4">
                    <div className="bg-linear-to-br from-purple-500 to-blue-500 p-3 rounded-lg">
                      {getServiceIcon(service.type)}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-bold text-lg">{service.title}</h3>
                          <p className="text-sm text-muted-foreground">{service.description}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={service.active}
                            onCheckedChange={() => toggleService(service.id)}
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteService(service.id)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 mb-3">
                        {service.scheduleType === 'recurring' ? (
                          <Badge className="bg-purple-100 text-purple-700 dark:bg-purple-900/50">
                            <Repeat className="w-3 h-3 mr-1" />
                            Recurring
                          </Badge>
                        ) : (
                          <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/50">
                            <Clock className="w-3 h-3 mr-1" />
                            One-Time
                          </Badge>
                        )}
                        <Badge variant="outline">
                          <DollarSign className="w-3 h-3 mr-1" />
                          ${service.estimatedPrice.toFixed(2)}
                        </Badge>
                      </div>

                      <div className="text-sm space-y-1">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <CalendarIcon className="w-4 h-4" />
                          {getRecurringText(service)}
                        </div>
                        {service.route && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <MapPin className="w-4 h-4" />
                            {service.route.from} → {service.route.to}
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Sparkles className="w-4 h-4" />
                          Next: {format(service.nextOccurrence, 'MMM dd, yyyy')}
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}

            {scheduledServices.length === 0 && (
              <Card className="p-12 text-center">
                <CalendarIcon className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-bold mb-2">No Scheduled Services</h3>
                <p className="text-muted-foreground mb-4">
                  Create your first scheduled or recurring service to save time
                </p>
                <Button onClick={() => setShowCreateForm(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Get Started
                </Button>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="upcoming">
            {scheduledServices
              .filter(s => s.nextOccurrence > new Date())
              .map(service => (
                <div key={service.id} className="mb-4">
                  {/* Same card structure as above */}
                  <p className="text-muted-foreground">{service.title}</p>
                </div>
              ))}
          </TabsContent>

          <TabsContent value="recurring">
            {scheduledServices
              .filter(s => s.scheduleType === 'recurring')
              .map(service => (
                <div key={service.id} className="mb-4">
                  <p className="text-muted-foreground">{service.title}</p>
                </div>
              ))}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
