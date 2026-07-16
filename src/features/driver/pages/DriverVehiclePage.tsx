import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Bike,
  Car,
  CheckCircle,
  Edit,
  FileText,
  Loader2,
  Save,
  Shield,
  Truck,
  Upload
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { AnimatedCard, AnimatedSection } from '../../../components/common/AnimatedSection';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { auth, db, storage } from '../../../firebaseConfig';

type DriverVehiclePageProps = {
  onBack: () => void;
};

// Data Shape (matches Firestore 'drivers' collection structure)
type VehicleData = {
  vehicleInfo: {
    vehicleType: string;
    vehicleMake: string;
    vehicleModel: string;
    vehicleYear: string;
    vehicleColor: string;
    licensePlate: string;
  };
  insuranceInfo: {
    provider: string;
    policyNumber: string;
    expiryDate: string;
    status: 'active' | 'expired' | 'pending';
  };
  documents: {
    registrationUrl: string | null;
    insuranceUrl: string | null;
  };
};

const defaultVehicleState: VehicleData = {
  vehicleInfo: {
    vehicleType: 'Car',
    vehicleMake: '',
    vehicleModel: '',
    vehicleYear: '',
    vehicleColor: '',
    licensePlate: ''
  },
  insuranceInfo: { 
    provider: '', 
    policyNumber: '', 
    expiryDate: '', 
    status: 'pending' 
  },
  documents: { 
    registrationUrl: null, 
    insuranceUrl: null 
  }
};

