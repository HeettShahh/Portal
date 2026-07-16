import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../../components/ui/card';
import { Button } from '../../../../components/ui/button';
import { 
  Leaf, TrendingDown, Award, Car, Package, 
  UtensilsCrossed, Trees, Heart, Globe,
  Zap, Sparkles, Check, ChevronRight, Info
} from 'lucide-react';
import { Badge } from '../../../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../../components/ui/tabs';
import { Progress } from '../../../../components/ui/progress';
import { Switch } from '../../../../components/ui/switch';
import { Label } from '../../../../components/ui/label';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { toast } from 'sonner';

interface CarbonFootprint {
  totalCO2Saved: number; // in kg
  treesEquivalent: number;
  milesOffset: number;
  rank: string;
}

interface EcoPreferences {
  preferElectricVehicles: boolean;
  preferBicycleDelivery: boolean;
  preferEcoFriendlyPackaging: boolean;
  purchaseCarbonOffsets: boolean;
  autoOffsetEnabled: boolean;
}

export function SustainabilityHub({ onBack }: { onBack: () => void }) {
  const [carbonFootprint, setCarbonFootprint] = useState<CarbonFootprint>({
    totalCO2Saved: 47.5,
    treesEquivalent: 12,
    milesOffset: 2850,
    rank: 'Eco Champion'
  });

  const [ecoPreferences, setEcoPreferences] = useState<EcoPreferences>({
    preferElectricVehicles: true,
    preferBicycleDelivery: true,
    preferEcoFriendlyPackaging: true,
    purchaseCarbonOffsets: false,
    autoOffsetEnabled: false
  });

  const [monthlyData, setMonthlyData] = useState([
    { month: 'Jan', CO2: 3.2, saved: 4.5 },
    { month: 'Feb', CO2: 2.8, saved: 5.2 },
    { month: 'Mar', CO2: 3.5, saved: 4.8 },
    { month: 'Apr', CO2: 2.1, saved: 6.5 },
    { month: 'May', CO2: 1.8, saved: 7.2 },
    { month: 'Jun', CO2: 2.5, saved: 6.8 }
  ]);

  const [serviceBreakdown, setServiceBreakdown] = useState([
    { name: 'Electric Vehicles', value: 45, color: '#10b981' },
    { name: 'Bicycle Delivery', value: 25, color: '#3b82f6' },
    { name: 'Hybrid Vehicles', value: 20, color: '#f59e0b' },
    { name: 'Traditional', value: 10, color: '#ef4444' }
  ]);

  const savePreferences = () => {
    localStorage.setItem('portal_eco_preferences', JSON.stringify(ecoPreferences));
    toast.success('Sustainability preferences saved!');
  };

  useEffect(() => {
    const saved = localStorage.getItem('portal_eco_preferences');
    if (saved) {
      setEcoPreferences(JSON.parse(saved));
    }
  }, []);

  const achievements = [
    { id: 1, title: 'Eco Warrior', description: 'Used 25 EV deliveries', icon: '🌟', unlocked: true },
    { id: 2, title: 'Carbon Neutral', description: 'Offset 50kg of CO2', icon: '🌍', unlocked: true },
    { id: 3, title: 'Tree Hugger', description: 'Planted equivalent of 10 trees', icon: '🌳', unlocked: true },
    { id: 4, title: 'Green Champion', description: 'Top 10% eco-friendly users', icon: '👑', unlocked: false }
  ];

  const impactComparisons = [
    { action: 'Driving to the store', co2: '8.5 kg', portalCO2: '1.2 kg', savings: '85%' },
    { action: 'Traditional delivery service', co2: '5.2 kg', portalCO2: '1.8 kg', savings: '65%' },
    { action: 'Food delivery (car)', co2: '3.8 kg', portalCO2: '0.5 kg', savings: '87%' }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-linear-to-r from-green-600 via-emerald-600 to-teal-600 text-white p-6"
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
            <Leaf className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Sustainability Dashboard</h1>
          </div>
          <p className="text-white/90">
            Track your environmental impact and make eco-friendly delivery choices
          </p>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Impact Summary */}
        <Card className="p-6 bg-linear-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20">
          <div className="flex items-center gap-3 mb-6">
            <Globe className="w-8 h-8 text-green-600" />
            <div>
              <h2 className="text-2xl font-bold">Your Environmental Impact</h2>
              <p className="text-muted-foreground">You're a {carbonFootprint.rank}!</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="bg-white dark:bg-gray-800 p-6 rounded-xl text-center"
            >
              <TrendingDown className="w-10 h-10 mx-auto mb-3 text-green-600" />
              <div className="text-4xl font-bold text-green-600 mb-1">
                {carbonFootprint.totalCO2Saved}kg
              </div>
              <div className="text-sm text-muted-foreground">CO₂ Saved</div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.05 }}
              className="bg-white dark:bg-gray-800 p-6 rounded-xl text-center"
            >
              <Trees className="w-10 h-10 mx-auto mb-3 text-emerald-600" />
              <div className="text-4xl font-bold text-emerald-600 mb-1">
                {carbonFootprint.treesEquivalent}
              </div>
              <div className="text-sm text-muted-foreground">Trees Planted Equivalent</div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.05 }}
              className="bg-white dark:bg-gray-800 p-6 rounded-xl text-center"
            >
              <Car className="w-10 h-10 mx-auto mb-3 text-blue-600" />
              <div className="text-4xl font-bold text-blue-600 mb-1">
                {carbonFootprint.milesOffset.toLocaleString()}
              </div>
              <div className="text-sm text-muted-foreground">Car Miles Offset</div>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.05 }}
              className="bg-white dark:bg-gray-800 p-6 rounded-xl text-center"
            >
              <Award className="w-10 h-10 mx-auto mb-3 text-yellow-600" />
              <div className="text-2xl font-bold text-yellow-600 mb-1">
                Top 5%
              </div>
              <div className="text-sm text-muted-foreground">Global Ranking</div>
            </motion.div>
          </div>
        </Card>

        <Tabs defaultValue="impact" className="space-y-6">
          <TabsList className="grid grid-cols-4 w-full max-w-3xl">
            <TabsTrigger value="impact">
              <Globe className="w-4 h-4 mr-2" />
              Impact
            </TabsTrigger>
            <TabsTrigger value="preferences">
              <Leaf className="w-4 h-4 mr-2" />
              Eco Settings
            </TabsTrigger>
            <TabsTrigger value="offset">
              <Trees className="w-4 h-4 mr-2" />
              Carbon Offset
            </TabsTrigger>
            <TabsTrigger value="achievements">
              <Award className="w-4 h-4 mr-2" />
              Achievements
            </TabsTrigger>
          </TabsList>

          {/* Impact Tab */}
          <TabsContent value="impact" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4">Monthly CO₂ Trends</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis label={{ value: 'CO₂ (kg)', angle: -90, position: 'insideLeft' }} />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="CO2" 
                    stroke="#ef4444" 
                    strokeWidth={2}
                    name="CO₂ Emissions"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="saved" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    name="CO₂ Saved"
                  />
                </LineChart>
              </ResponsiveContainer>
              <div className="mt-4 p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
                <div className="flex items-start gap-2">
                  <TrendingDown className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <p className="font-semibold text-green-900 dark:text-green-100">Great Progress!</p>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      You've reduced your carbon footprint by 45% this month by choosing eco-friendly options.
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4">Delivery Method Breakdown</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={serviceBreakdown}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {serviceBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>

                <div className="space-y-3">
                  {serviceBreakdown.map((method, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                      <div 
                        className="w-4 h-4 rounded-full" 
                        style={{ backgroundColor: method.color }}
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold">{method.name}</span>
                          <span className="text-sm text-muted-foreground">{method.value}%</span>
                        </div>
                        <Progress value={method.value} className="h-2" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4">Impact Comparison</h3>
              <div className="space-y-4">
                {impactComparisons.map((comparison, idx) => (
                  <div key={idx} className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-3">{comparison.action}</h4>
                    <div className="grid grid-cols-3 gap-4 text-center">
                      <div>
                        <div className="text-sm text-muted-foreground">Traditional</div>
                        <div className="text-2xl font-bold text-red-600">{comparison.co2}</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Portal</div>
                        <div className="text-2xl font-bold text-green-600">{comparison.portalCO2}</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Savings</div>
                        <div className="text-2xl font-bold text-blue-600">{comparison.savings}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          {/* Eco Preferences Tab */}
          <TabsContent value="preferences" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4">Eco-Friendly Preferences</h3>
              <p className="text-muted-foreground mb-6">
                Choose your sustainability preferences to make every delivery greener
              </p>

              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-start gap-3">
                    <Zap className="w-6 h-6 text-blue-600 mt-1" />
                    <div>
                      <Label className="text-base">Prefer Electric Vehicles</Label>
                      <p className="text-sm text-muted-foreground">
                        Match with drivers using electric or hybrid vehicles when available
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={ecoPreferences.preferElectricVehicles}
                    onCheckedChange={(checked) =>
                      setEcoPreferences({ ...ecoPreferences, preferElectricVehicles: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-start gap-3">
                    <Car className="w-6 h-6 text-green-600 mt-1" />
                    <div>
                      <Label className="text-base">Prefer Bicycle Delivery</Label>
                      <p className="text-sm text-muted-foreground">
                        For short distances, choose eco-friendly bicycle couriers
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={ecoPreferences.preferBicycleDelivery}
                    onCheckedChange={(checked) =>
                      setEcoPreferences({ ...ecoPreferences, preferBicycleDelivery: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-start gap-3">
                    <Package className="w-6 h-6 text-emerald-600 mt-1" />
                    <div>
                      <Label className="text-base">Eco-Friendly Packaging</Label>
                      <p className="text-sm text-muted-foreground">
                        Request biodegradable or recycled packaging materials
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={ecoPreferences.preferEcoFriendlyPackaging}
                    onCheckedChange={(checked) =>
                      setEcoPreferences({ ...ecoPreferences, preferEcoFriendlyPackaging: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-start gap-3">
                    <Trees className="w-6 h-6 text-green-700 mt-1" />
                    <div>
                      <Label className="text-base">Auto Carbon Offset</Label>
                      <p className="text-sm text-muted-foreground">
                        Automatically offset carbon emissions on every delivery (+$0.25)
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={ecoPreferences.autoOffsetEnabled}
                    onCheckedChange={(checked) =>
                      setEcoPreferences({ ...ecoPreferences, autoOffsetEnabled: checked })
                    }
                  />
                </div>
              </div>

              <Button onClick={savePreferences} className="w-full mt-6" size="lg">
                <Check className="w-4 h-4 mr-2" />
                Save Preferences
              </Button>
            </Card>

            <Card className="p-6 bg-blue-50 dark:bg-blue-950/20">
              <div className="flex items-start gap-3">
                <Info className="w-6 h-6 text-blue-600 mt-1" />
                <div>
                  <h4 className="font-bold mb-2">How It Works</h4>
                  <p className="text-sm text-muted-foreground">
                    When you enable eco-friendly preferences, our algorithm prioritizes matching 
                    you with drivers and services that meet your sustainability criteria. This may 
                    slightly increase wait times during peak hours, but helps reduce overall carbon emissions.
                  </p>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Carbon Offset Tab */}
          <TabsContent value="offset" className="space-y-6">
            <Card className="p-6 bg-linear-to-br from-green-50 to-teal-50 dark:from-green-950/20 dark:to-teal-950/20">
              <div className="flex items-center gap-3 mb-6">
                <Trees className="w-8 h-8 text-green-600" />
                <div>
                  <h2 className="text-2xl font-bold">Carbon Offset Program</h2>
                  <p className="text-muted-foreground">Make your deliveries carbon neutral</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <Card className="p-6 text-center hover:shadow-lg transition-shadow cursor-pointer">
                  <Trees className="w-12 h-12 mx-auto mb-3 text-green-600" />
                  <h3 className="font-bold text-lg mb-2">Plant a Tree</h3>
                  <div className="text-3xl font-bold mb-2">$5</div>
                  <p className="text-sm text-muted-foreground mb-4">Offset 20kg of CO₂</p>
                  <Button className="w-full">Purchase</Button>
                </Card>

                <Card className="p-6 text-center hover:shadow-lg transition-shadow cursor-pointer border-2 border-green-500">
                  <Leaf className="w-12 h-12 mx-auto mb-3 text-green-600" />
                  <h3 className="font-bold text-lg mb-2">Monthly Plan</h3>
                  <div className="text-3xl font-bold mb-2">$9.99</div>
                  <p className="text-sm text-muted-foreground mb-4">Offset all deliveries</p>
                  <Button className="w-full">Subscribe</Button>
                  <Badge className="mt-2 bg-green-100 text-green-700">Most Popular</Badge>
                </Card>

                <Card className="p-6 text-center hover:shadow-lg transition-shadow cursor-pointer">
                  <Globe className="w-12 h-12 mx-auto mb-3 text-blue-600" />
                  <h3 className="font-bold text-lg mb-2">Climate Fund</h3>
                  <div className="text-3xl font-bold mb-2">Custom</div>
                  <p className="text-sm text-muted-foreground mb-4">Choose your amount</p>
                  <Button variant="outline" className="w-full">Donate</Button>
                </Card>
              </div>

              <div className="p-4 bg-white dark:bg-gray-800 rounded-lg">
                <h4 className="font-bold mb-3">Your Carbon Offset Impact</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">This Month</span>
                    <span className="font-bold">15kg CO₂ offset</span>
                  </div>
                  <Progress value={75} className="h-2" />
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Goal: 20kg/month</span>
                    <span>75% complete</span>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-lg font-bold mb-4">How Your Contributions Help</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start gap-3 p-4 border rounded-lg">
                  <Trees className="w-8 h-8 text-green-600 shrink-0" />
                  <div>
                    <h4 className="font-semibold mb-1">Reforestation Projects</h4>
                    <p className="text-sm text-muted-foreground">
                      Plant trees in deforested areas around the world
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 border rounded-lg">
                  <Zap className="w-8 h-8 text-blue-600 shrink-0" />
                  <div>
                    <h4 className="font-semibold mb-1">Renewable Energy</h4>
                    <p className="text-sm text-muted-foreground">
                      Support wind and solar energy infrastructure
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 border rounded-lg">
                  <Globe className="w-8 h-8 text-purple-600 shrink-0" />
                  <div>
                    <h4 className="font-semibold mb-1">Ocean Cleanup</h4>
                    <p className="text-sm text-muted-foreground">
                      Remove plastic and restore marine ecosystems
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 border rounded-lg">
                  <Heart className="w-8 h-8 text-red-600 shrink-0" />
                  <div>
                    <h4 className="font-semibold mb-1">Community Programs</h4>
                    <p className="text-sm text-muted-foreground">
                      Education and sustainability initiatives worldwide
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Achievements Tab */}
          <TabsContent value="achievements" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4">Eco Achievements</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {achievements.map((achievement) => (
                  <motion.div
                    key={achievement.id}
                    whileHover={{ scale: 1.02 }}
                    className={`p-4 border-2 rounded-lg ${
                      achievement.unlocked 
                        ? 'border-green-500 bg-green-50 dark:bg-green-950/20' 
                        : 'border-gray-200 opacity-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-4xl">{achievement.icon}</div>
                      <div className="flex-1">
                        <h4 className="font-bold">{achievement.title}</h4>
                        <p className="text-sm text-muted-foreground">{achievement.description}</p>
                      </div>
                      {achievement.unlocked && (
                        <Check className="w-6 h-6 text-green-600" />
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </Card>

            <Card className="p-6 bg-linear-to-r from-green-600 to-emerald-600 text-white">
              <div className="flex items-center gap-4">
                <Award className="w-12 h-12" />
                <div className="flex-1">
                  <h3 className="text-xl font-bold mb-1">Eco Champion Status</h3>
                  <p className="text-white/90 mb-3">
                    You're in the top 5% of eco-friendly Portal users!
                  </p>
                  <Button variant="secondary">
                    Share Achievement
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
