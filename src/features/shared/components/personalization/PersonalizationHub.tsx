import { useState } from 'react';
import { Card } from '../../../../components/ui/card';
import { Button } from '../../../../components/ui/button';
import { Settings, Palette, Bell } from 'lucide-react';

interface Props {
  onBack: () => void;
}

export function PersonalizationHub({ onBack }: Props) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold mb-2 flex items-center gap-2">
              <Palette className="w-8 h-8 text-indigo-500" />
              Personalization
            </h1>
            <p className="text-slate-400">Customize your Portal experience</p>
          </div>
          <Button onClick={onBack} variant="outline">Back</Button>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="bg-slate-700 border-slate-600 p-6">
            <h3 className="text-xl font-bold mb-4">Theme Preferences</h3>
            <p className="text-slate-300 mb-4">Choose your preferred visual theme and color scheme.</p>
            <Button className="w-full">Customize Theme</Button>
          </Card>

          <Card className="bg-slate-700 border-slate-600 p-6">
            <h3 className="text-xl font-bold mb-4">Notification Settings</h3>
            <p className="text-slate-300 mb-4">Control how and when you receive notifications.</p>
            <Button className="w-full">Manage Notifications</Button>
          </Card>

          <Card className="bg-slate-700 border-slate-600 p-6">
            <h3 className="text-xl font-bold mb-4">Language & Region</h3>
            <p className="text-slate-300 mb-4">Select your preferred language and regional settings.</p>
            <Button className="w-full">Change Settings</Button>
          </Card>

          <Card className="bg-slate-700 border-slate-600 p-6">
            <h3 className="text-xl font-bold mb-4">Accessibility Options</h3>
            <p className="text-slate-300 mb-4">Adjust accessibility features for better usability.</p>
            <Button className="w-full">Explore Options</Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
