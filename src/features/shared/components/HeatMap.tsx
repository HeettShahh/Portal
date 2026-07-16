// Advanced Heat Map - Real-time demand visualization with zones
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, TrendingUp, Zap, DollarSign, Activity, Navigation } from 'lucide-react';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';

interface HeatZone {
  id: string;
  name: string;
  lat: number;
  lng: number;
  radius: number;
  demand: number; // 0-100
  surgeMultiplier: number;
  activeDrivers: number;
  pendingRequests: number;
  avgEarnings: number;
  trending: 'up' | 'down' | 'stable';
  color: string;
}

const MOCK_ZONES: HeatZone[] = [
  {
    id: '1',
    name: 'Downtown',
    lat: 40.7589,
    lng: -73.9851,
    radius: 2,
    demand: 95,
    surgeMultiplier: 2.5,
    activeDrivers: 12,
    pendingRequests: 28,
    avgEarnings: 45,
    trending: 'up',
    color: '#ef4444',
  },
  {
    id: '2',
    name: 'Financial District',
    lat: 40.7074,
    lng: -74.0113,
    radius: 1.5,
    demand: 85,
    surgeMultiplier: 2.1,
    activeDrivers: 8,
    pendingRequests: 15,
    avgEarnings: 38,
    trending: 'up',
    color: '#f97316',
  },
  {
    id: '3',
    name: 'Midtown',
    lat: 40.7549,
    lng: -73.9840,
    radius: 2.5,
    demand: 75,
    surgeMultiplier: 1.8,
    activeDrivers: 15,
    pendingRequests: 22,
    avgEarnings: 32,
    trending: 'stable',
    color: '#f59e0b',
  },
  {
    id: '4',
    name: 'Upper East Side',
    lat: 40.7736,
    lng: -73.9566,
    radius: 2,
    demand: 60,
    surgeMultiplier: 1.5,
    activeDrivers: 10,
    pendingRequests: 12,
    avgEarnings: 28,
    trending: 'down',
    color: '#eab308',
  },
  {
    id: '5',
    name: 'Brooklyn Heights',
    lat: 40.6958,
    lng: -73.9936,
    radius: 1.8,
    demand: 50,
    surgeMultiplier: 1.3,
    activeDrivers: 6,
    pendingRequests: 8,
    avgEarnings: 22,
    trending: 'stable',
    color: '#84cc16',
  },
  {
    id: '6',
    name: 'Queens',
    lat: 40.7282,
    lng: -73.7949,
    radius: 3,
    demand: 40,
    surgeMultiplier: 1.2,
    activeDrivers: 5,
    pendingRequests: 5,
    avgEarnings: 18,
    trending: 'up',
    color: '#22c55e',
  },
];

