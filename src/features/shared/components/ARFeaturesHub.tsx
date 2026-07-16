import { motion } from 'framer-motion';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Camera, Package, MapPin, Navigation, Sparkles, Smartphone, Eye, Zap, Info } from 'lucide-react';
import { Badge } from '../../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { toast } from 'sonner';

export function ARFeaturesHub({ onBack }: { onBack: () => void }) {
  return (
    <div className="min-h-screen bg-background">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-linear-to-r from-purple-600 via-pink-600 to-red-600 text-white p-6"
      >
        <div className="max-w-7xl mx-auto">
          <Button onClick={onBack} variant="ghost" className="text-white hover:bg-white/20 mb-4">← Back</Button>
          <div className="flex items-center gap-3 mb-2">
            <Camera className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Augmented Reality Features</h1>
          </div>
          <p className="text-white/90">Experience deliveries in a whole new dimension with AR technology</p>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <Card className="p-6 bg-linear-to-br from-purple-50 to-pink-50 dark:from-purple-950/20">
          <div className="flex items-center gap-3 mb-4">
            <Sparkles className="w-8 h-8 text-purple-600" />
            <div>
              <h2 className="text-2xl font-bold">Next-Gen Delivery Experience</h2>
              <p className="text-muted-foreground">Powered by cutting-edge AR technology</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-white dark:bg-gray-800 rounded-lg text-center">
              <Package className="w-10 h-10 mx-auto mb-2 text-blue-600" />
              <h3 className="font-bold">Preview Placement</h3>
              <p className="text-sm text-muted-foreground">See if packages fit before delivery</p>
            </div>
            <div className="p-4 bg-white dark:bg-gray-800 rounded-lg text-center">
              <Eye className="w-10 h-10 mx-auto mb-2 text-green-600" />
              <h3 className="font-bold">Live Tracking</h3>
              <p className="text-sm text-muted-foreground">Point to see driver's real location</p>
            </div>
            <div className="p-4 bg-white dark:bg-gray-800 rounded-lg text-center">
              <Navigation className="w-10 h-10 mx-auto mb-2 text-purple-600" />
              <h3 className="font-bold">AR Navigation</h3>
              <p className="text-sm text-muted-foreground">Drivers get AR route guidance</p>
            </div>
          </div>
        </Card>

        <Tabs defaultValue="preview" className="space-y-6">
          <TabsList className="grid grid-cols-3 w-full max-w-2xl">
            <TabsTrigger value="preview">Package Preview</TabsTrigger>
            <TabsTrigger value="driver">Driver Location</TabsTrigger>
            <TabsTrigger value="navigation">AR Navigation</TabsTrigger>
          </TabsList>

          <TabsContent value="preview" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4">AR Package Placement Preview</h3>
              <div className="aspect-video bg-linear-to-br from-blue-100 to-purple-100 dark:from-blue-950/20 dark:to-purple-950/20 rounded-lg flex items-center justify-center mb-4">
                <div className="text-center">
                  <Camera className="w-16 h-16 mx-auto mb-4 text-purple-600" />
                  <p className="font-semibold mb-2">Camera Preview Area</p>
                  <p className="text-sm text-muted-foreground">Point camera at delivery location</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <Info className="w-5 h-5 text-blue-600" />
                    How it works
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1 ml-7">
                    <li>• Open camera and point at delivery spot</li>
                    <li>• See 3D preview of your package in real space</li>
                    <li>• Check if it fits and looks good</li>
                    <li>• Confirm delivery location</li>
                  </ul>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <Button variant="outline">
                    <Package className="w-4 h-4 mr-2" />
                    Small
                  </Button>
                  <Button variant="outline">
                    <Package className="w-4 h-4 mr-2" />
                    Medium
                  </Button>
                  <Button variant="outline">
                    <Package className="w-4 h-4 mr-2" />
                    Large
                  </Button>
                </div>
                <Button className="w-full" onClick={() => toast.info('AR preview requires camera access')}>
                  <Camera className="w-4 h-4 mr-2" />
                  Start AR Preview
                </Button>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="driver" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4">AR Driver Location</h3>
              <div className="aspect-video bg-linear-to-br from-green-100 to-emerald-100 dark:from-green-950/20 dark:to-emerald-950/20 rounded-lg flex items-center justify-center mb-4 relative">
                <div className="text-center">
                  <Smartphone className="w-16 h-16 mx-auto mb-4 text-green-600" />
                  <p className="font-semibold mb-2">AR Camera View</p>
                  <p className="text-sm text-muted-foreground">Point camera to see driver approaching</p>
                </div>
                <div className="absolute top-4 right-4">
                  <Badge className="bg-green-600 text-white">
                    <Zap className="w-3 h-3 mr-1" />
                    Live
                  </Badge>
                </div>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 border rounded-lg">
                    <MapPin className="w-6 h-6 mb-2 text-blue-600" />
                    <div className="font-semibold">2.3 miles away</div>
                    <div className="text-xs text-muted-foreground">Arriving in 8 min</div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <Navigation className="w-6 h-6 mb-2 text-green-600" />
                    <div className="font-semibold">Heading North</div>
                    <div className="text-xs text-muted-foreground">On Main Street</div>
                  </div>
                </div>
                <div className="p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
                  <h4 className="font-semibold mb-2">AR Features</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• See driver's car in 3D overlay</li>
                    <li>• Real-time distance indicator</li>
                    <li>• Direction arrows in camera view</li>
                    <li>• ETA countdown timer</li>
                  </ul>
                </div>
                <Button className="w-full" onClick={() => toast.info('AR tracking requires camera access')}>
                  <Eye className="w-4 h-4 mr-2" />
                  Launch AR Tracking
                </Button>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="navigation" className="space-y-6">
            <Card className="p-6 bg-linear-to-br from-purple-50 to-pink-50 dark:from-purple-950/20">
              <Badge className="mb-4 bg-purple-100 text-purple-700">For Drivers</Badge>
              <h3 className="text-xl font-bold mb-4">AR Navigation for Drivers</h3>
              <div className="aspect-video bg-linear-to-br from-purple-200 to-blue-200 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg flex items-center justify-center mb-4">
                <div className="text-center">
                  <Navigation className="w-16 h-16 mx-auto mb-4 text-purple-600" />
                  <p className="font-semibold mb-2">Windshield AR View</p>
                  <p className="text-sm text-muted-foreground">Turn-by-turn directions overlaid on road</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-white dark:bg-gray-800 rounded-lg">
                    <h4 className="font-semibold mb-2">Smart Features</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Virtual arrows on road</li>
                      <li>• Lane guidance overlays</li>
                      <li>• Destination highlights</li>
                      <li>• Parking spot finder</li>
                    </ul>
                  </div>
                  <div className="p-4 bg-white dark:bg-gray-800 rounded-lg">
                    <h4 className="font-semibold mb-2">Safety First</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Hands-free operation</li>
                      <li>• Voice commands</li>
                      <li>• Minimal distraction</li>
                      <li>• Auto dim at night</li>
                    </ul>
                  </div>
                </div>
                <Button className="w-full" disabled>
                  <Navigation className="w-4 h-4 mr-2" />
                  Available for Drivers Only
                </Button>
              </div>
            </Card>
          </TabsContent>
        </Tabs>

        <Card className="p-6 bg-linear-to-r from-purple-600 to-pink-600 text-white border-0">
          <div className="flex items-center gap-4">
            <Sparkles className="w-12 h-12" />
            <div className="flex-1">
              <h3 className="text-xl font-bold mb-1">The Future of Delivery is Here</h3>
              <p className="text-white/90">
                AR features provide an immersive, intuitive delivery experience that goes beyond traditional tracking
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
