import { useState } from 'react';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Users, Shield, Zap } from 'lucide-react';

interface Props {
  onBack: () => void;
}

export function FamilyAccountsHub({ onBack }: Props) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-2">
              <Users className="w-8 h-8 text-pink-500" />
              Family Accounts
            </h1>
            <p className="text-slate-400">Manage deliveries for your entire household</p>
          </div>
          <Button onClick={onBack} variant="outline">Back</Button>
        </div>

        {/* Overview */}
        <Card className="bg-slate-700 border-slate-600 p-6 mb-8">
          <h2 className="text-2xl font-bold mb-4">Unified Family Management</h2>
          <p className="text-slate-300">
            Set up a single account to manage deliveries for all family members. 
            Each member has their own profile while benefiting from shared features like combined rewards and group discounts.
          </p>
        </Card>

        {/* Features */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card className="bg-slate-700 border-slate-600 p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-pink-500" />
              Member Management
            </h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>✓ Add up to 10 family members</li>
              <li>✓ Individual profiles and preferences</li>
              <li>✓ Parental controls</li>
              <li>✓ Activity monitoring</li>
            </ul>
          </Card>

          <Card className="bg-slate-700 border-slate-600 p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-yellow-500" />
              Shared Benefits
            </h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>✓ Combined reward points</li>
              <li>✓ Family subscription plans</li>
              <li>✓ Group discounts</li>
              <li>✓ Shared payment methods</li>
            </ul>
          </Card>

          <Card className="bg-slate-700 border-slate-600 p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-500" />
              Parental Controls
            </h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>✓ Spending limits</li>
              <li>✓ Delivery restrictions</li>
              <li>✓ Time-based controls</li>
              <li>✓ Approval workflows</li>
            </ul>
          </Card>

          <Card className="bg-slate-700 border-slate-600 p-6">
            <h3 className="text-xl font-bold mb-4">Security & Privacy</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>✓ Individual authentication</li>
              <li>✓ Transaction logs</li>
              <li>✓ Privacy settings per member</li>
              <li>✓ Secure payment handling</li>
            </ul>
          </Card>
        </div>

        {/* How to Get Started */}
        <Card className="bg-slate-700 border-slate-600 p-6">
          <h2 className="text-2xl font-bold mb-4">Getting Started</h2>
          <div className="space-y-3">
            <div className="flex gap-3">
              <div className="bg-pink-500 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 text-sm font-bold">1</div>
              <p>Create your family account or upgrade existing account</p>
            </div>
            <div className="flex gap-3">
              <div className="bg-pink-500 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 text-sm font-bold">2</div>
              <p>Invite family members via email or code</p>
            </div>
            <div className="flex gap-3">
              <div className="bg-pink-500 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 text-sm font-bold">3</div>
              <p>Set up profiles and preferences for each member</p>
            </div>
            <div className="flex gap-3">
              <div className="bg-pink-500 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 text-sm font-bold">4</div>
              <p>Configure parental controls and security settings</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
