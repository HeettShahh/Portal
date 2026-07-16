import { useState } from 'react';
import { Card } from '../../../../components/ui/card';
import { Button } from '../../../../components/ui/button';
import { Calendar, Clock, CheckCircle } from 'lucide-react';

interface Props {
  onBack: () => void;
}

export function SchedulingHub({ onBack }: Props) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-2">
              <Calendar className="w-8 h-8 text-cyan-500" />
              Scheduling
            </h1>
            <p className="text-slate-400">Schedule and manage your deliveries</p>
          </div>
          <Button onClick={onBack} variant="outline">Back</Button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="bg-slate-700 border-slate-600 p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-cyan-500" />
              Schedule Deliveries
            </h3>
            <p className="text-slate-300 mb-4">Plan your deliveries in advance with flexible scheduling.</p>
            <Button className="w-full">Schedule Now</Button>
          </Card>

          <Card className="bg-slate-700 border-slate-600 p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-yellow-500" />
              Time Windows
            </h3>
            <p className="text-slate-300 mb-4">Set preferred delivery time windows.</p>
            <Button className="w-full">Manage Windows</Button>
          </Card>

          <Card className="bg-slate-700 border-slate-600 p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              Recurring Deliveries
            </h3>
            <p className="text-slate-300 mb-4">Set up recurring delivery schedules.</p>
            <Button className="w-full">Set Recurring</Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