export function DriverVehiclePage({ onBack }: DriverVehiclePageProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<VehicleData>(defaultVehicleState);
  
  // Document Upload State
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [selectedDocType, setSelectedDocType] = useState<'registration' | 'insurance' | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 1. Real-Time Data Sync (Single Source of Truth)
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    // Connect to the 'drivers' collection
    const docRef = doc(db, 'drivers', user.uid);

    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const docData = docSnap.data();
        
        // Merge incoming data with default structure
        setData({
          vehicleInfo: { ...defaultVehicleState.vehicleInfo, ...(docData.vehicleInfo || {}) },
          insuranceInfo: { ...defaultVehicleState.insuranceInfo, ...(docData.insuranceInfo || {}) },
          documents: { ...defaultVehicleState.documents, ...(docData.documents || {}) }
        });
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching vehicle data:", error);
      toast.error("Could not load vehicle info");
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // 2. Save Changes to Firestore
  const handleSave = async () => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      // Writes to 'drivers/{uid}' - same doc as Profile and Settings
      await setDoc(doc(db, 'drivers', user.uid), {
        vehicleInfo: data.vehicleInfo,
        insuranceInfo: data.insuranceInfo
      }, { merge: true });
      
      setIsEditing(false);
      toast.success("Vehicle information updated successfully");
    } catch (error: any) {
      console.error("Save failed:", error);
      toast.error("Failed to save changes.");
    }
  };

  // 3. Handle Document Upload
  const handleUploadClick = (type: 'registration' | 'insurance') => {
    setSelectedDocType(type);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedDocType) return;

    const user = auth.currentUser;
    if (!user) return;

    setUploadingDoc(true);
    try {
      // 1. Upload to Storage
      const timestamp = Date.now();
      const storagePath = `drivers/${user.uid}/documents/${selectedDocType}_${timestamp}_${file.name}`;
      const storageRef = ref(storage, storagePath);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadUrl = await getDownloadURL(snapshot.ref);

      // 2. Update Firestore with the new URL
      const fieldToUpdate = selectedDocType === 'registration' 
        ? 'documents.registrationUrl' 
        : 'documents.insuranceUrl';
      
      await setDoc(doc(db, 'drivers', user.uid), {
        documents: {
            [selectedDocType === 'registration' ? 'registrationUrl' : 'insuranceUrl']: downloadUrl
        }
      }, { merge: true });

      toast.success(`${selectedDocType === 'registration' ? 'Registration' : 'Insurance'} uploaded successfully!`);
    } catch (error: any) {
      console.error("Upload error:", error);
      toast.error("Upload failed.");
    } finally {
      setUploadingDoc(false);
      setSelectedDocType(null);
      if (fileInputRef.current) fileInputRef.current.value = ''; // Reset input
    }
  };

  // --- Helpers ---
  const getVehicleIcon = (type: string) => {
    const t = type.toLowerCase();
    if (t.includes('bike') || t.includes('bicycle')) return <Bike className="w-8 h-8 text-blue-600" />;
    if (t.includes('van') || t.includes('truck')) return <Truck className="w-8 h-8 text-blue-600" />;
    return <Car className="w-8 h-8 text-blue-600" />;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active': return <Badge className="bg-green-500">Active</Badge>;
      case 'expired': return <Badge className="bg-red-500">Expired</Badge>;
      default: return <Badge variant="secondary">Pending</Badge>;
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-blue-600" /></div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950">
      
      {/* Hidden File Input for Uploads */}
      <input 
        type="file" 
        ref={fileInputRef} 
        style={{ display: 'none' }} 
        accept=".pdf,image/*"
        onChange={handleFileChange}
      />

      {/* Header */}
      <motion.div 
        className="bg-gradient-to-r bg-blue-600 text-white p-6 sticky top-0 z-40 shadow-lg"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={onBack}
                className="text-white hover:bg-white/10"
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-3xl font-bold">Vehicle Information</h1>
                <p className="text-blue-100 text-sm">Manage your delivery vehicle details</p>
              </div>
            </div>
            {isEditing ? (
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)} className="text-white hover:bg-white/20">Cancel</Button>
                <Button size="sm" variant="secondary" onClick={handleSave} className="gap-2 font-bold text-blue-600">
                    <Save className="w-4 h-4" /> Save Changes
                </Button>
              </div>
            ) : (
              <Button size="sm" variant="secondary" onClick={() => setIsEditing(true)} className="gap-2 text-blue-600 font-medium">
                <Edit className="w-4 h-4" /> Edit Info
              </Button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Content */}
      <AnimatedSection className="p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          
          {/* 1. Vehicle Overview Card */}
          <AnimatedCard delay={0.1}>
            <Card className="border-blue-200 dark:border-blue-800 shadow-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-4 rounded-full bg-blue-50 dark:bg-blue-950">
                      {getVehicleIcon(data.vehicleInfo.vehicleType)}
                    </div>
                    <div>
                      <CardTitle>{data.vehicleInfo.vehicleYear} {data.vehicleInfo.vehicleMake} {data.vehicleInfo.vehicleModel}</CardTitle>
                      <CardDescription className="mt-1 font-mono">
                        {data.vehicleInfo.licensePlate} • {data.vehicleInfo.vehicleColor}
                      </CardDescription>
                    </div>
                  </div>
                  {!isEditing && (
                    <Badge className="bg-blue-600 text-sm px-3 py-1">
                      <CheckCircle className="w-3 h-3 mr-2" />
                      Verified
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {isEditing ? (
                  <div className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <Label>Make</Label>
                        <Input
                          value={data.vehicleInfo.vehicleMake}
                          onChange={(e) => setData({ ...data, vehicleInfo: { ...data.vehicleInfo, vehicleMake: e.target.value } })}
                          placeholder="e.g. Toyota"
                        />
                      </div>
                      <div>
                        <Label>Model</Label>
                        <Input
                          value={data.vehicleInfo.vehicleModel}
                          onChange={(e) => setData({ ...data, vehicleInfo: { ...data.vehicleInfo, vehicleModel: e.target.value } })}
                          placeholder="e.g. Camry"
                        />
                      </div>
                      <div>
                        <Label>Year</Label>
                        <Input
                          value={data.vehicleInfo.vehicleYear}
                          onChange={(e) => setData({ ...data, vehicleInfo: { ...data.vehicleInfo, vehicleYear: e.target.value } })}
                          placeholder="e.g. 2022"
                        />
                      </div>
                      <div>
                        <Label>Color</Label>
                        <Input
                          value={data.vehicleInfo.vehicleColor}
                          onChange={(e) => setData({ ...data, vehicleInfo: { ...data.vehicleInfo, vehicleColor: e.target.value } })}
                          placeholder="e.g. Silver"
                        />
                      </div>
                      <div>
                        <Label>License Plate</Label>
                        <Input
                          value={data.vehicleInfo.licensePlate}
                          onChange={(e) => setData({ ...data, vehicleInfo: { ...data.vehicleInfo, licensePlate: e.target.value } })}
                          placeholder="e.g. ABC-1234"
                        />
                      </div>
                      <div>
                        <Label>Type</Label>
                        <Input
                          value={data.vehicleInfo.vehicleType}
                          onChange={(e) => setData({ ...data, vehicleInfo: { ...data.vehicleInfo, vehicleType: e.target.value } })}
                          placeholder="Car, Bike, Van"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-6 md:grid-cols-3 pt-2">
                    <div className="bg-muted/30 p-3 rounded-lg border">
                      <p className="text-xs text-muted-foreground uppercase font-bold mb-1">Vehicle Type</p>
                      <p className="font-medium capitalize">{data.vehicleInfo.vehicleType}</p>
                    </div>
                    <div className="bg-muted/30 p-3 rounded-lg border">
                      <p className="text-xs text-muted-foreground uppercase font-bold mb-1">License Plate</p>
                      <p className="font-medium font-mono">{data.vehicleInfo.licensePlate}</p>
                    </div>
                    <div className="bg-muted/30 p-3 rounded-lg border">
                      <p className="text-xs text-muted-foreground uppercase font-bold mb-1">Details</p>
                      <p className="font-medium">{data.vehicleInfo.vehicleColor} {data.vehicleInfo.vehicleYear}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </AnimatedCard>

          {/* 2. Insurance Information Card */}
          <AnimatedCard delay={0.2}>
            <Card className="border-blue-200 dark:border-blue-800 shadow-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-blue-600" />
                    <CardTitle>Insurance Information</CardTitle>
                  </div>
                  {getStatusBadge(data.insuranceInfo.status)}
                </div>
                <CardDescription>Your vehicle insurance details</CardDescription>
              </CardHeader>
              <CardContent>
                {isEditing ? (
                  <div className="space-y-4 ">
                    <div>
                      <Label>Insurance Provider</Label>
                      <Input
                        value={data.insuranceInfo.provider}
                        onChange={(e) => setData({
                          ...data,
                          insuranceInfo: { ...data.insuranceInfo, provider: e.target.value }
                        })}
                        placeholder="e.g. Geico"
                      />
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                        <Label>Policy Number</Label>
                        <Input
                            value={data.insuranceInfo.policyNumber}
                            onChange={(e) => setData({
                            ...data,
                            insuranceInfo: { ...data.insuranceInfo, policyNumber: e.target.value }
                            })}
                            placeholder="e.g. POL-123456789"
                        />
                        </div>
                        <div>
                        <Label>Expiry Date</Label>
                        <Input
                            type="date"
                            value={data.insuranceInfo.expiryDate}
                            onChange={(e) => setData({
                            ...data,
                            insuranceInfo: { ...data.insuranceInfo, expiryDate: e.target.value }
                            })}
                        />
                        </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-blue-muted/30 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900">
                      <div>
                        <p className="text-xs text-muted-foreground uppercase font-bold">Provider</p>
                        <p className="font-medium">{data.insuranceInfo.provider || 'Not provided'}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-blue-muted/30 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900">
                      <div>
                        <p className="text-xs text-muted-foreground uppercase font-bold">Policy Number</p>
                        <p className="font-medium">{data.insuranceInfo.policyNumber || 'Not provided'}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-blue-muted/30 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900">
                      <div>
                        <p className="text-xs text-muted-foreground uppercase font-bold">Expiry Date</p>
                        <p className="font-medium">
                          {data.insuranceInfo.expiryDate ? new Date(data.insuranceInfo.expiryDate).toLocaleDateString() : 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </AnimatedCard>

          {/* 3. Documents Card */}
          <AnimatedCard delay={0.3}>
            <Card className="border-blue-200 dark:border-blue-800 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><FileText className="w-5 h-5 text-blue-600" /> Documents</CardTitle>
                <CardDescription>Upload and manage vehicle documentation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                
                {/* Registration Doc */}
                <div className="flex items-center justify-between p-4 rounded-lg border-2 border-dashed bg-card hover:bg-accent/10 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-full text-blue-600">
                        <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-sm">Registration</p>
                      <p className="text-xs text-muted-foreground">
                        {data.documents.registrationUrl ? "Document on file" : "Upload required"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {data.documents.registrationUrl && (
                        <Badge className="bg-green-500 hover:bg-green-600"><CheckCircle className="w-3 h-3 mr-1" /> Verified</Badge>
                    )}
                    <Button variant="outline" size="sm" onClick={() => handleUploadClick('registration')} disabled={uploadingDoc}>
                        {uploadingDoc && selectedDocType === 'registration' ? <Loader2 className="animate-spin w-4 h-4"/> : <Upload className="w-4 h-4 mr-2"/>}
                        {data.documents.registrationUrl ? 'Update' : 'Upload'}
                    </Button>
                  </div>
                </div>

                {/* Insurance Doc */}
                <div className="flex items-center justify-between p-4 rounded-lg border-2 border-dashed bg-card hover:bg-accent/10 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-full text-blue-600">
                        <Shield className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-sm">Insurance Certificate</p>
                      <p className="text-xs text-muted-foreground">
                        {data.documents.insuranceUrl ? "Document on file" : "Upload required"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {data.documents.insuranceUrl && (
                        <Badge className="bg-green-500 hover:bg-green-600"><CheckCircle className="w-3 h-3 mr-1" /> Verified</Badge>
                    )}
                    <Button variant="outline" size="sm" onClick={() => handleUploadClick('insurance')} disabled={uploadingDoc}>
                        {uploadingDoc && selectedDocType === 'insurance' ? <Loader2 className="animate-spin w-4 h-4"/> : <Upload className="w-4 h-4 mr-2"/>}
                        {data.documents.insuranceUrl ? 'Update' : 'Upload'}
                    </Button>
                  </div>
                </div>

              </CardContent>
            </Card>
          </AnimatedCard>
        </div>
      </AnimatedSection>
    </div>
  );
}