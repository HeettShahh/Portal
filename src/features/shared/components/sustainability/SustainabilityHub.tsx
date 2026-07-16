import { useState } from 'react'
import { Card } from '../../../../components/ui/card';
import { Button } from '../../../../components/ui/button';
import { Leaf, TrendingDown, Award } from 'lucide-react';

interface Props {
  onBack: () => void;
}

export function SustainabilityHub({ onBack }: Props) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-2">
              <Leaf className="w-8 h-8 text-green-500" />
              Sustainability
            </h1>
            <p className="text-slate-400">Make eco-friendly delivery choices</p>
          </div>
          <Button onClick={onBack} variant="outline">Back</Button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="bg-slate-700 border-slate-600 p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Leaf className="w-5 h-5 text-green-500" />
              Eco-Friendly Options
            </h3>
            <p className="text-slate-300 mb-4">Choose sustainable delivery methods and packaging.</p>
            <Button className="w-full">View Options</Button>
          </Card>

          <Card className="bg-slate-700 border-slate-600 p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <TrendingDown className="w-5 h-5 text-blue-500" />
              Carbon Tracking
            </h3>
            <p className="text-slate-300 mb-4">Track your delivery carbon footprint.</p>
            <Button className="w-full">View Impact</Button>
          </Card>

          <Card className="bg-slate-700 border-slate-600 p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              Green Rewards
            </h3>
            <p className="text-slate-300 mb-4">Earn badges and rewards for eco-friendly choices.</p>
            <Button className="w-full">Explore Rewards</Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
