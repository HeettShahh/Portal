import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { AlertCircle, Car, CheckCircle, FileText, UploadCloud, XCircle, RefreshCw, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Alert, AlertDescription, AlertTitle } from '../../../components/ui/alert';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Checkbox } from '../../../components/ui/checkbox';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { auth, db, storage } from '../../../firebaseConfig';

export function DriverSignup() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState<'personal' | 'vehicle' | 'documents' | 'status'>('personal');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  // Application Status State
  const [applicationStatus, setApplicationStatus] = useState<'pending' | 'approved' | 'rejected' | null>(null);
  const [rejectionReason, setRejectionReason] = useState<string>('');

  // Personal info
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [zipCode, setZipCode] = useState('');

  // Vehicle info
  const [vehicleType, setVehicleType] = useState('');
  const [vehicleMake, setVehicleMake] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [vehicleYear, setVehicleYear] = useState('');
  const [vehicleColor, setVehicleColor] = useState('');
  const [licensePlate, setLicensePlate] = useState('');

  // Documents
  const [driverLicenseFile, setDriverLicenseFile] = useState<File | null>(null);
  const [insuranceFile, setInsuranceFile] = useState<File | null>(null);
  const [registrationFile, setRegistrationFile] = useState<File | null>(null);
  
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [agreeToBackground, setAgreeToBackground] = useState(false);

  // 1. Auth & Data Autofill
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserId(user.uid);
        setEmail(user.email || '');
        
        // AUTOFILL LOGIC
        if (user.displayName) {
          const names = user.displayName.split(' ');
          // If first/last name fields are empty, fill them
          if (!firstName) setFirstName(names[0] || '');
          if (!lastName && names.length > 1) setLastName(names.slice(1).join(' ') || '');
        }
      }
    });
    return () => unsubscribe();
  }, [navigate]); // Removed dependencies firstName/lastName to avoid overwrite loops

  // 2. Real-time Application Status Listener (The "AI Check" Listener)
  useEffect(() => {
    if (!userId) return;

    const appRef = doc(db, 'driverApplications', userId);
    const unsubscribe = onSnapshot(appRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        // If an application exists, jump to status view
        if (currentStep !== 'status' && data.status) {
            setCurrentStep('status');
        }
        setApplicationStatus(data.status);
        if (data.status === 'rejected') {
            setRejectionReason(data.rejectionReason || 'Documents could not be verified.');
        }
      }
    });

    return () => unsubscribe();
  }, [userId, currentStep]);


  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhone = (phone: string) => {
    // Basic validation, adjust regex as needed
    return phone.length >= 10; 
  };

  const handlePersonalInfoNext = () => {
    const newErrors: { [key: string]: string } = {};
    if (!firstName) newErrors.firstName = 'First name is required';
    if (!lastName) newErrors.lastName = 'Last name is required';
    if (!email) newErrors.email = 'Email is required';
    else if (!validateEmail(email)) newErrors.email = 'Invalid email format';
    if (!phone) newErrors.phone = 'Phone number is required';
    if (!address) newErrors.address = 'Address is required';
    if (!city) newErrors.city = 'City is required';
    if (!zipCode) newErrors.zipCode = 'ZIP code is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});
    setCurrentStep('vehicle');
  };

  const handleVehicleInfoNext = () => {
    const newErrors: { [key: string]: string } = {};
    if (!vehicleType) newErrors.vehicleType = 'Vehicle type is required';
    if (!vehicleMake) newErrors.vehicleMake = 'Make is required';
    if (!vehicleModel) newErrors.vehicleModel = 'Model is required';
    if (!vehicleYear) newErrors.vehicleYear = 'Year is required';
    if (!vehicleColor) newErrors.vehicleColor = 'Color is required';
    if (!licensePlate) newErrors.licensePlate = 'License plate is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});
    setCurrentStep('documents');
  };

  // Helper to upload file
  const uploadFile = async (file: File, path: string) => {
    const storageRef = ref(storage, path);
    const snapshot = await uploadBytes(storageRef, file);
    return await getDownloadURL(snapshot.ref);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setFile: (f: File) => void) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleDocumentsSubmit = async () => {
    const newErrors: { [key: string]: string } = {};

    if (!driverLicenseFile) newErrors.driverLicenseFile = 'Driver license upload is required';
    if (!insuranceFile) newErrors.insuranceFile = 'Insurance document is required';
    if (!registrationFile) newErrors.registrationFile = 'Vehicle registration is required';
    if (!agreeToTerms) newErrors.agreeToTerms = 'You must agree to the terms';
    if (!agreeToBackground) newErrors.agreeToBackground = 'Background check consent is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      if (!userId) throw new Error("User ID missing. Please sign in again.");

      // 1. Upload Files
      // Note: In production, consider adding a random string to filenames to avoid collisions
      // Upload logic (Mocking AI processing delay by using status 'pending_verification')
      const licensePath = `applications/${userId}/license_${Date.now()}_${driverLicenseFile!.name}`;
      const insurancePath = `applications/${userId}/insurance_${Date.now()}_${insuranceFile!.name}`;
      const registrationPath = `applications/${userId}/registration_${Date.now()}_${registrationFile!.name}`;

      const [licenseUrl, insuranceUrl, registrationUrl] = await Promise.all([
        uploadFile(driverLicenseFile!, licensePath),
        uploadFile(insuranceFile!, insurancePath),
        uploadFile(registrationFile!, registrationPath)
      ]);

      const documentsPack = {
        driverLicense: { url: licenseUrl, fileName: driverLicenseFile!.name, uploadedAt: new Date().toISOString() },
        insurance: { url: insuranceUrl, fileName: insuranceFile!.name, uploadedAt: new Date().toISOString() },
        registration: { url: registrationUrl, fileName: registrationFile!.name, uploadedAt: new Date().toISOString() }
      };

      // 2. Create Application Data Object
      const applicationData = {
        userId,
        status: 'pending', // Initial status
        rejectionReason: '', // Clear any previous errors
        submittedAt: serverTimestamp(),
        personalInfo: { firstName, lastName, email, phone, address, city, zipCode },
        vehicleInfo: { vehicleType, vehicleMake, vehicleModel, vehicleYear, vehicleColor, licensePlate },
        documents: documentsPack,
        consents: { agreeToTerms, agreeToBackground }
      };

      // 3. Save to Firestore 'driverApplications' collection
      // We use 'addDoc' to create a unique ID for this application, or 'setDoc' with userId if 1:1
      await setDoc(doc(db, 'driverApplications', userId), applicationData);

      // 4. Update User Profile to reflect pending status
      await setDoc(doc(db, 'users', userId), { 
        driverStatus: 'pending',
        isDriverApplicationSubmitted: true,
        accountType: 'driver' 
      }, { merge: true });

      // 5. Success State
      setCurrentStep('status');
      toast.success("Documents submitted for verification!");

    } catch (error: any) {
      console.error("Submission error:", error);
      toast.error(`Failed to submit application: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Allow retrying if rejected
  const handleRetry = () => {
    setCurrentStep('documents');
    setApplicationStatus(null);
    setRejectionReason('');
    // Optionally clear files if you want to force re-upload
    // setDriverLicenseFile(null);
    // setInsuranceFile(null);
    // setRegistrationFile(null);
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-4xl mx-auto px-4">
        
        {/* Progress Bar (Hidden in Status View) */}
        {currentStep !== 'status' && (
            <div className="mb-8">
              <div className="flex items-center justify-between">
                <div className={`flex-1 ${currentStep === 'personal' ? 'text-blue-600' : 'text-gray-400'}`}>
                  <div className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'personal' ? 'bg-blue-600 text-white' : 'bg-green-600 text-white'}`}>
                       {currentStep !== 'personal' ? <CheckCircle className="w-5 h-5" /> : '1'}
                    </div>
                    <span className="ml-2 hidden sm:inline font-medium">Personal</span>
                  </div>
                </div>
                <div className="flex-1 h-1 bg-gray-200 mx-2">
                  <div className={`h-full ${currentStep !== 'personal' ? 'bg-blue-600' : 'bg-gray-200'}`} />
                </div>
                <div className={`flex-1 ${currentStep === 'vehicle' ? 'text-blue-600' : 'text-gray-400'}`}>
                  <div className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'vehicle' ? 'bg-blue-600 text-white' : (currentStep === 'documents' ? 'bg-green-600 text-white' : 'bg-gray-200')}`}>
                       {currentStep === 'documents' ? <CheckCircle className="w-5 h-5" /> : '2'}
                    </div>
                    <span className="ml-2 hidden sm:inline font-medium">Vehicle</span>
                  </div>
                </div>
                <div className="flex-1 h-1 bg-gray-200 mx-2">
                   <div className={`h-full ${currentStep === 'documents' ? 'bg-blue-600' : 'bg-gray-200'}`} />
                </div>
                <div className={`flex-1 ${currentStep === 'documents' ? 'text-blue-600' : 'text-gray-400'}`}>
                  <div className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep === 'documents' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}>3</div>
                    <span className="ml-2 hidden sm:inline font-medium">Documents</span>
                  </div>
                </div>
              </div>
            </div>
        )}

        {/* --- STEP 1: PERSONAL INFO --- */}
        {currentStep === 'personal' && (
          <Card>
            <CardHeader><CardTitle>Personal Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>First Name *</Label>
                  <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} className={errors.firstName ? 'border-red-500' : ''} placeholder="John" />
                </div>
                <div>
                  <Label>Last Name *</Label>
                  <Input value={lastName} onChange={(e) => setLastName(e.target.value)} className={errors.lastName ? 'border-red-500' : ''} placeholder="Doe" />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Email *</Label>
                  <Input value={email} disabled className="bg-gray-100 cursor-not-allowed" placeholder="john.doe@example.com" />
                  {userId && <p className="text-xs text-muted-foreground mt-1">Locked to your account</p>}
                </div>
                <div>
                  <Label>Phone Number *</Label>
                  <Input value={phone} onChange={(e) => setPhone(e.target.value)} className={errors.phone ? 'border-red-500' : ''} placeholder="(555) 123-4567" />
                </div>
              </div>
              <div>
                <Label>Street Address *</Label>
                <Input value={address} onChange={(e) => setAddress(e.target.value)} className={errors.address ? 'border-red-500' : ''} placeholder="123 Main St, Apt 4B" />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>City *</Label>
                  <Input value={city} onChange={(e) => setCity(e.target.value)} className={errors.city ? 'border-red-500' : ''} placeholder="New York" />
                </div>
                <div>
                  <Label>ZIP Code *</Label>
                  <Input value={zipCode} onChange={(e) => setZipCode(e.target.value)} className={errors.zipCode ? 'border-red-500' : ''} placeholder="10001" />
                </div>
              </div>
              <Button onClick={handlePersonalInfoNext} className="w-full" size="lg">Continue</Button>
            </CardContent>
          </Card>
        )}

        {/* --- STEP 2: VEHICLE INFO --- */}
        {currentStep === 'vehicle' && (
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Car className="w-5 h-5" /> Vehicle Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Vehicle Type *</Label>
                <Select value={vehicleType} onValueChange={setVehicleType}>
                  <SelectTrigger className={errors.vehicleType ? 'border-red-500' : ''}><SelectValue placeholder="Select vehicle type" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bike">Bike/Motorcycle</SelectItem>
                    <SelectItem value="car">Sedan/Coupe</SelectItem>
                    <SelectItem value="suv">SUV</SelectItem>
                    <SelectItem value="van">Van</SelectItem>
                    <SelectItem value="truck">Truck</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Make *</Label>
                  <Input placeholder="e.g. Toyota" value={vehicleMake} onChange={(e) => setVehicleMake(e.target.value)} className={errors.vehicleMake ? 'border-red-500' : ''} />
                </div>
                <div>
                  <Label>Model *</Label>
                  <Input placeholder="e.g. Camry" value={vehicleModel} onChange={(e) => setVehicleModel(e.target.value)} className={errors.vehicleModel ? 'border-red-500' : ''} />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Year *</Label>
                  <Input type="number" placeholder="e.g. 2022" value={vehicleYear} onChange={(e) => setVehicleYear(e.target.value)} className={errors.vehicleYear ? 'border-red-500' : ''} />
                </div>
                <div>
                  <Label>Color *</Label>
                  <Input placeholder="e.g. Silver" value={vehicleColor} onChange={(e) => setVehicleColor(e.target.value)} className={errors.vehicleColor ? 'border-red-500' : ''} />
                </div>
              </div>
              <div>
                <Label>License Plate *</Label>
                <Input placeholder="e.g. ABC-1234" value={licensePlate} onChange={(e) => setLicensePlate(e.target.value)} className={errors.licensePlate ? 'border-red-500' : ''} />
              </div>
              <div className="flex gap-4">
                <Button variant="outline" onClick={() => setCurrentStep('personal')} className="flex-1">Back</Button>
                <Button onClick={handleVehicleInfoNext} className="flex-1" size="lg">Continue</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* --- STEP 3: DOCUMENTS --- */}
        {currentStep === 'documents' && (
          <Card>
            <CardHeader><CardTitle>Required Documents</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Please upload clear PDF or Image files. Maximum file size 5MB.
                </AlertDescription>
              </Alert>

              <div className={`border-2 border-dashed rounded-lg p-6 hover:border-blue-500 transition-colors ${errors.driverLicenseFile ? 'border-red-200 bg-red-50' : ''}`}>
                <div className="flex items-center justify-between mb-2">
                  <Label>Driver's License *</Label>
                  {driverLicenseFile && <CheckCircle className="w-5 h-5 text-green-600" />}
                </div>
                <div className="flex flex-col items-center justify-center cursor-pointer relative">
                    <Input type="file" accept=".pdf,image/*" className="opacity-0 absolute inset-0 w-full h-full cursor-pointer" onChange={(e) => handleFileChange(e, setDriverLicenseFile)} />
                    {!driverLicenseFile ? (
                        <div className="text-center"><UploadCloud className="w-8 h-8 text-muted-foreground mx-auto mb-2" /><span className="text-sm text-blue-600 font-medium">Click to Upload License</span></div>
                    ) : (
                        <div className="text-center"><FileText className="w-8 h-8 text-blue-600 mx-auto mb-2" /><span className="text-sm font-medium">{driverLicenseFile.name}</span></div>
                    )}
                </div>
                {errors.driverLicenseFile && <p className="text-sm text-red-600 mt-2 text-center">{errors.driverLicenseFile}</p>}
              </div>

              <div className={`border-2 border-dashed rounded-lg p-6 hover:border-blue-500 transition-colors ${errors.insuranceFile ? 'border-red-200 bg-red-50' : ''}`}>
                <div className="flex items-center justify-between mb-2">
                  <Label>Vehicle Insurance *</Label>
                  {insuranceFile && <CheckCircle className="w-5 h-5 text-green-600" />}
                </div>
                <div className="flex flex-col items-center justify-center cursor-pointer relative">
                    <Input type="file" accept=".pdf,image/*" className="opacity-0 absolute inset-0 w-full h-full cursor-pointer" onChange={(e) => handleFileChange(e, setInsuranceFile)} />
                    {!insuranceFile ? (
                        <div className="text-center"><UploadCloud className="w-8 h-8 text-muted-foreground mx-auto mb-2" /><span className="text-sm text-blue-600 font-medium">Click to Upload Insurance</span></div>
                    ) : (
                        <div className="text-center"><FileText className="w-8 h-8 text-blue-600 mx-auto mb-2" /><span className="text-sm font-medium">{insuranceFile.name}</span></div>
                    )}
                </div>
                {errors.insuranceFile && <p className="text-sm text-red-600 mt-2 text-center">{errors.insuranceFile}</p>}
              </div>

              <div className={`border-2 border-dashed rounded-lg p-6 hover:border-blue-500 transition-colors ${errors.registrationFile ? 'border-red-200 bg-red-50' : ''}`}>
                <div className="flex items-center justify-between mb-2">
                  <Label>Vehicle Registration *</Label>
                  {registrationFile && <CheckCircle className="w-5 h-5 text-green-600" />}
                </div>
                <div className="flex flex-col items-center justify-center cursor-pointer relative">
                    <Input type="file" accept=".pdf,image/*" className="opacity-0 absolute inset-0 w-full h-full cursor-pointer" onChange={(e) => handleFileChange(e, setRegistrationFile)} />
                    {!registrationFile ? (
                        <div className="text-center"><UploadCloud className="w-8 h-8 text-muted-foreground mx-auto mb-2" /><span className="text-sm text-blue-600 font-medium">Click to Upload Registration</span></div>
                    ) : (
                        <div className="text-center"><FileText className="w-8 h-8 text-blue-600 mx-auto mb-2" /><span className="text-sm font-medium">{registrationFile.name}</span></div>
                    )}
                </div>
                {errors.registrationFile && <p className="text-sm text-red-600 mt-2 text-center">{errors.registrationFile}</p>}
              </div>

              <div className="space-y-3 pt-4 border-t">
                <div className="flex items-start gap-3">
                  <Checkbox id="terms" checked={agreeToTerms} onCheckedChange={(c) => setAgreeToTerms(c as boolean)} />
                  <Label htmlFor="terms" className="cursor-pointer">I agree to the Terms of Service and Driver Agreement *</Label>
                </div>
                {errors.agreeToTerms && <p className="text-sm text-red-600 pl-8">{errors.agreeToTerms}</p>}
                <div className="flex items-start gap-3">
                  <Checkbox id="background" checked={agreeToBackground} onCheckedChange={(c) => setAgreeToBackground(c as boolean)} />
                  <Label htmlFor="background" className="cursor-pointer">I consent to a background check as required by law *</Label>
                </div>
                {errors.agreeToBackground && <p className="text-sm text-red-600 pl-8">{errors.agreeToBackground}</p>}
              </div>

              <div className="flex gap-4">
                <Button variant="outline" onClick={() => setCurrentStep('vehicle')} className="flex-1" disabled={isSubmitting}>Back</Button>
                <Button onClick={handleDocumentsSubmit} className="flex-1" size="lg" disabled={isSubmitting}>
                  {isSubmitting ? 'Uploading Pack...' : 'Submit Application'}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* --- STEP 4: STATUS (LIVE VERIFICATION) --- */}
        {currentStep === 'status' && (
          <div className="text-center py-12">
            
            {/* PENDING STATE */}
            {applicationStatus === 'pending' && (
              <div className="animate-in fade-in duration-500">
                <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Loader2 className="w-16 h-16 text-blue-600 animate-spin" />
                </div>
                <h1 className="text-3xl font-bold mb-4">Verifying Documents...</h1>
                <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                  Our AI system is analyzing your document pack. This usually takes a few minutes.
                  <br />Please do not close this window.
                </p>
                <Button size="lg" variant="outline" disabled>
                  Waiting for Approval...
                </Button>
              </div>
            )}

            {/* REJECTED STATE */}
            {applicationStatus === 'rejected' && (
              <div className="animate-in fade-in zoom-in duration-300">
                <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <XCircle className="w-16 h-16 text-red-600" />
                </div>
                <h1 className="text-3xl font-bold mb-2 text-red-600">Application Rejected</h1>
                
                <Alert variant="destructive" className="max-w-md mx-auto mb-8 text-left bg-red-50 border-red-200">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Action Required</AlertTitle>
                  <AlertDescription>
                    {rejectionReason || "One or more documents were invalid or blurry."}
                  </AlertDescription>
                </Alert>

                <div className="space-y-4">
                  <p className="text-muted-foreground">Please correct the issues and try again.</p>
                  <Button size="lg" onClick={handleRetry} className="bg-red-600 hover:bg-red-700">
                    <RefreshCw className="w-4 h-4 mr-2" /> Fix Application
                  </Button>
                </div>
              </div>
            )}

            {/* APPROVED STATE */}
            {applicationStatus === 'approved' && (
              <div className="animate-in fade-in zoom-in duration-500">
                <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-16 h-16 text-green-600" />
                </div>
                <h1 className="text-3xl font-bold mb-4 text-green-700">You're Approved!</h1>
                <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
                  Congratulations! Your documents have been verified. You can now access the driver portal and start earning.
                </p>

                <div className="space-x-4">
                  <Button size="lg" variant="outline" onClick={() => navigate('/')}>Return Home</Button>
                  
                  {/* ENABLED BUTTON - Access Granted */}
                  <Button 
                    size="lg" 
                    className="bg-green-600 hover:bg-green-700"
                    onClick={() => {
                      localStorage.setItem('portal_account_type', 'driver');
                      navigate('/driver-home');
                    }}
                  >
                    Go to Driver Portal
                  </Button>
                </div>
              </div>
            )}

          </div>
        )}
      </div>
    </div>
  );
}