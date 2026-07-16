import { useState } from 'react';
import { Card } from '../../../../components/ui/card';
import { Button } from '../../../../components/ui/button';
import { Users, Share2, Heart } from 'lucide-react';

interface Props {
  onBack: () => void;
}

export function SocialHub({ onBack }: Props) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-2">
              <Users className="w-8 h-8 text-rose-500" />
              Social Features
            </h1>
            <p className="text-slate-400">Connect and collaborate with others</p>
          </div>
          <Button onClick={onBack} variant="outline">Back</Button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="bg-slate-700 border-slate-600 p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Share2 className="w-5 h-5 text-blue-500" />
              Share & Refer
            </h3>
            <p className="text-slate-300 mb-4">Invite friends and earn rewards together.</p>
            <Button className="w-full">Share Referral</Button>
          </Card>

          <Card className="bg-slate-700 border-slate-600 p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-500" />
              Communities
            </h3>
            <p className="text-slate-300 mb-4">Join local communities and special interest groups.</p>
            <Button className="w-full">Explore Communities</Button>
          </Card>

          <Card className="bg-slate-700 border-slate-600 p-6">
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Heart className="w-5 h-5 text-red-500" />
              Social Giving
            </h3>
            <p className="text-slate-300 mb-4">Donate and support causes you care about.</p>
            <Button className="w-full">Give Back</Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
