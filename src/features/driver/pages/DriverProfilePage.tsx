import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Textarea } from '../../../components/ui/textarea';
import { 
  ArrowLeft, 
  User as UserIcon, 
  Mail, 
  Phone, 
  MapPin, 
  Edit, 
  Save, 
  Star, 
  Award, 
  Shield, 
  Loader2, 
  TrendingUp,
  CheckCircle2
} from 'lucide-react';
import { AnimatedSection, AnimatedCard } from '../../../components/common/AnimatedSection';
import { doc, onSnapshot, setDoc, Timestamp } from 'firebase/firestore';
import { auth, db } from '../../../firebaseConfig';
import { toast } from 'sonner';

type DriverProfilePageProps = {
  onBack: () => void;
};

// Data Shape (matches Firestore 'drivers' collection structure)
type DriverProfileData = {
  personalInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    zipCode: string;
    bio: string;
  };
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  // Read-only stats that might exist on the doc
  lifetimeStats?: {
    ratingSum: number;
    ratingCount: number;
    totalDeliveries: number;
  };
  joinedDate?: Timestamp;
  badges?: string[];
};

const defaultProfile: DriverProfileData = {
  personalInfo: {
    firstName: '', 
    lastName: '', 
    email: '', 
    phone: '', 
    address: '', 
    city: '', 
    zipCode: '', 
    bio: ''
  },
  emergencyContact: { 
    name: '', 
    phone: '', 
    relationship: '' 
  },
  badges: []
};

