import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../../../../components/ui/card';
import { Button } from '../../../../components/ui/button';
import { Input } from '../../../../components/ui/input';
import { Label } from '../../../../components/ui/label';
import { 
  TrendingDown, TrendingUp, DollarSign, Calendar, 
  Clock, Package, Car, UtensilsCrossed, Bell,
  BarChart3, ArrowUpDown, Sparkles, ChevronRight,
  MapPin, AlertCircle, CheckCircle
} from 'lucide-react';
import { Badge } from '../../../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../../components/ui/tabs';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { toast } from 'sonner';

interface PriceData {
  time: string;
  packages: number;
  rides: number;
  food: number;
}

interface ComparisonRoute {
  from: string;
  to: string;
  distance: number;
}

export function PriceComparisonHub({ onBack }: { onBack: () => void }) {
  const [selectedRoute, setSelectedRoute] = useState<ComparisonRoute>({
    from: 'Downtown Office',
    to: 'Home',
    distance: 5.2
  });
  const [priceAlerts, setPriceAlerts] = useState<any[]>([]);
  const [historicalData, setHistoricalData] = useState<PriceData[]>([]);
  const [currentPrices, setCurrentPrices] = useState({
    packages: 12.50,
    rides: 18.75,
    food: 8.99
  });

  useEffect(() => {
    // Generate historical price data
    const generateHistoricalData = () => {
      const data: PriceData[] = [];
      const times = ['6 AM', '9 AM', '12 PM', '3 PM', '6 PM', '9 PM'];
      
      times.forEach(time => {
        data.push({
          time,
          packages: 10 + Math.random() * 5,
          rides: 15 + Math.random() * 10,
          food: 5 + Math.random() * 8
        });
      });
      
      setHistoricalData(data);
    };

    generateHistoricalData();
    
    // Load saved alerts
    const savedAlerts = localStorage.getItem('portal_price_alerts');
    if (savedAlerts) {
      setPriceAlerts(JSON.parse(savedAlerts));
    }
  }, []);

  const calculateSavings = (service: 'packages' | 'rides' | 'food') => {
    const basePrice = currentPrices[service];
    const avgPrice = historicalData.reduce((sum, d) => sum + d[service], 0) / historicalData.length;
    const savings = ((avgPrice - basePrice) / avgPrice) * 100;
    return savings;
  };

  const getBestServiceForRoute = () => {
    // Logic to determine which service is best value
    const pricePerMile = {
      packages: currentPrices.packages / selectedRoute.distance,
      rides: currentPrices.rides / selectedRoute.distance,
      food: currentPrices.food / selectedRoute.distance
    };

    const sorted = Object.entries(pricePerMile).sort((a, b) => a[1] - b[1]);
    return sorted[0][0];
  };

  const createPriceAlert = () => {
    const newAlert = {
      id: Date.now().toString(),
      route: `${selectedRoute.from} → ${selectedRoute.to}`,
      threshold: 15,
      service: 'rides',
      active: true,
      created: new Date().toISOString()
    };
    
    const updatedAlerts = [...priceAlerts, newAlert];
    setPriceAlerts(updatedAlerts);
    localStorage.setItem('portal_price_alerts', JSON.stringify(updatedAlerts));
    toast.success('Price alert created! We\'ll notify you when prices drop.');
  };

  const subscriptionROI = {
    currentMonthlySpend: 245,
    estimatedWithSubscription: 180,
    subscriptionCost: 9.99,
    monthlySavings: 245 - 180 - 9.99,
    breakEvenOrders: 5,
    yourAverageOrders: 18
  };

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
            <BarChart3 className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Smart Price Comparison</h1>
          </div>
          <p className="text-white/90">
            Compare prices across services, track trends, and get alerts for the best deals
          </p>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Live Price Comparison */}
        <Card className="p-6 bg-linear-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20">
          <div className="flex items-center gap-2 mb-6">
            <Sparkles className="w-6 h-6 text-green-600" />
            <h2 className="text-2xl font-bold">Current Best Prices</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg"
            >
              <div className="flex items-center justify-between mb-4">
                <Package className="w-8 h-8 text-blue-500" />
                <Badge className="bg-blue-100 text-blue-700 dark:bg-blue-900/50">
                  <TrendingDown className="w-3 h-3 mr-1" />
                  {calculateSavings('packages').toFixed(0)}% below avg
                </Badge>
              </div>
              <h3 className="text-lg font-semibold mb-1">Package Delivery</h3>
              <div className="text-3xl font-bold text-blue-600 mb-2">
                ${currentPrices.packages.toFixed(2)}
              </div>
              <p className="text-sm text-muted-foreground">
                For {selectedRoute.distance} miles
              </p>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.05 }}
              className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border-2 border-green-500"
            >
              <div className="flex items-center justify-between mb-4">
                <Car className="w-8 h-8 text-green-500" />
                <Badge className="bg-green-100 text-green-700 dark:bg-green-900/50">
                  ⭐ Best Value
                </Badge>
              </div>
              <h3 className="text-lg font-semibold mb-1">Ride Share</h3>
              <div className="text-3xl font-bold text-green-600 mb-2">
                ${currentPrices.rides.toFixed(2)}
              </div>
              <p className="text-sm text-muted-foreground">
                Comfort tier • {selectedRoute.distance} miles
              </p>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.05 }}
              className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg"
            >
              <div className="flex items-center justify-between mb-4">
                <UtensilsCrossed className="w-8 h-8 text-orange-500" />
                <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-900/50">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  Peak hours
                </Badge>
              </div>
              <h3 className="text-lg font-semibold mb-1">Food Delivery</h3>
              <div className="text-3xl font-bold text-orange-600 mb-2">
                ${currentPrices.food.toFixed(2)}
              </div>
              <p className="text-sm text-muted-foreground">
                Delivery fee only
              </p>
            </motion.div>
          </div>

          {/* Route Selector */}
          <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
            <Label className="mb-2 block">Compare Route</Label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Input
                  placeholder="From location"
                  value={selectedRoute.from}
                  onChange={(e) => setSelectedRoute({ ...selectedRoute, from: e.target.value })}
                />
              </div>
              <div>
                <Input
                  placeholder="To location"
                  value={selectedRoute.to}
                  onChange={(e) => setSelectedRoute({ ...selectedRoute, to: e.target.value })}
                />
              </div>
              <Button className="w-full">
                <ArrowUpDown className="w-4 h-4 mr-2" />
                Compare Prices
              </Button>
            </div>
          </div>
        </Card>

        <Tabs defaultValue="trends" className="space-y-6">
          <TabsList className="grid grid-cols-3 w-full max-w-2xl">
            <TabsTrigger value="trends">
              <TrendingDown className="w-4 h-4 mr-2" />
              Price Trends
            </TabsTrigger>
            <TabsTrigger value="alerts">
              <Bell className="w-4 h-4 mr-2" />
              Price Alerts
            </TabsTrigger>
            <TabsTrigger value="subscription">
              <DollarSign className="w-4 h-4 mr-2" />
              Subscription ROI
            </TabsTrigger>
          </TabsList>

          {/* Price Trends Tab */}
          <TabsContent value="trends" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4">Today's Price Trends</h3>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={historicalData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="packages" 
                    stackId="1" 
                    stroke="#3b82f6" 
                    fill="#3b82f6" 
                    fillOpacity={0.6}
                    name="Package Delivery"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="rides" 
                    stackId="2" 
                    stroke="#10b981" 
                    fill="#10b981" 
                    fillOpacity={0.6}
                    name="Ride Share"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="food" 
                    stackId="3" 
                    stroke="#f59e0b" 
                    fill="#f59e0b" 
                    fillOpacity={0.6}
                    name="Food Delivery"
                  />
                </AreaChart>
              </ResponsiveContainer>
              <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <p className="font-semibold text-blue-900 dark:text-blue-100">Insight</p>
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      Rides are typically 30% cheaper before 9 AM and after 8 PM. 
                      Package deliveries have the most stable pricing throughout the day.
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4">7-Day Price Comparison</h3>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={[
                  { day: 'Mon', packages: 11.2, rides: 16.8, food: 7.5 },
                  { day: 'Tue', packages: 12.1, rides: 19.2, food: 8.1 },
                  { day: 'Wed', packages: 11.8, rides: 17.5, food: 7.8 },
                  { day: 'Thu', packages: 12.5, rides: 21.3, food: 9.2 },
                  { day: 'Fri', packages: 13.2, rides: 24.5, food: 10.5 },
                  { day: 'Sat', packages: 12.8, rides: 22.1, food: 9.8 },
                  { day: 'Sun', packages: 11.5, rides: 18.2, food: 8.3 }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="packages" stroke="#3b82f6" strokeWidth={2} name="Packages" />
                  <Line type="monotone" dataKey="rides" stroke="#10b981" strokeWidth={2} name="Rides" />
                  <Line type="monotone" dataKey="food" stroke="#f59e0b" strokeWidth={2} name="Food" />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </TabsContent>

          {/* Price Alerts Tab */}
          <TabsContent value="alerts" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4">Create Price Alert</h3>
              <p className="text-muted-foreground mb-4">
                Get notified when prices drop below your threshold for specific routes
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <Label>Service</Label>
                  <select className="w-full p-2 border rounded-lg dark:bg-gray-800">
                    <option>All Services</option>
                    <option>Package Delivery</option>
                    <option>Ride Share</option>
                    <option>Food Delivery</option>
                  </select>
                </div>
                <div>
                  <Label>Alert When Price Below</Label>
                  <Input type="number" placeholder="$15.00" />
                </div>
              </div>
              <Button onClick={createPriceAlert} className="w-full">
                <Bell className="w-4 h-4 mr-2" />
                Create Alert
              </Button>
            </Card>

            <div className="space-y-4">
              {priceAlerts.length === 0 ? (
                <Card className="p-12 text-center">
                  <Bell className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-xl font-bold mb-2">No Active Alerts</h3>
                  <p className="text-muted-foreground">
                    Create your first price alert to get notified of great deals
                  </p>
                </Card>
              ) : (
                priceAlerts.map((alert) => (
                  <Card key={alert.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="bg-green-100 dark:bg-green-900/50 p-2 rounded-lg">
                          <Bell className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold">{alert.route}</h4>
                          <p className="text-sm text-muted-foreground">
                            Alert when {alert.service} is below ${alert.threshold}
                          </p>
                        </div>
                      </div>
                      <Badge className="bg-green-100 text-green-700">Active</Badge>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* Subscription ROI Tab */}
          <TabsContent value="subscription" className="space-y-6">
            <Card className="p-6 bg-linear-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20">
              <div className="flex items-center gap-3 mb-6">
                <Sparkles className="w-8 h-8 text-purple-600" />
                <div>
                  <h2 className="text-2xl font-bold">Portal Plus ROI Calculator</h2>
                  <p className="text-muted-foreground">See if a subscription saves you money</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
                    <Label className="text-sm text-muted-foreground">Current Monthly Spend</Label>
                    <div className="text-3xl font-bold text-red-600">
                      ${subscriptionROI.currentMonthlySpend.toFixed(2)}
                    </div>
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-4 rounded-lg">
                    <Label className="text-sm text-muted-foreground">With Portal Plus</Label>
                    <div className="text-3xl font-bold text-green-600">
                      ${(subscriptionROI.estimatedWithSubscription + subscriptionROI.subscriptionCost).toFixed(2)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Includes ${subscriptionROI.subscriptionCost}/mo subscription
                    </p>
                  </div>
                  <div className="bg-linear-to-r from-green-600 to-emerald-600 p-6 rounded-lg text-white">
                    <Label className="text-sm text-white/80">Your Monthly Savings</Label>
                    <div className="text-4xl font-bold">
                      ${subscriptionROI.monthlySavings.toFixed(2)}
                    </div>
                    <p className="text-sm text-white/90 mt-2">
                      That's ${(subscriptionROI.monthlySavings * 12).toFixed(2)} per year!
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <Card className="p-4">
                    <h4 className="font-semibold mb-3">Subscription Benefits</h4>
                    <div className="space-y-2">
                      {[
                        '0% service fees on all orders',
                        '5% cashback on every delivery',
                        'Priority driver matching',
                        'Exclusive deals & discounts',
                        'Free cancellations',
                        '24/7 premium support'
                      ].map((benefit, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                          <span className="text-sm">{benefit}</span>
                        </div>
                      ))}
                    </div>
                  </Card>

                  <Card className="p-4 bg-blue-50 dark:bg-blue-950/20">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                      <div>
                        <p className="font-semibold text-blue-900 dark:text-blue-100">Break-even Analysis</p>
                        <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                          You need just {subscriptionROI.breakEvenOrders} orders/month to break even.
                          You average {subscriptionROI.yourAverageOrders} orders/month!
                        </p>
                      </div>
                    </div>
                  </Card>

                  <Button className="w-full" size="lg">
                    <Sparkles className="w-4 h-4 mr-2" />
                    Upgrade to Portal Plus
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            </Card>

            {/* Price Comparison Chart */}
            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4">Monthly Cost Comparison</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={[
                  { orders: 5, withSub: 65, withoutSub: 82 },
                  { orders: 10, withSub: 100, withoutSub: 145 },
                  { orders: 15, withSub: 135, withoutSub: 208 },
                  { orders: 20, withSub: 170, withoutSub: 271 },
                  { orders: 25, withSub: 205, withoutSub: 334 }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="orders" label={{ value: 'Orders per Month', position: 'insideBottom', offset: -5 }} />
                  <YAxis label={{ value: 'Total Cost ($)', angle: -90, position: 'insideLeft' }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="withSub" fill="#10b981" name="With Portal Plus" />
                  <Bar dataKey="withoutSub" fill="#ef4444" name="Without Subscription" />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
