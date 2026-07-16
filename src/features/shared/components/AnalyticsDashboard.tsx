// Advanced Analytics Dashboard - Comprehensive data visualization
import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, BarChart3, TrendingUp, Users, DollarSign, Clock, Star, Package, MapPin, Calendar, Download } from 'lucide-react';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';

// Updated Props Interface
type AnalyticsDashboardProps = {
  userType: 'driver' | 'user';
  onBack: () => void;
};

export function AnalyticsDashboard({ userType, onBack }: AnalyticsDashboardProps) {
  const [timeRange, setTimeRange] = useState<'today' | 'week' | 'month' | 'year'>('week');

  const stats = {
    totalEarnings: 2847,
    totalDeliveries: 156,
    avgRating: 4.9,
    totalHours: 124,
    topZone: 'Downtown',
    avgDeliveryTime: 23,
    peakHour: '6-9 PM',
    efficiency: 94,
  };

  const timeRanges = [
    { id: 'today', label: 'Today' },
    { id: 'week', label: 'This Week' },
    { id: 'month', label: 'This Month' },
    { id: 'year', label: 'This Year' },
  ];

  // Mock data for charts
  const earningsData = [
    { day: 'Mon', amount: 145 },
    { day: 'Tue', amount: 178 },
    { day: 'Wed', amount: 198 },
    { day: 'Thu', amount: 167 },
    { day: 'Fri', amount: 234 },
    { day: 'Sat', amount: 289 },
    { day: 'Sun', amount: 221 },
  ];

  const maxEarnings = Math.max(...earningsData.map(d => d.amount));

  const deliveriesByTime = [
    { time: '6 AM', count: 5 },
    { time: '9 AM', count: 12 },
    { time: '12 PM', count: 18 },
    { time: '3 PM', count: 15 },
    { time: '6 PM', count: 28 },
    { time: '9 PM', count: 22 },
  ];

  const maxDeliveries = Math.max(...deliveriesByTime.map(d => d.count));

  const topZones = [
    { name: 'Downtown', deliveries: 45, earnings: 678 },
    { name: 'Financial District', deliveries: 38, earnings: 545 },
    { name: 'Midtown', deliveries: 32, earnings: 489 },
    { name: 'Upper East Side', deliveries: 25, earnings: 387 },
    { name: 'Brooklyn', deliveries: 16, earnings: 248 },
  ];

  return (
    <div className="space-y-6">
      {/* Updated Header with Back Button */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onBack} 
            className="text-gray-400 hover:text-white hover:bg-white/10"
          >
            <ArrowLeft className="w-6 h-6" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <BarChart3 className="w-8 h-8 text-purple-400" />
              Advanced Analytics
            </h1>
            <p className="text-gray-400 mt-1 uppercase text-xs tracking-widest font-semibold">
              {userType} Performance Insights
            </p>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2">
          {timeRanges.map((range) => (
            <Button
              key={range.id}
              size="sm"
              variant={timeRange === range.id ? 'default' : 'outline'}
              onClick={() => setTimeRange(range.id as any)}
              className={timeRange === range.id ? 'bg-purple-600' : 'border-purple-500/30'}
            >
              {range.label}
            </Button>
          ))}
          <Button size="sm" variant="outline" className="border-purple-500/30">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-linear-to-br from-green-500/20 to-emerald-500/20 border-green-500/30">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-400">Total Earnings</p>
            <DollarSign className="w-5 h-5 text-green-400" />
          </div>
          <p className="text-3xl font-bold text-white">${stats.totalEarnings}</p>
          <div className="flex items-center gap-1 mt-1">
            <TrendingUp className="w-3 h-3 text-green-400" />
            <p className="text-xs text-green-400">+12.5%</p>
          </div>
        </Card>

        <Card className="p-4 bg-linear-to-br from-blue-500/20 to-cyan-500/20 border-blue-500/30">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-400">Total Deliveries</p>
            <Package className="w-5 h-5 text-blue-400" />
          </div>
          <p className="text-3xl font-bold text-white">{stats.totalDeliveries}</p>
          <div className="flex items-center gap-1 mt-1">
            <TrendingUp className="w-3 h-3 text-blue-400" />
            <p className="text-xs text-blue-400">+8.3%</p>
          </div>
        </Card>

        <Card className="p-4 bg-linear-to-br from-yellow-500/20 to-orange-500/20 border-yellow-500/30">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-400">Avg Rating</p>
            <Star className="w-5 h-5 text-yellow-400" />
          </div>
          <p className="text-3xl font-bold text-white">{stats.avgRating}</p>
          <p className="text-xs text-gray-400 mt-1">Out of 5.0</p>
        </Card>

        <Card className="p-4 bg-linear-to-br from-purple-500/20 to-pink-500/20 border-purple-500/30">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-gray-400">Efficiency</p>
            <TrendingUp className="w-5 h-5 text-purple-400" />
          </div>
          <p className="text-3xl font-bold text-white">{stats.efficiency}%</p>
          <div className="flex items-center gap-1 mt-1">
            <TrendingUp className="w-3 h-3 text-purple-400" />
            <p className="text-xs text-purple-400">+2.1%</p>
          </div>
        </Card>
      </div>

      {/* Earnings Chart */}
      <Card className="p-6 bg-gray-800/50 border-gray-700/30">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-white">Earnings Over Time</h3>
          <Badge variant="outline" className="border-green-500/30 text-green-400">
            +18.2% vs last period
          </Badge>
        </div>
        <div className="space-y-4">
          {earningsData.map((data, index) => (
            <div key={data.day} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400 w-16">{data.day}</span>
                <span className="text-white font-semibold">${data.amount}</span>
              </div>
              <div className="h-8 bg-gray-700 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(data.amount / maxEarnings) * 100}%` }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  className="h-full bg-linear-to-r from-green-500 to-emerald-500"
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Delivery Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* By Time */}
        <Card className="p-6 bg-gray-800/50 border-gray-700/30">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Clock className="w-6 h-6 text-blue-400" />
            Deliveries by Time
          </h3>
          <div className="space-y-4">
            {deliveriesByTime.map((data, index) => (
              <div key={data.time} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">{data.time}</span>
                  <span className="text-white font-semibold">{data.count} deliveries</span>
                </div>
                <div className="h-6 bg-gray-700 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(data.count / maxDeliveries) * 100}%` }}
                    transition={{ delay: index * 0.1, duration: 0.5 }}
                    className="h-full bg-linear-to-r from-blue-500 to-cyan-500"
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Top Zones */}
        <Card className="p-6 bg-gray-800/50 border-gray-700/30">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <MapPin className="w-6 h-6 text-purple-400" />
            Top Zones
          </h3>
          <div className="space-y-3">
            {topZones.map((zone, index) => (
              <motion.div
                key={zone.name}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-linear-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <p className="text-white font-semibold">{zone.name}</p>
                      <p className="text-xs text-gray-400">{zone.deliveries} deliveries</p>
                    </div>
                  </div>
                  <p className="text-green-400 font-bold">${zone.earnings}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </Card>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 bg-gray-800/50 border-gray-700/30">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-orange-500/20 rounded-lg">
              <Clock className="w-6 h-6 text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Avg Delivery Time</p>
              <p className="text-2xl font-bold text-white">{stats.avgDeliveryTime} min</p>
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-gray-800/50 border-gray-700/30">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-500/20 rounded-lg">
              <Calendar className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Peak Hours</p>
              <p className="text-2xl font-bold text-white">{stats.peakHour}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-gray-800/50 border-gray-700/30">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-500/20 rounded-lg">
              <MapPin className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-400">Top Zone</p>
              <p className="text-2xl font-bold text-white">{stats.topZone}</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