export function DriverProfilePage({ onBack }: DriverProfilePageProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<DriverProfileData>(defaultProfile);

  // --- 1. Real-Time Data Sync (Single Source of Truth) ---
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    // Listen to the 'drivers/{uid}' document
    const docRef = doc(db, 'drivers', user.uid);

    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        
        // Merge with defaults to prevent crashes if fields are missing
        setProfile(prev => ({
          ...prev,
          personalInfo: { ...defaultProfile.personalInfo, ...(data.personalInfo || {}) },
          emergencyContact: { ...defaultProfile.emergencyContact, ...(data.emergencyContact || {}) },
          lifetimeStats: data.lifetimeStats,
          joinedDate: data.joinedDate,
          badges: data.badges || []
        }));
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching profile:", error);
      toast.error("Could not load profile data");
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // --- 2. Save Changes to Firestore ---
  const handleSave = async () => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      // Update only the editable fields in the 'drivers' collection
      await setDoc(doc(db, 'drivers', user.uid), {
        personalInfo: profile.personalInfo,
        emergencyContact: profile.emergencyContact,
      }, { merge: true });
      
      setIsEditing(false);
      toast.success("Profile updated successfully");
    } catch (error) {
      console.error("Update failed:", error);
      toast.error("Failed to save changes. Please try again.");
    }
  };

  // Helper to format join date
  const joinYear = profile.joinedDate?.toDate 
    ? profile.joinedDate.toDate().getFullYear() 
    : new Date().getFullYear();

  // Helper for Rating Calculation
  const rating = profile.lifetimeStats && profile.lifetimeStats.ratingCount > 0
    ? (profile.lifetimeStats.ratingSum / profile.lifetimeStats.ratingCount).toFixed(1)
    : "5.0";

  const totalDeliveries = profile.lifetimeStats?.totalDeliveries || 0;

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-blue-600" /></div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950">
      
      {/* Header */}
      <motion.div 
        className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 sticky top-0 z-40 shadow-lg"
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
                <h1 className="text-3xl font-bold">Driver Profile</h1>
                <p className="text-blue-100 text-sm">Manage your public information</p>
              </div>
            </div>
            {isEditing ? (
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setIsEditing(false)} className="text-white hover:bg-white/20">Cancel</Button>
                <Button variant="secondary" onClick={handleSave} className="gap-2 font-bold text-blue-700">
                  <Save className="w-4 h-4" /> Save
                </Button>
              </div>
            ) : (
              <Button variant="secondary" onClick={() => setIsEditing(true)} className="gap-2 text-blue-700 font-medium">
                <Edit className="w-4 h-4" /> Edit Profile
              </Button>
            )}
          </div>
        </div>
      </motion.div>

      {/* Content */}
      <AnimatedSection className="p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          
          {/* 1. Profile Overview Card */}
          <AnimatedCard delay={0.1}>
            <Card className="border-blue-200 dark:border-blue-800 shadow-sm">
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                  <div className="relative">
                    <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                      {profile.personalInfo.firstName?.[0]}{profile.personalInfo.lastName?.[0]}
                    </div>
                    <div className="absolute -bottom-2 -right-2 bg-yellow-500 rounded-full p-2 border-4 border-white dark:border-slate-900">
                      <Star className="w-4 h-4 text-white fill-white" />
                    </div>
                  </div>
                  <div className="flex-1 text-center md:text-left">
                    <h2 className="text-2xl font-bold mb-1">
                      {profile.personalInfo.firstName} {profile.personalInfo.lastName}
                    </h2>
                    <p className="text-muted-foreground mb-3">{profile.personalInfo.email || auth.currentUser?.email}</p>
                    
                    <div className="flex items-center justify-center md:justify-start gap-3 flex-wrap">
                      <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100 border-yellow-200">
                        <Star className="w-3 h-3 mr-1 fill-yellow-600 text-yellow-600" />
                        {rating} Rating
                      </Badge>
                      <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 border-blue-200">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        {totalDeliveries} Deliveries
                      </Badge>
                      <Badge className="bg-indigo-100 text-indigo-800 hover:bg-indigo-100 border-indigo-200">
                        Member since {joinYear}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </AnimatedCard>

          {/* 2. Personal Information Form */}
          <AnimatedCard delay={0.2}>
            <Card className="border-blue-200 dark:border-blue-800 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserIcon className="w-5 h-5 text-blue-600" />
                  Personal Information
                </CardTitle>
                <CardDescription>Your contact details visible to admins</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  
                  {/* Name Fields */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>First Name</Label>
                      <Input
                        disabled={!isEditing}
                        value={profile.personalInfo.firstName}
                        onChange={(e) => setProfile({ 
                          ...profile, 
                          personalInfo: { ...profile.personalInfo, firstName: e.target.value } 
                        })}
                        className={!isEditing ? "bg-muted/50" : ""}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Last Name</Label>
                      <Input
                        disabled={!isEditing}
                        value={profile.personalInfo.lastName}
                        onChange={(e) => setProfile({ 
                          ...profile, 
                          personalInfo: { ...profile.personalInfo, lastName: e.target.value } 
                        })}
                        className={!isEditing ? "bg-muted/50" : ""}
                      />
                    </div>
                  </div>
                  
                  {/* Contact Fields */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Email (Read Only)</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                          disabled
                          value={profile.personalInfo.email || auth.currentUser?.email || ''}
                          className="pl-9 bg-muted cursor-not-allowed"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Phone Number</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                          disabled={!isEditing}
                          value={profile.personalInfo.phone}
                          onChange={(e) => setProfile({ 
                            ...profile, 
                            personalInfo: { ...profile.personalInfo, phone: e.target.value } 
                          })}
                          className={!isEditing ? "pl-9 bg-muted/50" : "pl-9"}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Address Fields */}
                  <div className="space-y-2">
                    <Label>Street Address</Label>
                    <div className="relative">
                        <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            disabled={!isEditing}
                            value={profile.personalInfo.address}
                            onChange={(e) => setProfile({ 
                            ...profile, 
                            personalInfo: { ...profile.personalInfo, address: e.target.value } 
                            })}
                            className={!isEditing ? "pl-9 bg-muted/50" : "pl-9"}
                        />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>City</Label>
                      <Input
                        disabled={!isEditing}
                        value={profile.personalInfo.city}
                        onChange={(e) => setProfile({ 
                          ...profile, 
                          personalInfo: { ...profile.personalInfo, city: e.target.value } 
                        })}
                        className={!isEditing ? "bg-muted/50" : ""}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Zip Code</Label>
                      <Input
                        disabled={!isEditing}
                        value={profile.personalInfo.zipCode}
                        onChange={(e) => setProfile({ 
                          ...profile, 
                          personalInfo: { ...profile.personalInfo, zipCode: e.target.value } 
                        })}
                        className={!isEditing ? "bg-muted/50" : ""}
                      />
                    </div>
                  </div>

                  {/* Bio */}
                  <div className="space-y-2">
                    <Label>Driver Bio</Label>
                    <Textarea
                      disabled={!isEditing}
                      value={profile.personalInfo.bio}
                      onChange={(e) => setProfile({ 
                        ...profile, 
                        personalInfo: { ...profile.personalInfo, bio: e.target.value } 
                      })}
                      rows={3}
                      placeholder="Tell customers a bit about yourself..."
                      className={!isEditing ? "bg-muted/50 resize-none" : "resize-none"}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </AnimatedCard>

          {/* 3. Emergency Contact */}
          <AnimatedCard delay={0.3}>
            <Card className="border-blue-200 dark:border-blue-800 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-red-600" />
                  Emergency Contact
                </CardTitle>
                <CardDescription>Who to call in case of an emergency</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Contact Name</Label>
                      <Input
                        disabled={!isEditing}
                        value={profile.emergencyContact.name}
                        onChange={(e) => setProfile({
                          ...profile,
                          emergencyContact: { ...profile.emergencyContact, name: e.target.value }
                        })}
                        className={!isEditing ? "bg-muted/50" : ""}
                      />
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Contact Phone</Label>
                        <Input
                          disabled={!isEditing}
                          value={profile.emergencyContact.phone}
                          onChange={(e) => setProfile({
                            ...profile,
                            emergencyContact: { ...profile.emergencyContact, phone: e.target.value }
                          })}
                          className={!isEditing ? "bg-muted/50" : ""}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Relationship</Label>
                        <Input
                          disabled={!isEditing}
                          value={profile.emergencyContact.relationship}
                          onChange={(e) => setProfile({
                            ...profile,
                            emergencyContact: { ...profile.emergencyContact, relationship: e.target.value }
                          })}
                          className={!isEditing ? "bg-muted/50" : ""}
                        />
                      </div>
                    </div>
                </div>
              </CardContent>
            </Card>
          </AnimatedCard>

          {/* 4. Badges Section */}
          <AnimatedCard delay={0.4}>
            <Card className="border-blue-200 dark:border-blue-800 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-purple-600" />
                  Achievements
                </CardTitle>
                <CardDescription>Badges earned from excellent service</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {profile.badges && profile.badges.length > 0 ? (
                    profile.badges.map((badge, index) => (
                      <Badge key={index} className="bg-gradient-to-r from-purple-600 to-indigo-600 text-sm px-3 py-1 shadow-sm">
                        <Award className="w-3 h-3 mr-2" />
                        {badge}
                      </Badge>
                    ))
                  ) : (
                    <div className="flex items-center gap-2 text-muted-foreground italic text-sm">
                        <TrendingUp className="w-4 h-4" />
                        Start completing deliveries to earn badges!
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </AnimatedCard>

        </div>
      </AnimatedSection>
    </div>
  );
}