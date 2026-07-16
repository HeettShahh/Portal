import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../../components/ui/card';
import { Button } from '../../../../components/ui/button';
import { Input } from '../../../../components/ui/input';
import { Label } from '../../../../components/ui/label';
import { Switch } from '../../../../components/ui/switch';
import { Slider } from '../../../../components/ui/slider';
import { 
  Heart, MapPin, DollarSign, Star, Clock, Package, 
  Car, UtensilsCrossed, Edit2, Trash2, Plus, Save, 
  Settings, User, History, Zap, ChevronRight
} from 'lucide-react';
import { Badge } from '../../../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../../components/ui/tabs';
import { Separator } from '../../../../components/ui/separator';
import { toast } from 'sonner';

// Types
interface FavoriteLocation {
  id: string;
  customName: string;
  address: string;
  icon: string;
  coordinates: { lat: number; lng: number };
  quickAccessEnabled: boolean;
}

interface ServicePreferences {
  packages: {
    defaultInsurance: boolean;
    defaultSignatureRequired: boolean;
    preferredFragileHandling: boolean;
    defaultTipPercentage: number;
  };
  rides: {
    defaultVehicleType: 'economy' | 'comfort' | 'premium' | 'xl';
    preferredTemperature: number;
    musicPreference: 'quiet' | 'low' | 'driver-choice';
    conversationPreference: 'chatty' | 'minimal' | 'silent';
    defaultTipPercentage: number;
  };
  food: {
    dietaryRestrictions: string[];
    defaultContactlessDelivery: boolean;
    defaultUtensils: boolean;
    spicePreference: 'mild' | 'medium' | 'hot';
    defaultTipPercentage: number;
  };
}

interface QuickReorder {
  id: string;
  type: 'package' | 'ride' | 'food';
  title: string;
  description: string;
  frequency: number;
  lastOrdered: string;
  isFavorite: boolean;
}

