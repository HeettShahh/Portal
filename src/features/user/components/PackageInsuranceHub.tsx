import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Shield, Camera, FileText, DollarSign, CheckCircle, Package, AlertTriangle, Upload, Download } from 'lucide-react';
import { Badge } from '../../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { toast } from 'sonner';
import { Textarea } from '../../../components/ui/textarea';
import { Progress } from '../../../components/ui/progress';

export function PackageInsuranceHub({ onBack }: { onBack: () => void }) {
  const [declaredValue, setDeclaredValue] = useState('');
  const [insuranceClaims, setInsuranceClaims] = useState([
    { id: '1', packageId: 'PKG-123', value: 500, status: 'approved', date: '2024-01-15' },
    { id: '2', packageId: 'PKG-456', value: 200, status: 'pending', date: '2024-01-20' }
  ]);

  return (
    <div className="min-h-screen bg-background">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-linear-to-r from-blue-600 via-cyan-600 to-teal-600 text-white p-6"
      >
        <div className="max-w-7xl mx-auto">
          <Button onClick={onBack} variant="ghost" className="text-white hover:bg-white/20 mb-4">← Back</Button>
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Package Insurance & Proof System</h1>
          </div>
          <p className="text-white/90">Protect your valuables with comprehensive insurance and proof of delivery</p>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-6 text-center bg-linear-to-br from-blue-50 to-cyan-50 dark:from-blue-950/20">
            <Shield className="w-12 h-12 mx-auto mb-3 text-blue-600" />
            <div className="text-3xl font-bold mb-1">$5,000</div>
            <div className="text-sm text-muted-foreground">Max Coverage</div>
          </Card>
          <Card className="p-6 text-center bg-linear-to-br from-green-50 to-emerald-50 dark:from-green-950/20">
            <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-600" />
            <div className="text-3xl font-bold mb-1">98%</div>
            <div className="text-sm text-muted-foreground">Claim Approval Rate</div>
          </Card>
          <Card className="p-6 text-center bg-linear-to-br from-purple-50 to-pink-50 dark:from-purple-950/20">
            <Camera className="w-12 h-12 mx-auto mb-3 text-purple-600" />
            <div className="text-3xl font-bold mb-1">Photo</div>
            <div className="text-sm text-muted-foreground">Proof at Every Step</div>
          </Card>
        </div>

        <Tabs defaultValue="declare" className="space-y-6">
          <TabsList className="grid grid-cols-4 w-full max-w-3xl">
            <TabsTrigger value="declare">Declare Value</TabsTrigger>
            <TabsTrigger value="proof">Proof System</TabsTrigger>
            <TabsTrigger value="claims">File Claim</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>

          <TabsContent value="declare" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4">Declare Package Value</h3>
              <div className="space-y-4">
                <div>
                  <Label>Package Value (USD)</Label>
                  <Input
                    type="number"
                    placeholder="Enter value"
                    value={declaredValue}
                    onChange={(e) => setDeclaredValue(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Item Description</Label>
                  <Textarea placeholder="Describe the contents" />
                </div>
                <div>
                  <Label>Upload Photos (Optional)</Label>
                  <div className="border-2 border-dashed rounded-lg p-8 text-center">
                    <Upload className="w-12 h-12 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">Click to upload or drag and drop</p>
                  </div>
                </div>
                <div className="p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold">Insurance Premium</span>
                    <span className="text-2xl font-bold text-blue-600">
                      ${declaredValue ? (parseFloat(declaredValue) * 0.02).toFixed(2) : '0.00'}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">2% of declared value</p>
                </div>
                <Button className="w-full" onClick={() => toast.success('Insurance added to package!')}>
                  <Shield className="w-4 h-4 mr-2" />
                  Add Insurance
                </Button>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="proof" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4">Photo Documentation</h3>
              <div className="space-y-4">
                {[
                  { stage: 'Package Pickup', time: '10:30 AM', status: 'Completed', icon: Package },
                  { stage: 'In Transit', time: '11:15 AM', status: 'Completed', icon: Camera },
                  { stage: 'Delivery', time: '2:45 PM', status: 'Pending', icon: CheckCircle }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-4 p-4 border rounded-lg">
                    <div className={`${item.status === 'Completed' ? 'bg-green-100' : 'bg-gray-100'} p-3 rounded-lg`}>
                      <item.icon className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold">{item.stage}</h4>
                      <p className="text-sm text-muted-foreground">{item.time}</p>
                    </div>
                    <Badge className={item.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}>
                      {item.status}
                    </Badge>
                    {item.status === 'Completed' && (
                      <Button size="sm" variant="outline">View Photo</Button>
                    )}
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6 bg-linear-to-br from-purple-50 to-pink-50 dark:from-purple-950/20">
              <h4 className="font-bold mb-2">Digital Signature</h4>
              <p className="text-sm text-muted-foreground mb-4">
                Delivery requires recipient signature for proof of delivery
              </p>
              <div className="border-2 rounded-lg p-8 bg-white dark:bg-gray-800 text-center">
                <FileText className="w-12 h-12 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm">Signature will be captured at delivery</p>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="claims" className="space-y-6">
            <Card className="p-6">
              <h3 className="text-xl font-bold mb-4">File Insurance Claim</h3>
              <div className="space-y-4">
                <div>
                  <Label>Package ID</Label>
                  <Input placeholder="PKG-XXXXXX" />
                </div>
                <div>
                  <Label>Issue Type</Label>
                  <select className="w-full p-2 border rounded-lg">
                    <option>Lost Package</option>
                    <option>Damaged Contents</option>
                    <option>Partial Delivery</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea placeholder="Describe what happened" rows={4} />
                </div>
                <div>
                  <Label>Upload Evidence</Label>
                  <div className="border-2 border-dashed rounded-lg p-8 text-center">
                    <Camera className="w-12 h-12 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">Photos of damage or issue</p>
                  </div>
                </div>
                <Button className="w-full" onClick={() => toast.success('Claim submitted! We\'ll review within 24 hours.')}>
                  Submit Claim
                </Button>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            {insuranceClaims.map((claim) => (
              <Card key={claim.id} className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold">{claim.packageId}</h4>
                    <p className="text-sm text-muted-foreground">Claimed Value: ${claim.value}</p>
                    <p className="text-xs text-muted-foreground">{claim.date}</p>
                  </div>
                  <Badge className={claim.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}>
                    {claim.status}
                  </Badge>
                </div>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