export function HeatMap({ onBack }: { onBack: () => void }) {
  const [zones, setZones] = useState<HeatZone[]>(MOCK_ZONES);
  const [selectedZone, setSelectedZone] = useState<HeatZone | null>(null);
  const [filter, setFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all');

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setZones(prevZones =>
        prevZones.map(zone => ({
          ...zone,
          demand: Math.max(20, Math.min(100, zone.demand + (Math.random() - 0.5) * 10)),
          surgeMultiplier: Math.max(1.0, Math.min(3.0, zone.surgeMultiplier + (Math.random() - 0.5) * 0.2)),
          pendingRequests: Math.max(0, zone.pendingRequests + Math.floor((Math.random() - 0.5) * 5)),
          trending: Math.random() > 0.7 ? (Math.random() > 0.5 ? 'up' : 'down') : 'stable',
        }))
      );
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const filteredZones = zones.filter(zone => {
    if (filter === 'high') return zone.demand >= 70;
    if (filter === 'medium') return zone.demand >= 40 && zone.demand < 70;
    if (filter === 'low') return zone.demand < 40;
    return true;
  });

  const getDemandLabel = (demand: number) => {
    if (demand >= 80) return { label: 'Very High', color: 'red' };
    if (demand >= 60) return { label: 'High', color: 'orange' };
    if (demand >= 40) return { label: 'Medium', color: 'yellow' };
    return { label: 'Low', color: 'green' };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <Activity className="w-8 h-8 text-purple-400" />
            Live Heat Map
          </h2>
          <p className="text-gray-400 mt-1">Real-time demand and surge zones</p>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={filter === 'all' ? 'default' : 'outline'}
            onClick={() => setFilter('all')}
            className={filter === 'all' ? 'bg-purple-500' : ''}
          >
            All Zones
          </Button>
          <Button
            size="sm"
            variant={filter === 'high' ? 'default' : 'outline'}
            onClick={() => setFilter('high')}
            className={filter === 'high' ? 'bg-red-500' : ''}
          >
            High Demand
          </Button>
          <Button
            size="sm"
            variant={filter === 'medium' ? 'default' : 'outline'}
            onClick={() => setFilter('medium')}
            className={filter === 'medium' ? 'bg-yellow-500' : ''}
          >
            Medium
          </Button>
          <Button
            size="sm"
            variant={filter === 'low' ? 'default' : 'outline'}
            onClick={() => setFilter('low')}
            className={filter === 'low' ? 'bg-green-500' : ''}
          >
            Low
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-linear-to-br from-red-500/20 to-red-600/20 border-red-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Hot Zones</p>
              <p className="text-2xl font-bold text-white">
                {zones.filter(z => z.demand >= 80).length}
              </p>
            </div>
            <Zap className="w-8 h-8 text-red-400" />
          </div>
        </Card>

        <Card className="p-4 bg-linear-to-br from-orange-500/20 to-orange-600/20 border-orange-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Avg Surge</p>
              <p className="text-2xl font-bold text-white">
                {(zones.reduce((sum, z) => sum + z.surgeMultiplier, 0) / zones.length).toFixed(1)}x
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-orange-400" />
          </div>
        </Card>

        <Card className="p-4 bg-linear-to-br from-green-500/20 to-green-600/20 border-green-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Total Requests</p>
              <p className="text-2xl font-bold text-white">
                {zones.reduce((sum, z) => sum + z.pendingRequests, 0)}
              </p>
            </div>
            <Activity className="w-8 h-8 text-green-400" />
          </div>
        </Card>

        <Card className="p-4 bg-linear-to-br from-blue-500/20 to-blue-600/20 border-blue-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-400">Avg Earnings</p>
              <p className="text-2xl font-bold text-white">
                ${(zones.reduce((sum, z) => sum + z.avgEarnings, 0) / zones.length).toFixed(0)}
              </p>
            </div>
            <DollarSign className="w-8 h-8 text-blue-400" />
          </div>
        </Card>
      </div>

      {/* Map Visualization */}
      <Card className="p-6 bg-linear-to-br from-gray-900 via-gray-800 to-gray-900 border-purple-500/30">
        <div className="relative h-96 bg-gray-800 rounded-lg overflow-hidden">
          {/* Simplified map background */}
          <div className="absolute inset-0 opacity-20">
            <div className="w-full h-full bg-linear-to-br from-blue-500/10 to-purple-500/10"></div>
            {/* Grid lines */}
            <svg className="absolute inset-0 w-full h-full">
              {Array.from({ length: 10 }).map((_, i) => (
                <line
                  key={`h-${i}`}
                  x1="0"
                  y1={i * 40}
                  x2="100%"
                  y2={i * 40}
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="1"
                />
              ))}
              {Array.from({ length: 10 }).map((_, i) => (
                <line
                  key={`v-${i}`}
                  x1={i * 80}
                  y1="0"
                  x2={i * 80}
                  y2="100%"
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="1"
                />
              ))}
            </svg>
          </div>

          {/* Heat zones */}
          {filteredZones.map((zone, index) => {
            const x = (zone.lng + 74.5) * 400; // Simplified positioning
            const y = (41 - zone.lat) * 300;
            const size = zone.demand * 1.5;
            const demandInfo = getDemandLabel(zone.demand);

            return (
              <motion.div
                key={zone.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: index * 0.1 }}
                className="absolute cursor-pointer group"
                style={{
                  left: `${x}px`,
                  top: `${y}px`,
                  transform: 'translate(-50%, -50%)',
                }}
                onClick={() => setSelectedZone(zone)}
              >
                {/* Pulsing circle */}
                <motion.div
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [0.3, 0.6, 0.3],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="absolute rounded-full"
                  style={{
                    width: `${size}px`,
                    height: `${size}px`,
                    backgroundColor: zone.color,
                    transform: 'translate(-50%, -50%)',
                  }}
                />

                {/* Main circle */}
                <div
                  className="relative rounded-full flex items-center justify-center border-2 border-white/30 group-hover:border-white/60 transition-all"
                  style={{
                    width: `${size * 0.6}px`,
                    height: `${size * 0.6}px`,
                    backgroundColor: zone.color,
                  }}
                >
                  <MapPin className="w-4 h-4 text-white" />
                </div>

                {/* Tooltip on hover */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                  <div className="bg-black/90 backdrop-blur-sm rounded-lg p-2 border border-white/20">
                    <p className="text-white font-semibold text-sm">{zone.name}</p>
                    <p className="text-xs text-gray-400">{zone.surgeMultiplier}x surge</p>
                  </div>
                </div>
              </motion.div>
            );
          })}

          {/* Legend */}
          <div className="absolute bottom-4 left-4 bg-black/80 backdrop-blur-sm rounded-lg p-3 border border-white/20">
            <p className="text-white font-semibold text-sm mb-2">Demand Level</p>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <p className="text-xs text-gray-300">Very High (80-100%)</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                <p className="text-xs text-gray-300">High (60-80%)</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <p className="text-xs text-gray-300">Medium (40-60%)</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <p className="text-xs text-gray-300">Low (0-40%)</p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Zone Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredZones.map((zone, index) => {
          const demandInfo = getDemandLabel(zone.demand);
          return (
            <motion.div
              key={zone.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card
                className={`p-4 cursor-pointer transition-all hover:scale-105 ${
                  selectedZone?.id === zone.id
                    ? 'ring-2 ring-purple-500 bg-purple-500/10'
                    : 'bg-gray-800/50'
                } border-gray-700/30`}
                onClick={() => setSelectedZone(zone)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-bold text-white">{zone.name}</h4>
                    <Badge
                      variant="outline"
                      className={`mt-1 text-xs border-${demandInfo.color}-500/30 text-${demandInfo.color}-400`}
                    >
                      {demandInfo.label} Demand
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1">
                    {zone.trending === 'up' && <TrendingUp className="w-4 h-4 text-green-400" />}
                    {zone.trending === 'down' && <TrendingUp className="w-4 h-4 text-red-400 rotate-180" />}
                    {zone.trending === 'stable' && <Activity className="w-4 h-4 text-gray-400" />}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Surge Multiplier</span>
                    <span className="text-orange-400 font-semibold">{zone.surgeMultiplier.toFixed(1)}x</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Pending Requests</span>
                    <span className="text-white font-semibold">{zone.pendingRequests}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Active Drivers</span>
                    <span className="text-white font-semibold">{zone.activeDrivers}</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Avg Earnings</span>
                    <span className="text-green-400 font-semibold">${zone.avgEarnings}/hr</span>
                  </div>
                </div>

                <Button
                  size="sm"
                  className="w-full mt-3 bg-linear-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
                >
                  <Navigation className="w-4 h-4 mr-2" />
                  Navigate Here
                </Button>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