export function PersonalizationHub({ onBack }: { onBack: () => void }) {
  const [favoriteLocations, setFavoriteLocations] = useState<FavoriteLocation[]>([]);
  const [preferences, setPreferences] = useState<ServicePreferences>({
    packages: {
      defaultInsurance: false,
      defaultSignatureRequired: true,
      preferredFragileHandling: true,
      defaultTipPercentage: 15
    },
    rides: {
      defaultVehicleType: 'comfort',
      preferredTemperature: 72,
      musicPreference: 'low',
      conversationPreference: 'minimal',
      defaultTipPercentage: 18
    },
    food: {
      dietaryRestrictions: [],
      defaultContactlessDelivery: true,
      defaultUtensils: false,
      spicePreference: 'medium',
      defaultTipPercentage: 20
    }
  });
  const [reorderHistory, setReorderHistory] = useState<QuickReorder[]>([]);
  const [editingLocation, setEditingLocation] = useState<string | null>(null);
  const [newLocationForm, setNewLocationForm] = useState({
    customName: '',
    address: '',
    icon: 'home'
  });

  // Load saved data
  useEffect(() => {
    const savedLocations = localStorage.getItem('portal_favorite_locations');
    const savedPreferences = localStorage.getItem('portal_service_preferences');
    const savedHistory = localStorage.getItem('portal_reorder_history');

    if (savedLocations) setFavoriteLocations(JSON.parse(savedLocations));
    if (savedPreferences) setPreferences(JSON.parse(savedPreferences));
    if (savedHistory) setReorderHistory(JSON.parse(savedHistory));
    else {
      // Mock reorder history
      setReorderHistory([
        {
          id: '1',
          type: 'package',
          title: 'Weekly Document Delivery',
          description: 'From 123 Main St to 456 Oak Ave',
          frequency: 8,
          lastOrdered: '2 days ago',
          isFavorite: true
        },
        {
          id: '2',
          type: 'ride',
          title: 'Morning Commute',
          description: 'Home to Downtown Office',
          frequency: 24,
          lastOrdered: 'Yesterday',
          isFavorite: true
        },
        {
          id: '3',
          type: 'food',
          title: 'Friday Pizza Night',
          description: "Tony's Pizzeria - Large Pepperoni",
          frequency: 12,
          lastOrdered: '5 days ago',
          isFavorite: true
        }
      ]);
    }
  }, []);

  // Save data
  const saveData = () => {
    localStorage.setItem('portal_favorite_locations', JSON.stringify(favoriteLocations));
    localStorage.setItem('portal_service_preferences', JSON.stringify(preferences));
    localStorage.setItem('portal_reorder_history', JSON.stringify(reorderHistory));
    toast.success('Preferences saved successfully!');
  };

  const addFavoriteLocation = () => {
    if (!newLocationForm.customName || !newLocationForm.address) {
      toast.error('Please fill in all fields');
      return;
    }

    const newLocation: FavoriteLocation = {
      id: Date.now().toString(),
      customName: newLocationForm.customName,
      address: newLocationForm.address,
      icon: newLocationForm.icon,
      coordinates: { lat: 40.7128 + Math.random() * 0.1, lng: -74.0060 + Math.random() * 0.1 },
      quickAccessEnabled: true
    };

    setFavoriteLocations([...favoriteLocations, newLocation]);
    setNewLocationForm({ customName: '', address: '', icon: 'home' });
    toast.success(`Added "${newLocationForm.customName}" to favorites`);
  };

  const removeLocation = (id: string) => {
    setFavoriteLocations(favoriteLocations.filter(loc => loc.id !== id));
    toast.success('Location removed');
  };

  const iconOptions = [
    { value: 'home', icon: '🏠', label: 'Home' },
    { value: 'work', icon: '💼', label: 'Work' },
    { value: 'gym', icon: '💪', label: 'Gym' },
    { value: 'restaurant', icon: '🍽️', label: 'Restaurant' },
    { value: 'shopping', icon: '🛍️', label: 'Shopping' },
    { value: 'heart', icon: '❤️', label: 'Favorite' },
    { value: 'star', icon: '⭐', label: 'Important' },
    { value: 'pin', icon: '📍', label: 'Location' }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-linear-to-r from-purple-600 via-blue-600 to-cyan-600 text-white p-6"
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
            <Zap className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Personalization Center</h1>
          </div>
          <p className="text-white/90">
            Customize your Portal experience with favorite locations, default preferences, and quick reorders
          </p>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto p-6">
        <Tabs defaultValue="locations" className="space-y-6">
          <TabsList className="grid grid-cols-3 w-full max-w-2xl">
            <TabsTrigger value="locations">
              <MapPin className="w-4 h-4 mr-2" />
              Favorite Locations
            </TabsTrigger>
            <TabsTrigger value="preferences">
              <Settings className="w-4 h-4 mr-2" />
              Service Preferences
            </TabsTrigger>
            <TabsTrigger value="quick-reorder">
              <History className="w-4 h-4 mr-2" />
              Quick Reorder
            </TabsTrigger>
          </TabsList>

          {/* Favorite Locations Tab */}
          <TabsContent value="locations" className="space-y-6">
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Heart className="w-5 h-5 text-red-500" />
                Add New Favorite Location
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <Label>Custom Name</Label>
                  <Input
                    placeholder="e.g., Mom's House, Main Office"
                    value={newLocationForm.customName}
                    onChange={(e) => setNewLocationForm({ ...newLocationForm, customName: e.target.value })}
                  />
                </div>
                <div>
                  <Label>Address</Label>
                  <Input
                    placeholder="123 Main Street, City, State"
                    value={newLocationForm.address}
                    onChange={(e) => setNewLocationForm({ ...newLocationForm, address: e.target.value })}
                  />
                </div>
              </div>
              <div className="mb-4">
                <Label>Choose Icon</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {iconOptions.map((option) => (
                    <Button
                      key={option.value}
                      variant={newLocationForm.icon === option.value ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setNewLocationForm({ ...newLocationForm, icon: option.value })}
                    >
                      <span className="mr-2">{option.icon}</span>
                      {option.label}
                    </Button>
                  ))}
                </div>
              </div>
              <Button onClick={addFavoriteLocation} className="w-full md:w-auto">
                <Plus className="w-4 h-4 mr-2" />
                Add Location
              </Button>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {favoriteLocations.map((location) => (
                <motion.div
                  key={location.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                >
                  <Card className="p-4 hover:shadow-lg transition-all">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">
                          {iconOptions.find(i => i.value === location.icon)?.icon || '📍'}
                        </span>
                        <div>
                          <h3 className="font-bold text-lg">{location.customName}</h3>
                          <p className="text-sm text-muted-foreground">{location.address}</p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeLocation(location.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">Quick Access</Label>
                      <Switch
                        checked={location.quickAccessEnabled}
                        onCheckedChange={(checked) => {
                          setFavoriteLocations(
                            favoriteLocations.map(loc =>
                              loc.id === location.id
                                ? { ...loc, quickAccessEnabled: checked }
                                : loc
                            )
                          );
                        }}
                      />
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>

            {favoriteLocations.length === 0 && (
              <Card className="p-12 text-center">
                <MapPin className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-bold mb-2">No Favorite Locations Yet</h3>
                <p className="text-muted-foreground">
                  Add your frequently visited places for quick access during booking
                </p>
              </Card>
            )}
          </TabsContent>

          {/* Service Preferences Tab */}
          <TabsContent value="preferences" className="space-y-6">
            {/* Package Preferences */}
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Package className="w-5 h-5 text-blue-500" />
                Package Delivery Preferences
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">Default Insurance</Label>
                    <p className="text-sm text-muted-foreground">Automatically add insurance to packages</p>
                  </div>
                  <Switch
                    checked={preferences.packages.defaultInsurance}
                    onCheckedChange={(checked) =>
                      setPreferences({
                        ...preferences,
                        packages: { ...preferences.packages, defaultInsurance: checked }
                      })
                    }
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">Signature Required</Label>
                    <p className="text-sm text-muted-foreground">Require signature on delivery</p>
                  </div>
                  <Switch
                    checked={preferences.packages.defaultSignatureRequired}
                    onCheckedChange={(checked) =>
                      setPreferences({
                        ...preferences,
                        packages: { ...preferences.packages, defaultSignatureRequired: checked }
                      })
                    }
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">Fragile Handling</Label>
                    <p className="text-sm text-muted-foreground">Request careful handling by default</p>
                  </div>
                  <Switch
                    checked={preferences.packages.preferredFragileHandling}
                    onCheckedChange={(checked) =>
                      setPreferences({
                        ...preferences,
                        packages: { ...preferences.packages, preferredFragileHandling: checked }
                      })
                    }
                  />
                </div>
                <Separator />
                <div>
                  <Label className="text-base">Default Tip: {preferences.packages.defaultTipPercentage}%</Label>
                  <Slider
                    value={[preferences.packages.defaultTipPercentage]}
                    onValueChange={([value]) =>
                      setPreferences({
                        ...preferences,
                        packages: { ...preferences.packages, defaultTipPercentage: value }
                      })
                    }
                    min={0}
                    max={30}
                    step={5}
                    className="mt-2"
                  />
                </div>
              </div>
            </Card>

            {/* Ride Preferences */}
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Car className="w-5 h-5 text-green-500" />
                Ride Preferences
              </h2>
              <div className="space-y-4">
                <div>
                  <Label className="text-base mb-2 block">Default Vehicle Type</Label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {['economy', 'comfort', 'premium', 'xl'].map((type) => (
                      <Button
                        key={type}
                        variant={preferences.rides.defaultVehicleType === type ? 'default' : 'outline'}
                        onClick={() =>
                          setPreferences({
                            ...preferences,
                            rides: { ...preferences.rides, defaultVehicleType: type as any }
                          })
                        }
                      >
                        {type.charAt(0).toUpperCase() + type.slice(1)}
                      </Button>
                    ))}
                  </div>
                </div>
                <Separator />
                <div>
                  <Label className="text-base">Preferred Temperature: {preferences.rides.preferredTemperature}°F</Label>
                  <Slider
                    value={[preferences.rides.preferredTemperature]}
                    onValueChange={([value]) =>
                      setPreferences({
                        ...preferences,
                        rides: { ...preferences.rides, preferredTemperature: value }
                      })
                    }
                    min={65}
                    max={80}
                    step={1}
                    className="mt-2"
                  />
                </div>
                <Separator />
                <div>
                  <Label className="text-base mb-2 block">Music Preference</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: 'quiet', label: 'Quiet' },
                      { value: 'low', label: 'Low Volume' },
                      { value: 'driver-choice', label: "Driver's Choice" }
                    ].map((option) => (
                      <Button
                        key={option.value}
                        variant={preferences.rides.musicPreference === option.value ? 'default' : 'outline'}
                        onClick={() =>
                          setPreferences({
                            ...preferences,
                            rides: { ...preferences.rides, musicPreference: option.value as any }
                          })
                        }
                      >
                        {option.label}
                      </Button>
                    ))}
                  </div>
                </div>
                <Separator />
                <div>
                  <Label className="text-base mb-2 block">Conversation Preference</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: 'chatty', label: 'Chatty' },
                      { value: 'minimal', label: 'Minimal' },
                      { value: 'silent', label: 'Silent' }
                    ].map((option) => (
                      <Button
                        key={option.value}
                        variant={preferences.rides.conversationPreference === option.value ? 'default' : 'outline'}
                        onClick={() =>
                          setPreferences({
                            ...preferences,
                            rides: { ...preferences.rides, conversationPreference: option.value as any }
                          })
                        }
                      >
                        {option.label}
                      </Button>
                    ))}
                  </div>
                </div>
                <Separator />
                <div>
                  <Label className="text-base">Default Tip: {preferences.rides.defaultTipPercentage}%</Label>
                  <Slider
                    value={[preferences.rides.defaultTipPercentage]}
                    onValueChange={([value]) =>
                      setPreferences({
                        ...preferences,
                        rides: { ...preferences.rides, defaultTipPercentage: value }
                      })
                    }
                    min={0}
                    max={30}
                    step={5}
                    className="mt-2"
                  />
                </div>
              </div>
            </Card>

            {/* Food Preferences */}
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <UtensilsCrossed className="w-5 h-5 text-orange-500" />
                Food Delivery Preferences
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">Contactless Delivery</Label>
                    <p className="text-sm text-muted-foreground">Leave food at door by default</p>
                  </div>
                  <Switch
                    checked={preferences.food.defaultContactlessDelivery}
                    onCheckedChange={(checked) =>
                      setPreferences({
                        ...preferences,
                        food: { ...preferences.food, defaultContactlessDelivery: checked }
                      })
                    }
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">Include Utensils</Label>
                    <p className="text-sm text-muted-foreground">Request utensils by default</p>
                  </div>
                  <Switch
                    checked={preferences.food.defaultUtensils}
                    onCheckedChange={(checked) =>
                      setPreferences({
                        ...preferences,
                        food: { ...preferences.food, defaultUtensils: checked }
                      })
                    }
                  />
                </div>
                <Separator />
                <div>
                  <Label className="text-base mb-2 block">Spice Preference</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: 'mild', label: '🟢 Mild', color: 'text-green-600' },
                      { value: 'medium', label: '🟡 Medium', color: 'text-yellow-600' },
                      { value: 'hot', label: '🔴 Hot', color: 'text-red-600' }
                    ].map((option) => (
                      <Button
                        key={option.value}
                        variant={preferences.food.spicePreference === option.value ? 'default' : 'outline'}
                        onClick={() =>
                          setPreferences({
                            ...preferences,
                            food: { ...preferences.food, spicePreference: option.value as any }
                          })
                        }
                      >
                        {option.label}
                      </Button>
                    ))}
                  </div>
                </div>
                <Separator />
                <div>
                  <Label className="text-base">Default Tip: {preferences.food.defaultTipPercentage}%</Label>
                  <Slider
                    value={[preferences.food.defaultTipPercentage]}
                    onValueChange={([value]) =>
                      setPreferences({
                        ...preferences,
                        food: { ...preferences.food, defaultTipPercentage: value }
                      })
                    }
                    min={0}
                    max={30}
                    step={5}
                    className="mt-2"
                  />
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Quick Reorder Tab */}
          <TabsContent value="quick-reorder" className="space-y-6">
            <Card className="p-6 bg-linear-to-br from-purple-50 to-blue-50 dark:from-purple-950/20 dark:to-blue-950/20">
              <div className="flex items-center gap-3 mb-4">
                <Zap className="w-6 h-6 text-yellow-500" />
                <div>
                  <h2 className="text-xl font-bold">Quick Reorder</h2>
                  <p className="text-sm text-muted-foreground">
                    Reorder your frequently used services with one tap
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
                  <Package className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                  <div className="text-2xl font-bold">{reorderHistory.filter(h => h.type === 'package').length}</div>
                  <div className="text-sm text-muted-foreground">Package Routes</div>
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
                  <Car className="w-8 h-8 mx-auto mb-2 text-green-500" />
                  <div className="text-2xl font-bold">{reorderHistory.filter(h => h.type === 'ride').length}</div>
                  <div className="text-sm text-muted-foreground">Ride Routes</div>
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
                  <UtensilsCrossed className="w-8 h-8 mx-auto mb-2 text-orange-500" />
                  <div className="text-2xl font-bold">{reorderHistory.filter(h => h.type === 'food').length}</div>
                  <div className="text-sm text-muted-foreground">Food Orders</div>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-1 gap-4">
              {reorderHistory.map((item) => (
                <motion.div
                  key={item.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Card className="p-4 hover:shadow-lg transition-all cursor-pointer">
                    <div className="flex items-center gap-4">
                      <div className="bg-linear-to-br from-purple-500 to-blue-500 p-3 rounded-lg">
                        {item.type === 'package' && <Package className="w-6 h-6 text-white" />}
                        {item.type === 'ride' && <Car className="w-6 h-6 text-white" />}
                        {item.type === 'food' && <UtensilsCrossed className="w-6 h-6 text-white" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-lg">{item.title}</h3>
                          {item.isFavorite && <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />}
                        </div>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <History className="w-3 h-3" />
                            Ordered {item.frequency} times
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {item.lastOrdered}
                          </span>
                        </div>
                      </div>
                      <Button className="group">
                        Reorder Now
                        <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Save Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="sticky bottom-6 mt-8"
        >
          <Card className="p-4 bg-linear-to-r from-purple-600 to-blue-600 border-0">
            <div className="flex items-center justify-between">
              <div className="text-white">
                <h3 className="font-bold">Save Your Preferences</h3>
                <p className="text-sm text-white/90">Your settings are automatically saved locally</p>
              </div>
              <Button onClick={saveData} size="lg" className="bg-white text-purple-600 hover:bg-gray-100">
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
