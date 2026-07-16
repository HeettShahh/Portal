import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { MapPin, Plus, Trash2, Navigation, DollarSign, Clock, TrendingUp, Route } from 'lucide-react';
import { Badge } from '../../../components/ui/badge';
import { toast } from 'sonner';

export function MultiStopHub({ onBack }: { onBack: () => void }) {
  const [stops, setStops] = useState([
    { id: '1', address: '123 Main St', type: 'pickup', order: 1 },
    { id: '2', address: '456 Oak Ave', type: 'dropoff', order: 2 }
  ]);

  const addStop = () => {
    setStops([...stops, { id: Date.now().toString(), address: '', type: 'dropoff', order: stops.length + 1 }]);
  };

  const totalCost = stops.length * 8.50 + 5;
  const estimatedTime = stops.length * 12;

  return (
    <div className="min-h-screen bg-background">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-linear-to-r from-purple-600 via-pink-600 to-red-600 text-white p-6"
      >
        <div className="max-w-7xl mx-auto">
          <Button onClick={onBack} variant="ghost" className="text-white hover:bg-white/20 mb-4">← Back</Button>
          <div className="flex items-center gap-3 mb-2">
            <Route className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Multi-Stop Journey Builder</h1>
          </div>
          <p className="text-white/90">Plan efficient routes with multiple pickup and dropoff points</p>
        </div>
      </motion.div>

      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <Card className="p-4 text-center">
            <Navigation className="w-8 h-8 mx-auto mb-2 text-blue-600" />
            <div className="text-2xl font-bold">{stops.length}</div>
            <div className="text-sm text-muted-foreground">Total Stops</div>
          </Card>
          <Card className="p-4 text-center">
            <Clock className="w-8 h-8 mx-auto mb-2 text-green-600" />
            <div className="text-2xl font-bold">{estimatedTime}min</div>
            <div className="text-sm text-muted-foreground">Est. Time</div>
          </Card>
          <Card className="p-4 text-center">
            <DollarSign className="w-8 h-8 mx-auto mb-2 text-purple-600" />
            <div className="text-2xl font-bold">${totalCost.toFixed(2)}</div>
            <div className="text-sm text-muted-foreground">Total Cost</div>
          </Card>
        </div>

        <Card className="p-6">
          <h3 className="text-xl font-bold mb-4">Plan Your Route</h3>
          <div className="space-y-3">
            {stops.map((stop, index) => (
              <div key={stop.id} className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  stop.type === 'pickup' ? 'bg-blue-600' : 'bg-green-600'
                } text-white font-bold`}>
                  {index + 1}
                </div>
                <Input
                  placeholder={`${stop.type === 'pickup' ? 'Pickup' : 'Dropoff'} address`}
                  value={stop.address}
                  onChange={(e) => {
                    const updated = stops.map(s => s.id === stop.id ? { ...s, address: e.target.value } : s);
                    setStops(updated);
                  }}
                  className="flex-1"
                />
                <select className="p-2 border rounded-lg">
                  <option>Pickup</option>
                  <option>Dropoff</option>
                </select>
                {stops.length > 2 && (
                  <Button variant="ghost" size="sm" onClick={() => setStops(stops.filter(s => s.id !== stop.id))}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                )}
              </div>
            ))}
          </div>
          <Button onClick={addStop} className="w-full mt-4" variant="outline">
            <Plus className="w-4 h-4 mr-2" />
            Add Stop
          </Button>
        </Card>

        <Card className="p-6 bg-linear-to-br from-purple-50 to-pink-50 dark:from-purple-950/20">
          <h4 className="font-bold mb-4">Route Optimization</h4>
          <div className="flex items-center gap-3 mb-3">
            <TrendingUp className="w-6 h-6 text-green-600" />
            <div>
              <p className="font-semibold">Optimized Route Saves You 8 minutes</p>
              <p className="text-sm text-muted-foreground">We've reordered stops for efficiency</p>
            </div>
          </div>
          <Button className="w-full">
            <Navigation className="w-4 h-4 mr-2" />
            Use Optimized Route
          </Button>
        </Card>

        <Button size="lg" className="w-full" onClick={() => toast.success('Multi-stop journey created!')}>
          Book Multi-Stop Journey
        </Button>
      </div>
    </div>
  );
}
