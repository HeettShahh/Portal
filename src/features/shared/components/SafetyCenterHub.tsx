import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Shield, AlertCircle, Phone, MapPin, Users, Share2, Bell, CheckCircle, Clock, Star } from 'lucide-react';
import { Badge } from '../../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { Switch } from '../../../components/ui/switch';
import { toast } from 'sonner';

export function SafetyCenterHub({ onBack }: { onBack: () => void }) {
  const [sosEnabled, setSosEnabled] = useState(true);
  const [trustedContacts, setTrustedContacts] = useState([
    { id: '1', name: 'Mom', phone: '+1 (555) 123-4567', email: 'mom@email.com' },
    { id: '2', name: 'Best Friend', phone: '+1 (555) 987-6543', email: 'friend@email.com' }
  ]);
  const [autoShare, setAutoShare] = useState(false);

  const activateSOS = () => {
    toast.error('🚨 EMERGENCY SOS ACTIVATED! \nContacting trusted contacts and Portal support...', {
      duration: 5000
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-linear-to-r from-red-600 via-orange-600 to-yellow-600 text-white p-6"
      >
        <div className="max-w-7xl mx-auto">
          <Button onClick={onBack} variant="ghost" className="text-white hover:bg-white/20 mb-4">← Back</Button>
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Safety & Trust Center</h1>
          </div>
          <p className="text-white/90">Your safety is our top priority - comprehensive protection features</p>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Emergency SOS */}
        <Card className="p-6 border-2 border-red-500 bg-linear-to-br from-red-50 to-orange-50 dark:from-red-950/20">
          <div className="text-center">
            <AlertCircle className="w-16 h-16 mx-auto mb-4 text-red-600" />
            <h2 className="text-2xl font-bold mb-2">Emergency SOS</h2>
            <p className="text-muted-foreground mb-6">Press and hold for 3 seconds in an emergency</p>
            <Button
              size="lg"
              className="bg-red-600 hover:bg-red-700 text-white text-xl px-12 py-6"
              onClick={activateSOS}
            >
              <Phone className="w-6 h-6 mr-2" />
              ACTIVATE SOS
            </Button>
            <p className="text-xs text-muted-foreground mt-4">
              Will notify: Portal Support, Emergency Services (if enabled), Trusted Contacts
            </p>
          </div>
        </Card>

        <Tabs defaultValue="contacts" className="space-y-6">
          <TabsList className="grid grid-cols-4 w-full max-w-3xl">
            <TabsTrigger value="contacts">Trusted Contacts</TabsTrigger>
            <TabsTrigger value="sharing">Journey Sharing</TabsTrigger>
            <TabsTrigger value="driver">Driver Safety</TabsTrigger>
            <TabsTrigger value="incident">Report Incident</TabsTrigger>
          </TabsList>

          <TabsContent value="contacts" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4">Manage Trusted Contacts</h3>
              <div className="space-y-4 mb-6">
                {trustedContacts.map((contact) => (
                  <div key={contact.id} className="flex items-center gap-4 p-4 border rounded-lg">
                    <div className="bg-blue-100 dark:bg-blue-900/50 p-3 rounded-full">
                      <Users className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold">{contact.name}</h4>
                      <p className="text-sm text-muted-foreground">{contact.phone}</p>
                      <p className="text-xs text-muted-foreground">{contact.email}</p>
                    </div>
                    <Button variant="outline" size="sm">Remove</Button>
                  </div>
                ))}
              </div>
              <Button className="w-full">
                <Users className="w-4 h-4 mr-2" />
                Add Trusted Contact
              </Button>
            </Card>

            <Card className="p-6 bg-blue-50 dark:bg-blue-950/20">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="font-bold">Auto-notify on Rides</h4>
                  <p className="text-sm text-muted-foreground">Automatically share rides with trusted contacts</p>
                </div>
                <Switch checked={autoShare} onCheckedChange={setAutoShare} />
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="sharing" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4">Live Journey Sharing</h3>
              <div className="space-y-4">
                <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
                  <div className="flex items-center gap-3 mb-3">
                    <MapPin className="w-6 h-6 text-green-600" />
                    <div>
                      <h4 className="font-bold">Active Ride Sharing</h4>
                      <p className="text-sm text-muted-foreground">Mom is following your ride</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">Stop Sharing</Button>
                    <Button variant="outline" size="sm">
                      <Share2 className="w-4 h-4 mr-1" />
                      Share with More
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border rounded-lg text-center">
                    <Clock className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                    <h5 className="font-semibold mb-1">Real-Time ETA</h5>
                    <p className="text-sm text-muted-foreground">Contacts see live arrival time</p>
                  </div>
                  <div className="p-4 border rounded-lg text-center">
                    <MapPin className="w-8 h-8 mx-auto mb-2 text-green-600" />
                    <h5 className="font-semibold mb-1">Live Location</h5>
                    <p className="text-sm text-muted-foreground">See driver's exact position</p>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="driver" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4">Driver Background & Safety</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
                  <CheckCircle className="w-12 h-12 text-green-600" />
                  <div className="flex-1">
                    <h4 className="font-bold">Background Check Verified</h4>
                    <p className="text-sm text-muted-foreground">All drivers pass comprehensive screening</p>
                  </div>
                  <Badge className="bg-green-100 text-green-700">✓ Verified</Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 border rounded-lg text-center">
                    <Star className="w-8 h-8 mx-auto mb-2 text-yellow-600" />
                    <div className="text-2xl font-bold">4.9</div>
                    <div className="text-xs text-muted-foreground">Driver Rating</div>
                  </div>
                  <div className="p-4 border rounded-lg text-center">
                    <CheckCircle className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                    <div className="text-2xl font-bold">2,450</div>
                    <div className="text-xs text-muted-foreground">Completed Trips</div>
                  </div>
                  <div className="p-4 border rounded-lg text-center">
                    <Shield className="w-8 h-8 mx-auto mb-2 text-green-600" />
                    <div className="text-2xl font-bold">5 yrs</div>
                    <div className="text-xs text-muted-foreground">Experience</div>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="incident" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4">Report Safety Incident</h3>
              <div className="space-y-4">
                <div>
                  <Label>Incident Type</Label>
                  <select className="w-full p-2 border rounded-lg">
                    <option>Unsafe Driving</option>
                    <option>Inappropriate Behavior</option>
                    <option>Vehicle Condition</option>
                    <option>Route Deviation</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <Label>Description</Label>
                  <textarea className="w-full p-2 border rounded-lg" rows={4} placeholder="Please describe what happened..."></textarea>
                </div>
                <div>
                  <Label>Upload Evidence (Optional)</Label>
                  <div className="border-2 border-dashed rounded-lg p-8 text-center">
                    <p className="text-sm text-muted-foreground">Photos or videos</p>
                  </div>
                </div>
                <Button className="w-full bg-red-600 hover:bg-red-700" onClick={() => toast.success('Incident reported. Our safety team will review immediately.')}>
                  <AlertCircle className="w-4 h-4 mr-2" />
                  Submit Report
                </Button>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
