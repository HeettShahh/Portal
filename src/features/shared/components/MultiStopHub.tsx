import { useState } from 'react';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { AlertTriangle, Map, AlertCircle } from 'lucide-react';

interface Props {
  onBack: () => void;
}

export function MultiStopHub({ onBack }: Props) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-2">
              <Map className="w-8 h-8 text-purple-500" />
              Multi-Stop Delivery
            </h1>
            <p className="text-slate-400">Optimize deliveries across multiple locations</p>
          </div>
          <Button onClick={onBack} variant="outline">Back</Button>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card className="bg-slate-700 border-slate-600 p-6">
            <h3 className="text-xl font-bold mb-4">Route Optimization</h3>
            <p className="text-slate-300 mb-4">
              Our AI automatically calculates the most efficient route for your stops.
            </p>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>✓ Dynamic route planning</li>
              <li>✓ Real-time optimization</li>
              <li>✓ Cost reduction</li>
            </ul>
          </Card>

          <Card className="bg-slate-700 border-slate-600 p-6">
            <h3 className="text-xl font-bold mb-4">Batch Scheduling</h3>
            <p className="text-slate-300 mb-4">
              Combine multiple deliveries into optimized batches.
            </p>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>✓ Group deliveries</li>
              <li>✓ Time windows</li>
              <li>✓ Priority handling</li>
            </ul>
          </Card>
        </div>

        {/* How It Works */}
        <Card className="bg-slate-700 border-slate-600 p-6">
          <h2 className="text-2xl font-bold mb-4">How Multi-Stop Works</h2>
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="bg-purple-500 rounded-full w-10 h-10 flex items-center justify-center flex-shrink-0 font-bold">1</div>
              <div>
                <p className="font-semibold">Create Multi-Stop Request</p>
                <p className="text-sm text-slate-400">Add multiple delivery locations to a single request</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="bg-purple-500 rounded-full w-10 h-10 flex items-center justify-center flex-shrink-0 font-bold">2</div>
              <div>
                <p className="font-semibold">Route Optimization</p>
                <p className="text-sm text-slate-400">System calculates the best delivery sequence</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="bg-purple-500 rounded-full w-10 h-10 flex items-center justify-center flex-shrink-0 font-bold">3</div>
              <div>
                <p className="font-semibold">Driver Assignment</p>
                <p className="text-sm text-slate-400">Matched with the best driver for your stops</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="bg-purple-500 rounded-full w-10 h-10 flex items-center justify-center flex-shrink-0 font-bold">4</div>
              <div>
                <p className="font-semibold">Real-time Tracking</p>
                <p className="text-sm text-slate-400">Monitor all stops in real-time with live updates</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
