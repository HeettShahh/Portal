import { useState } from 'react';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Shield, AlertCircle, CheckCircle } from 'lucide-react';

interface Props {
  onBack: () => void;
}

export function PackageInsuranceHub({ onBack }: Props) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-2">
              <Shield className="w-8 h-8 text-blue-500" />
              Package Insurance
            </h1>
            <p className="text-slate-400">Protect your deliveries with comprehensive coverage</p>
          </div>
          <Button onClick={onBack} variant="outline">Back</Button>
        </div>

        {/* Insurance Plans */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {[
            {
              name: 'Basic',
              price: 'Free',
              coverage: '$100',
              features: ['Damage coverage', 'Loss protection', '24/7 support']
            },
            {
              name: 'Premium',
              price: '$2.99',
              coverage: '$1,000',
              features: ['Full coverage', 'Priority claims', 'Same-day resolution']
            },
            {
              name: 'Enterprise',
              price: 'Custom',
              coverage: 'Unlimited',
              features: ['Custom coverage', 'Dedicated support', 'Business solutions']
            }
          ].map((plan, idx) => (
            <Card key={idx} className="bg-slate-700 border-slate-600 p-6">
              <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
              <p className="text-2xl font-bold text-blue-400 mb-4">{plan.price}</p>
              <p className="text-sm text-slate-400 mb-4">Coverage: <span className="text-green-400">{plan.coverage}</span></p>
              <ul className="space-y-2 mb-6">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button className="w-full" variant="default">
                Select Plan
              </Button>
            </Card>
          ))}
        </div>

        {/* Coverage Details */}
        <Card className="bg-slate-700 border-slate-600 p-6 mb-8">
          <h2 className="text-2xl font-bold mb-4">What's Covered</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex gap-3">
              <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
              <div>
                <p className="font-semibold">Physical Damage</p>
                <p className="text-sm text-slate-400">Covers breakage and damage during transit</p>
              </div>
            </div>
            <div className="flex gap-3">
              <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
              <div>
                <p className="font-semibold">Loss or Theft</p>
                <p className="text-sm text-slate-400">Protection against missing or stolen items</p>
              </div>
            </div>
            <div className="flex gap-3">
              <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
              <div>
                <p className="font-semibold">Weather Damage</p>
                <p className="text-sm text-slate-400">Coverage for weather-related damage</p>
              </div>
            </div>
            <div className="flex gap-3">
              <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
              <div>
                <p className="font-semibold">Contamination</p>
                <p className="text-sm text-slate-400">Protection against contamination</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Important Notice */}
        <Card className="bg-amber-900/20 border-amber-700 p-6">
          <div className="flex gap-3">
            <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0" />
            <div>
              <p className="font-semibold text-amber-400">Important</p>
              <p className="text-sm text-amber-200">
                Claims must be filed within 24 hours of delivery. Ensure proper packaging for optimal coverage.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
