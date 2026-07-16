import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Accessibility, Volume2, Eye, Type, Car, Phone, Navigation, CheckCircle } from 'lucide-react';
import { Switch } from '../../../components/ui/switch';
import { Label } from '../../../components/ui/label';
import { Slider } from '../../../components/ui/slider';
import { toast } from 'sonner';

export function AccessibilityHub({ onBack }: { onBack: () => void }) {
  const [fontSize, setFontSize] = useState(16);
  const [highContrast, setHighContrast] = useState(false);
  const [screenReader, setScreenReader] = useState(false);
  const [audioNav, setAudioNav] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-linear-to-r from-orange-600 via-yellow-600 to-amber-600 text-white p-6"
      >
        <div className="max-w-7xl mx-auto">
          <Button onClick={onBack} variant="ghost" className="text-white hover:bg-white/20 mb-4">← Back</Button>
          <div className="flex items-center gap-3 mb-2">
            <Accessibility className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Accessibility Suite</h1>
          </div>
          <p className="text-white/90">Portal for everyone - comprehensive accessibility features</p>
        </div>
      </motion.div>

      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <Card className="p-6">
          <h3 className="text-xl font-bold mb-4">Visual Accessibility</h3>
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-start gap-3">
                <Eye className="w-6 h-6 text-blue-600 mt-1" />
                <div>
                  <Label className="text-base">High Contrast Mode</Label>
                  <p className="text-sm text-muted-foreground">Increase contrast for better visibility</p>
                </div>
              </div>
              <Switch checked={highContrast} onCheckedChange={setHighContrast} />
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-start gap-3">
                <Volume2 className="w-6 h-6 text-green-600 mt-1" />
                <div>
                  <Label className="text-base">Screen Reader Support</Label>
                  <p className="text-sm text-muted-foreground">Optimized for screen reading software</p>
                </div>
              </div>
              <Switch checked={screenReader} onCheckedChange={setScreenReader} />
            </div>

            <div className="p-4 border rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                <Type className="w-6 h-6 text-purple-600" />
                <Label className="text-base">Font Size: {fontSize}px</Label>
              </div>
              <Slider
                value={[fontSize]}
                onValueChange={([value]: number[]) => setFontSize(value)}
                min={12}
                max={24}
                step={2}
              />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-xl font-bold mb-4">Audio & Navigation</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-start gap-3">
                <Navigation className="w-6 h-6 text-blue-600 mt-1" />
                <div>
                  <Label className="text-base">Audio Navigation</Label>
                  <p className="text-sm text-muted-foreground">Voice-guided navigation for visually impaired</p>
                </div>
              </div>
              <Switch checked={audioNav} onCheckedChange={setAudioNav} />
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-start gap-3">
                <Phone className="w-6 h-6 text-green-600 mt-1" />
                <div>
                  <Label className="text-base">Voice Commands</Label>
                  <p className="text-sm text-muted-foreground">Control app with voice</p>
                </div>
              </div>
              <Switch defaultChecked />
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-xl font-bold mb-4">Vehicle Accessibility</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg bg-blue-50 dark:bg-blue-950/20">
              <div className="flex items-start gap-3">
                <Car className="w-6 h-6 text-blue-600 mt-1" />
                <div>
                  <Label className="text-base">Wheelchair Accessible Vehicles</Label>
                  <p className="text-sm text-muted-foreground">Filter for wheelchair-accessible rides</p>
                </div>
              </div>
              <Switch defaultChecked />
            </div>

            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold mb-3">Delivery Instructions</h4>
              <textarea 
                className="w-full p-3 border rounded-lg"
                rows={3}
                placeholder="E.g., 'Ring doorbell twice', 'Leave at accessible entrance', etc."
              ></textarea>
            </div>
          </div>
        </Card>

        <Button 
          size="lg" 
          className="w-full"
          onClick={() => toast.success('Accessibility settings saved!')}
        >
          <CheckCircle className="w-4 h-4 mr-2" />
          Save Accessibility Preferences
        </Button>
      </div>
    </div>
  );
}
