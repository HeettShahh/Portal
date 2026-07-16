import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  Camera,
  Check,
  DollarSign,
  Heart,
  Key,
  MapPin,
  Package,
  Settings,
  Shield,
  Trophy,
  User,
  Eye,
  EyeOff
} from 'lucide-react';
import { useEffect, useState, useMemo } from 'react';
import { toast } from 'sonner';
import { AnimatedSection } from '../../../components/common/AnimatedSection';
import { BadgesDisplay } from '../../../components/common/BadgesDisplay';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../../../components/ui/alert-dialog';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '../../../components/ui/dialog';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select';
import { Separator } from '../../../components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { useProfile } from '../../../features/shared/hooks/useProfile';
import { useOrderHistory } from '../../../features/user/hooks/useOrderHistory';
import { GoogleAddressInput, GoogleAddressResult } from '../../shared/components/GoogleAddressInput';
import { auth } from '../../../firebaseConfig';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';

type ProfilePageProps = {
  onBack: () => void;
};

const avatarOptions = [
  'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop',
];

export function ProfilePage({ onBack }: ProfilePageProps) {
  // 1. Profile Hook (Includes new deleteAccount function)
  const {
    profile,
    loading: profileLoading,
    updatePersonalInfo,
    updateAddress,
    updateEmergencyContact,
    updateProfilePicture,
    deleteAccount, // Updated hook function
    getFullName,
    getAccountAge,
  } = useProfile();

  // 2. Order History Hook
  const { orders } = useOrderHistory(auth.currentUser?.uid);

  // UI State
  const [isEditing, setIsEditing] = useState(false);
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Password Visibility State
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  // Profile Form Data
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    address: '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactRelation: '',
  });

  // Password Form Data
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Sync form data
  useEffect(() => {
    if (profile) {
      setFormData({
        firstName: profile.firstName || '',
        lastName: profile.lastName || '',
        email: profile.email || '',
        phone: profile.phone || '',
        dateOfBirth: profile.dateOfBirth || '',
        address: profile.address || '',
        street: profile.street || '',
        city: profile.city || '',
        state: profile.state || '',
        zipCode: profile.zipCode || '',
        country: profile.country || '',
        emergencyContactName: profile.emergencyContactName || '',
        emergencyContactPhone: profile.emergencyContactPhone || '',
        emergencyContactRelation: profile.emergencyContactRelation || '',
      });
    }
  }, [profile]);

  // --- LIVE STAT CALCULATION ---
  const stats = useMemo(() => {
    const totalDeliveries = orders.length; 
    const completedOrders = orders.filter(o => o.status === 'delivered' || o.status === 'completed');
    const totalSpent = completedOrders.reduce((sum, o) => sum + (o.price || 0), 0);
    
    const calculatedXp = Math.floor((totalSpent * 10) + (totalDeliveries * 50));
    const level = Math.floor(calculatedXp / 1000) + 1;
    
    let badge = { label: 'Bronze', color: 'bg-orange-500' };
    if (calculatedXp > 10000) badge = { label: 'Platinum', color: 'bg-slate-700' };
    else if (calculatedXp > 5000) badge = { label: 'Gold', color: 'bg-yellow-500' };
    else if (calculatedXp > 1000) badge = { label: 'Silver', color: 'bg-slate-400' };

    let unlockedCount = 1; // Early Adopter
    if (totalDeliveries >= 1) unlockedCount++;
    if (totalDeliveries >= 5) unlockedCount++;
    if (totalDeliveries >= 10) unlockedCount++;
    if (totalDeliveries >= 50) unlockedCount++;
    if (totalSpent >= 500) unlockedCount++;
    if (totalSpent >= 2000) unlockedCount++;

    return { totalDeliveries, totalSpent, calculatedXp, level, badge, unlockedCount };
  }, [orders]);

  const currentLevelXp = stats.calculatedXp % 1000;
  const progressPercentage = Math.min((currentLevelXp / 1000) * 100, 100);
  const accountAge = getAccountAge();

  // --- SAVE PROFILE CHANGES ---
  const handleSaveChanges = async () => {
    try {
      await Promise.all([
        updatePersonalInfo({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          dateOfBirth: formData.dateOfBirth,
        }),
        updateAddress({
          address: formData.address,
          street: formData.street,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
          country: formData.country,
        }),
        updateEmergencyContact({
          emergencyContactName: formData.emergencyContactName,
          emergencyContactPhone: formData.emergencyContactPhone,
          emergencyContactRelation: formData.emergencyContactRelation,
        })
      ]);
      
      setIsEditing(false);
      toast.success('Profile updated successfully!');
    } catch (error) {
      console.error(error);
      toast.error('Failed to update profile. Please try again.');
    }
  };

  // --- REAL PASSWORD UPDATE LOGIC ---
  const handlePasswordUpdate = async () => {
    const user = auth.currentUser;
    if (!user || !user.email) {
      toast.error("User not authenticated.");
      return;
    }

    // 1. Validation: New matches Confirm
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    // 2. Validation: Length
    if (passwordForm.newPassword.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    // 3. Validation: New is different from Old
    if (passwordForm.newPassword === passwordForm.currentPassword) {
      toast.error("New password cannot be the same as your current password.");
      return;
    }

    try {
      // 4. Re-authenticate User
      const credential = EmailAuthProvider.credential(user.email, passwordForm.currentPassword);
      await reauthenticateWithCredential(user, credential);

      // 5. Update Password
      await updatePassword(user, passwordForm.newPassword);
      
      toast.success("Password updated successfully!");
      setShowPasswordDialog(false);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error: any) {
      console.error("Password update error:", error);
      if (error.code === 'auth/wrong-password') {
        toast.error("Incorrect current password.");
      } else if (error.code === 'auth/too-many-requests') {
        toast.error("Too many attempts. Try again later.");
      } else {
        toast.error("Failed to update password. Please re-login and try again.");
      }
    }
  };

  const handleAvatarSelect = (avatarUrl: string) => {
    updateProfilePicture(avatarUrl);
    setShowAvatarModal(false);
    toast.success('Profile picture updated!');
  };

  const handleAddressSelect = (result: GoogleAddressResult) => {
    setFormData(prev => ({
        ...prev,
        address: result.address,
        street: result.address,
        city: result.city || '',
        state: result.state || '',
        zipCode: result.zipCode || '',
        country: result.country || ''
    }));
  };

  const handleCancelEdit = () => {
    if (profile) {
        setFormData({
            firstName: profile.firstName || '',
            lastName: profile.lastName || '',
            email: profile.email || '',
            phone: profile.phone || '',
            dateOfBirth: profile.dateOfBirth || '',
            address: profile.address || '',
            street: profile.street || '',
            city: profile.city || '',
            state: profile.state || '',
            zipCode: profile.zipCode || '',
            country: profile.country || '',
            emergencyContactName: profile.emergencyContactName || '',
            emergencyContactPhone: profile.emergencyContactPhone || '',
            emergencyContactRelation: profile.emergencyContactRelation || '',
        });
    }
    setIsEditing(false);
  };

  // --- PERMANENT ACCOUNT DELETION ---
  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      await deleteAccount(); // Calls the robust function in useProfile
      toast.success("Account permanently deleted.");
      // Navigation to login usually handled by auth listener in App.tsx
    } catch (error) {
      console.error("Delete account error:", error);
      toast.error("Failed to delete account. You may need to re-login first.");
    } finally {
      setIsDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  if (profileLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading Profile...</div>;
  }

  return (
    <div className="min-h-screen bg-background pb-10">
      {/* Header */}
      <motion.nav
        className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-40"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16 gap-4">
            <Button variant="ghost" onClick={onBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <h1 className="text-xl font-semibold">Profile & Settings</h1>
          </div>
        </div>
      </motion.nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatedSection>
          
          {/* 1. Profile Header Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="mb-8 border-none shadow-md bg-gradient-to-r from-slate-50 to-white dark:from-slate-950 dark:to-slate-900">
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row gap-6 items-center">
                  
                  {/* Avatar */}
                  <div className="relative group">
                    <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white dark:border-slate-800 shadow-lg">
                      <img
                        src={profile.profilePicture || avatarOptions[0]}
                        alt={getFullName()}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <button
                      onClick={() => setShowAvatarModal(true)}
                      className="absolute bottom-0 right-0 p-2 bg-primary rounded-full text-primary-foreground shadow-lg hover:scale-110 transition-transform"
                    >
                      <Camera className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Info */}
                  <div className="flex-1 text-center md:text-left space-y-1">
                    <div className="flex flex-col md:flex-row items-center gap-2 md:gap-3 justify-center md:justify-start">
                      <h2 className="text-3xl font-bold tracking-tight">{getFullName()}</h2>
                      <Badge className={`${stats.badge.color} text-white px-3 py-1`}>
                        <Award className="w-3 h-3 mr-1" />
                        {stats.badge.label}
                      </Badge>
                      <Badge variant="outline" className="border-blue-500 text-blue-500">
                        Lvl {stats.level}
                      </Badge>
                    </div>
                    
                    {/* XP Bar */}
                    <div className="w-full max-w-[200px] mx-auto md:mx-0 mt-2">
                       <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                          <span>{stats.calculatedXp} XP</span>
                          <span>{Math.round(progressPercentage)}%</span>
                       </div>
                       <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-blue-600 rounded-full transition-all duration-500" 
                            style={{ width: `${progressPercentage}%` }} 
                          />
                       </div>
                    </div>
                    <p className="text-muted-foreground">{profile.email}</p>
                    <div className="flex items-center gap-4 justify-center md:justify-start text-sm text-muted-foreground pt-1">
                      <span>Member for {accountAge}</span>
                      <span>•</span>
                      <span>ID: {profile.accountId || '---'}</span>
                    </div>
                  </div>

                  {/* Quick Stats Box */}
                  <div className="flex gap-4 md:gap-8 border-t md:border-t-0 md:border-l pt-4 md:pt-0 md:pl-8 border-border/50">
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 mb-1 text-2xl font-bold text-blue-600">
                        <Package className="w-5 h-5" />
                        {stats.totalDeliveries}
                      </div>
                      <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium">Deliveries</p>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 mb-1 text-2xl font-bold text-green-600">
                        <DollarSign className="w-5 h-5" />
                        {stats.totalSpent.toLocaleString()}
                      </div>
                      <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium">Spent</p>
                    </div>
                     <div className="text-center">
                      <div className="flex items-center justify-center gap-1 mb-1 text-2xl font-bold text-purple-600">
                        <Trophy className="w-5 h-5" />
                        {stats.unlockedCount}
                      </div>
                      <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium">Badges</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <Tabs defaultValue="personal" className="flex flex-col md:flex-row gap-8">
            
            <aside className="md:w-64 flex-shrink-0">
              <TabsList className="flex flex-col h-auto w-full gap-2 bg-transparent p-0">
                <TabsTrigger value="personal" className="w-full justify-start px-4 py-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground border border-transparent data-[state=active]:border-border hover:bg-muted/50 transition-colors rounded-lg">
                  <User className="w-4 h-4 mr-3" /> Personal Info
                </TabsTrigger>
                <TabsTrigger value="achievements" className="w-full justify-start px-4 py-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground border border-transparent data-[state=active]:border-border hover:bg-muted/50 transition-colors rounded-lg">
                  <Trophy className="w-4 h-4 mr-3" /> Achievements
                </TabsTrigger>
                <TabsTrigger value="security" className="w-full justify-start px-4 py-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground border border-transparent data-[state=active]:border-border hover:bg-muted/50 transition-colors rounded-lg">
                  <Shield className="w-4 h-4 mr-3" /> Security
                </TabsTrigger>
                <TabsTrigger value="emergency" className="w-full justify-start px-4 py-3 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground border border-transparent data-[state=active]:border-border hover:bg-muted/50 transition-colors rounded-lg">
                  <Heart className="w-4 h-4 mr-3" /> Emergency
                </TabsTrigger>
              </TabsList>
            </aside>

            <div className="flex-1 min-w-0">
              
              {/* Personal Info Tab */}
              <TabsContent value="personal" className="mt-0 space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Personal Information</CardTitle>
                        <CardDescription>Update your personal details</CardDescription>
                      </div>
                      {!isEditing ? (
                        <Button onClick={() => setIsEditing(true)} size="sm" variant="outline">
                          <Settings className="w-4 h-4 mr-2" /> Edit
                        </Button>
                      ) : (
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm" onClick={handleCancelEdit}>Cancel</Button>
                          <Button size="sm" onClick={handleSaveChanges}><Check className="w-4 h-4 mr-2" /> Save</Button>
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  <Separator />
                  <CardContent className="space-y-6 pt-6">
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>First Name</Label>
                        <Input value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} disabled={!isEditing} />
                      </div>
                      <div className="space-y-2">
                        <Label>Last Name</Label>
                        <Input value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} disabled={!isEditing} />
                      </div>
                      <div className="space-y-2">
                        <Label>Email</Label>
                        <Input value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} disabled={!isEditing} className="bg-muted" />
                      </div>
                      <div className="space-y-2">
                        <Label>Phone</Label>
                        <Input value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} disabled={!isEditing} />
                      </div>
                      <div className="space-y-2">
                        <Label>Date of Birth</Label>
                        <Input type="date" value={formData.dateOfBirth} onChange={e => setFormData({...formData, dateOfBirth: e.target.value})} disabled={!isEditing} />
                      </div>
                    </div>

                    <div className="space-y-4 pt-4">
                      <h3 className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                        <MapPin className="w-4 h-4" /> Address Details
                      </h3>
                      {isEditing ? (
                          <div className="space-y-2 mb-4">
                              <Label>Search Address</Label>
                              <GoogleAddressInput 
                                  defaultValue={formData.address}
                                  onAddressSelect={handleAddressSelect}
                                  onInputChange={(val) => setFormData(prev => ({...prev, address: val}))}
                                  placeholder="Start typing your address..."
                              />
                          </div>
                      ) : null}

                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2 md:col-span-2">
                          <Label>Street / Full Address</Label>
                          <Input value={formData.address || formData.street} onChange={e => setFormData({...formData, street: e.target.value, address: e.target.value})} disabled={!isEditing} />
                        </div>
                        <div className="space-y-2">
                          <Label>City</Label>
                          <Input value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} disabled={!isEditing} />
                        </div>
                        <div className="space-y-2">
                          <Label>State</Label>
                          <Input value={formData.state} onChange={e => setFormData({...formData, state: e.target.value})} disabled={!isEditing} />
                        </div>
                        <div className="space-y-2">
                          <Label>Zip Code</Label>
                          <Input value={formData.zipCode} onChange={e => setFormData({...formData, zipCode: e.target.value})} disabled={!isEditing} />
                        </div>
                        <div className="space-y-2">
                          <Label>Country</Label>
                          <Select value={formData.country} onValueChange={v => setFormData({...formData, country: v})} disabled={!isEditing}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="United States">United States</SelectItem>
                              <SelectItem value="Canada">Canada</SelectItem>
                              <SelectItem value="United Kingdom">United Kingdom</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Achievements Tab */}
              <TabsContent value="achievements" className="mt-0">
                <BadgesDisplay />
              </TabsContent>

              {/* Security Tab - PASSWORD LOGIC & DELETE */}
              <TabsContent value="security" className="mt-0 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Authentication</CardTitle>
                    <CardDescription>Manage your password and 2FA</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Key className="w-4 h-4" /> <Label>Password</Label>
                        </div>
                        <p className="text-xs text-muted-foreground">Last changed recently</p>
                      </div>
                      <Button variant="outline" onClick={() => setShowPasswordDialog(true)}>Change</Button>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Shield className="w-4 h-4" /> <Label>Two-Factor Auth</Label>
                        </div>
                        <p className="text-xs text-muted-foreground">{profile.twoFactorEnabled ? 'Enabled' : 'Disabled'}</p>
                      </div>
                      <Button variant="outline">{profile.twoFactorEnabled ? 'Manage' : 'Enable'}</Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-red-100 dark:border-red-900/20">
                  <CardHeader>
                    <CardTitle className="text-destructive flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5" /> Danger Zone
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Delete Account</Label>
                        <p className="text-xs text-muted-foreground">Permanently remove your data and access.</p>
                      </div>
                      <Button variant="destructive" onClick={() => setShowDeleteDialog(true)}>Delete</Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Emergency Tab - FIXED: Added Save Buttons */}
              <TabsContent value="emergency" className="mt-0">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Emergency Contact</CardTitle>
                        <CardDescription>Who to call in an emergency</CardDescription>
                      </div>
                      {!isEditing ? (
                        <Button onClick={() => setIsEditing(true)} size="sm" variant="outline">
                          <Settings className="w-4 h-4 mr-2" /> Edit
                        </Button>
                      ) : (
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm" onClick={handleCancelEdit}>Cancel</Button>
                          <Button size="sm" onClick={handleSaveChanges}><Check className="w-4 h-4 mr-2" /> Save</Button>
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Contact Name</Label>
                      <Input value={formData.emergencyContactName} onChange={e => setFormData({...formData, emergencyContactName: e.target.value})} disabled={!isEditing} />
                    </div>
                    <div className="space-y-2">
                      <Label>Phone Number</Label>
                      <Input value={formData.emergencyContactPhone} onChange={e => setFormData({...formData, emergencyContactPhone: e.target.value})} disabled={!isEditing} />
                    </div>
                    <div className="space-y-2">
                      <Label>Relationship</Label>
                      <Select value={formData.emergencyContactRelation} onValueChange={v => setFormData({...formData, emergencyContactRelation: v})} disabled={!isEditing}>
                        <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Spouse">Spouse</SelectItem>
                          <SelectItem value="Parent">Parent</SelectItem>
                          <SelectItem value="Sibling">Sibling</SelectItem>
                          <SelectItem value="Friend">Friend</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

            </div>
          </Tabs>
        </AnimatedSection>
      </div>

      {/* --- MODALS --- */}
      <Dialog open={showAvatarModal} onOpenChange={setShowAvatarModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Select Avatar</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-3 gap-4 py-4">
            {avatarOptions.map((avatar, i) => (
              <button key={i} onClick={() => handleAvatarSelect(avatar)} className={`relative aspect-square rounded-full overflow-hidden border-2 hover:scale-105 transition-all ${profile.profilePicture === avatar ? 'border-primary ring-2 ring-primary' : 'border-muted'}`}>
                <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
                {profile.profilePicture === avatar && <div className="absolute inset-0 bg-primary/20 flex items-center justify-center"><Check className="w-8 h-8 text-primary" /></div>}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Password Dialog - FIXED: With Eye Icons & Logic */}
      <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
        <DialogContent>
          <DialogHeader><DialogTitle>Change Password</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2 relative">
              <Label>Current Password</Label>
              <div className="relative">
                <Input 
                  type={showCurrentPass ? "text" : "password"} 
                  value={passwordForm.currentPassword}
                  onChange={e => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                  className="pr-10"
                />
                <button 
                  type="button" 
                  onClick={() => setShowCurrentPass(!showCurrentPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="space-y-2 relative">
              <Label>New Password</Label>
              <div className="relative">
                <Input 
                  type={showNewPass ? "text" : "password"} 
                  value={passwordForm.newPassword}
                  onChange={e => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                  className="pr-10"
                />
                <button 
                  type="button" 
                  onClick={() => setShowNewPass(!showNewPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="space-y-2 relative">
              <Label>Confirm Password</Label>
              <div className="relative">
                <Input 
                  type={showConfirmPass ? "text" : "password"} 
                  value={passwordForm.confirmPassword}
                  onChange={e => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                  className="pr-10"
                />
                <button 
                  type="button" 
                  onClick={() => setShowConfirmPass(!showConfirmPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPasswordDialog(false)}>Cancel</Button>
            <Button onClick={handlePasswordUpdate}>Update</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Account?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. All your personal data, order history, and account settings will be permanently removed from our database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteAccount} 
              className="bg-destructive hover:bg-destructive/90"
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Permanently Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}