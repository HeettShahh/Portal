import { useState } from 'react';
import { Card } from '../../../../components/ui/card';
import { Button } from '../../../../components/ui/button';
import { DollarSign, TrendingDown, BarChart3 } from 'lucide-react';

interface Props {
  onBack: () => void;
}

export function PriceComparisonHub({ onBack }: Props) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-2">
              <DollarSign className="w-8 h-8 text-green-500" />
              Price Comparison
            </h1>
            <p className="text-slate-400">Get the best rates for your deliveries</p>
          </div>
          <Button onClick={onBack} variant="outline">Back</Button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="bg-slate-700 border-slate-600 p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-500" />
              Compare Quotes
            </h3>
            <p className="text-slate-300 mb-4">See quotes from multiple services side by side.</p>
            <Button className="w-full">Get Quotes</Button>
          </Card>

          <Card className="bg-slate-700 border-slate-600 p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-green-500" />
              Price Alerts
            </h3>
            <p className="text-slate-300 mb-4">Get notified when prices drop for your usual routes.</p>
            <Button className="w-full">Set Alerts</Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
