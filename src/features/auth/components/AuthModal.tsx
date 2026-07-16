import { AlertCircle, Chrome, Eye, EyeOff, Gift, Mail, Package, Truck } from 'lucide-react';
// REMOVED: Apple icon import
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Alert, AlertDescription } from "../../../components/ui/alert";
import { Button } from '../../../components/ui/button';
import {
  Dialog, DialogContent,
  DialogDescription,
  DialogHeader, DialogTitle,
} from '../../../components/ui/dialog';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Separator } from '../../../components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../components/ui/tabs';
import { auth, db } from '../../../firebaseConfig';

import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  updateProfile,
  User as FirebaseUser
} from 'firebase/auth';
import { User } from '../../../App';

// Import Firestore functions
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where
} from 'firebase/firestore';

// Import ONLY Google Login
import { loginWithGoogle } from '../authService';

export type AuthUser = User & { accountType: 'user' | 'driver' };

type AuthModalProps = {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'login' | 'signup';
  defaultRole?: 'user' | 'driver'; // ✅ ADDED: Accept default role
  suggestedAccountType?: 'user' | 'driver'; 
  onAuthSuccess: (user: AuthUser) => void; 
};

export function AuthModal({ 
  isOpen, 
  onClose, 
  defaultTab = 'login', 
  defaultRole = 'user', // ✅ Default to 'user', but can be 'driver'
  suggestedAccountType = 'user',
  onAuthSuccess 
}: AuthModalProps) {
  
  // --- STATE MANAGEMENT  ---
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>(defaultTab);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Signup state
  const [signupFirstName, setSignupFirstName] = useState('');
  const [signupLastName, setSignupLastName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');
  const [referralCodeInput, setReferralCodeInput] = useState(''); 
  
  // Account Type state
  const [signupAccountType, setSignupAccountType] = useState<'user' | 'driver'>(suggestedAccountType);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setLoading(false);
      setActiveTab(defaultTab);
      // Ensure we use the passed prop logic correctly when reopening
      setSignupAccountType(defaultRole || suggestedAccountType);
      setErrors({});
      setLoginEmail('');
      setLoginPassword('');
      setSignupFirstName('');
      setSignupLastName('');
      setSignupEmail('');
      setSignupPassword('');
      setSignupConfirmPassword('');
      setReferralCodeInput('');
    }
  }, [isOpen, defaultTab, defaultRole ,suggestedAccountType]);

  // --- VALIDATION LOGIC ---
  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password: string) => {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return passwordRegex.test(password);
  };

  // --- HELPER: Process Referral ---
  const processReferral = async (code: string, newUserId: string, newUserName: string, newUserEmail: string) => {
    try {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('referralCode', '==', code.toUpperCase()));
        const snapshot = await getDocs(q);

        if (!snapshot.empty) {
            const referrerDoc = snapshot.docs[0];
            const referrerId = referrerDoc.id;

            await addDoc(collection(db, 'referrals'), {
                referrerId: referrerId,
                referredUserId: newUserId,
                name: newUserName,
                email: newUserEmail, 
                status: 'joined',
                createdAt: serverTimestamp(),
                joinedAt: serverTimestamp(),
                orderCount: 0,
                rewardAmount: 10,
                rewarded: false
            });

            return true; 
        }
        return false; 
    } catch (error) {
        console.error("Referral Error", error);
        return false;
    }
  };

  // --- HELPER: Handle Successful Auth ---
  const handleAuthSuccess = async (firebaseUser: FirebaseUser) => {
      try {
        const userDocRef = doc(db, "users", firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        let detectedType: 'user' | 'driver' = 'user'; 
        
        if (userDoc.exists()) {
            const userData = userDoc.data();
            if (userData.accountType === 'driver') {
                detectedType = 'driver';
            }
        } else {
            // New Social User Logic
            const fullName = firebaseUser.displayName || "User";
            const myReferralCode = fullName.substring(0,3).toUpperCase() + Math.floor(1000+Math.random()*9000);

            // Use the currently selected signup type for social login creation too
            detectedType = signupAccountType;

            await setDoc(userDocRef, {
                name: fullName,
                firstName: fullName.split(' ')[0] || 'User', // Split name for profile compatibility
                lastName: fullName.split(' ')[1] || '',
                email: firebaseUser.email,
                accountType: detectedType,
                referralCode: myReferralCode,
                createdAt: serverTimestamp(),
                walletBalance: 0,
                // --- INITIALIZE STATS ---
                totalSpent: 0,
                totalDeliveries: 0,
                streakDays: 0,
                xp: 0,
                level: 1,
                paymentMethods: []
            });
             await setDoc(doc(db, 'users', firebaseUser.uid, 'wallet', 'info'), {
                balance: 0,
                settings: { autoReload: false, autoReloadThreshold: 10, autoReloadAmount: 25 }
            });
        }

        toast.success(`Welcome, ${firebaseUser.displayName || 'User'}!`);
        onAuthSuccess({
            email: firebaseUser.email || '',
            name: firebaseUser.displayName || 'User',
            uid: firebaseUser.uid,
            accountType: detectedType
        });
        onClose();

      } catch (error) {
          console.error("Auth Success Handler Error:", error);
          toast.error("Failed to setup user profile.");
      }
  };

  // --- AUTH HANDLERS ---
  const handleSocialAuth = async (provider: string) => {
    setLoading(true);
    try {
        let user: FirebaseUser | undefined;
        
        if (provider === 'google') {
            user = await loginWithGoogle();
        } else if (provider === 'email') {
             setActiveTab('login');
             setLoading(false);
             return;
        }

        if (user) {
            await handleAuthSuccess(user);
        }

    } catch (error: any) {
        console.error("Social Auth Failed:", error);
    } finally {
        setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    const newErrors: { [key: string]: string } = {};

    if (!loginEmail) newErrors.loginEmail = 'Email is required';
    else if (!validateEmail(loginEmail)) newErrors.loginEmail = 'Invalid email address';
    if (!loginPassword) newErrors.loginPassword = 'Password is required';

    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }

    try {
      setLoading(true);
      const userCredential = await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
      await handleAuthSuccess(userCredential.user);
    } catch (err: any) {
      const errorCode = err.code;
      if (errorCode === 'auth/user-not-found' || errorCode === 'auth/invalid-credential') {
        toast.info("Account not found", {
          description: "We couldn't find an account with that email. Would you like to sign up?",
          action: {
            label: "Sign Up",
            onClick: () => setActiveTab('signup') 
          }
        });
      } else if (errorCode === 'auth/wrong-password') {
         toast.error('Login failed', { description: 'Incorrect password.' });
      } else {
         toast.error('Login failed', { description: err.message });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    const newErrors: { [key: string]: string } = {};

    if (!signupFirstName) newErrors.signupFirstName = 'First name is required';
    if (!signupLastName) newErrors.signupLastName = 'Last name is required';
    if (!signupEmail) newErrors.signupEmail = 'Email is required';
    else if (!validateEmail(signupEmail)) newErrors.signupEmail = 'Invalid email address';
    if (!signupPassword) newErrors.signupPassword = 'Password is required';
    else if (!validatePassword(signupPassword))
      newErrors.signupPassword = 'Password must meet all security requirements';
    if (!signupConfirmPassword) newErrors.signupConfirmPassword = 'Please confirm your password';
    else if (signupPassword !== signupConfirmPassword)
      newErrors.signupConfirmPassword = 'Passwords do not match';

    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }

    try {
      setLoading(true);
      
      const userCredential = await createUserWithEmailAndPassword(auth, signupEmail, signupPassword);
      const user = userCredential.user;
      const fullName = `${signupFirstName} ${signupLastName}`;
      
      await updateProfile(user, { displayName: fullName });

      const myReferralCode = signupFirstName.substring(0,3).toUpperCase() + Math.floor(1000+Math.random()*9000);

      let bonusApplied = false;
      if (referralCodeInput.trim()) {
         bonusApplied = await processReferral(referralCodeInput, user.uid, fullName, signupEmail);
      }

      await setDoc(doc(db, 'users', user.uid), {
        name: fullName,
        firstName: signupFirstName, // Explicitly save these
        lastName: signupLastName,
        email: signupEmail,
        accountType: signupAccountType, // Use the selected type (defaulted to driver if passed)
        referralCode: myReferralCode, 
        createdAt: serverTimestamp(),
        walletBalance: bonusApplied ? 10 : 0,
        // --- INITIALIZE STATS ---
        totalSpent: 0,
        totalDeliveries: 0,
        streakDays: 0,
        xp: 0,
        level: 1,
        paymentMethods: []
      });
      
      await setDoc(doc(db, 'users', user.uid, 'wallet', 'info'), {
          balance: bonusApplied ? 10 : 0,
          settings: { autoReload: false, autoReloadThreshold: 10, autoReloadAmount: 25 }
      });

      if (bonusApplied) {
          toast.success('Referral code applied! You got $10 credit.');
      }

      onAuthSuccess({
        email: user.email || signupEmail,
        name: fullName,
        uid: user.uid,
        accountType: signupAccountType // Pass back the type so LandingPage redirects
      });
      onClose();

    } catch (err: any) {
       if (err.code === 'auth/email-already-in-use') {
         toast.error('Signup failed', { description: 'This email is already in use.' });
       } else {
         toast.error('Signup failed', { description: err.message });
       }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!loginEmail) {
      setErrors({ loginEmail: 'Please enter your email to reset password.' });
      toast.error('Please enter your email first.');
      return;
    }
    if (!validateEmail(loginEmail)) {
      setErrors({ loginEmail: 'Please enter a valid email.' });
      return;
    }

    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, loginEmail);
      toast.success('Password reset email sent!', { 
        description: `Check your inbox at ${loginEmail}` 
      });
    } catch (err: any) {
      if (err.code === 'auth/user-not-found') {
         toast.error('Account not found', { description: "No user exists with this email." });
      } else {
         toast.error('Error', { description: err.message });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Welcome to Portal</DialogTitle>
          <DialogDescription>
            Sign in to your account or create a new one to get started with Portal deliveries.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'login' | 'signup')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Login</TabsTrigger>
            <TabsTrigger value="signup">Sign Up</TabsTrigger>
          </TabsList>

          {/* --- LOGIN TAB --- */}
          <TabsContent value="login" className="space-y-4">
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="login-email">Email</Label>
                <Input
                  id="login-email"
                  type="email"
                  placeholder="you@example.com"
                  value={loginEmail}
                  onChange={(e) => {
                    setLoginEmail(e.target.value);
                    setErrors({ ...errors, loginEmail: '' });
                  }}
                  className={errors.loginEmail ? 'border-red-500' : ''}
                  required
                />
                {errors.loginEmail && <p className="text-sm text-red-600 mt-1">{errors.loginEmail}</p>}
              </div>

              <div>
                <Label htmlFor="login-password">Password</Label>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => {
                      setLoginPassword(e.target.value);
                      setErrors({ ...errors, loginPassword: '' });
                    }}
                    className={errors.loginPassword ? 'border-red-500' : ''}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.loginPassword && (
                  <p className="text-sm text-red-600 mt-1">{errors.loginPassword}</p>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-sm text-blue-600 hover:underline"
                  disabled={loading}
                >
                  Forgot password?
                </button>
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? 'Logging in...' : 'Login'}
              </Button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <Separator />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
              </div>
            </div>

            {/* UPDATED: Only Google and Email icons (2 columns) */}
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" onClick={() => handleSocialAuth('google')}>
                <Chrome className="w-5 h-5 mr-2" /> Google
              </Button>
              <Button variant="outline" onClick={() => handleSocialAuth('email')}>
                <Mail className="w-5 h-5 mr-2" /> Email
              </Button>
            </div>
          </TabsContent>

          {/* --- SIGNUP TAB --- */}
          <TabsContent value="signup" className="space-y-4">
            <form onSubmit={handleSignup} className="space-y-4">
              
              {/* Account Type Selection */}
              <div className="space-y-3">
                <Label>Choose Account Type</Label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSignupAccountType('user')}
                    className={`p-4 border-2 rounded-lg transition-all text-left ${
                      signupAccountType === 'user'
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950'
                        : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                    }`}
                  >
                    <Package className={`w-8 h-8 mb-2 ${signupAccountType === 'user' ? 'text-blue-600' : 'text-gray-400'}`} />
                    <p className={`text-sm font-semibold ${signupAccountType === 'user' ? 'text-blue-600' : 'text-muted-foreground'}`}>User</p>
                    <p className="text-xs text-muted-foreground">Send packages</p>
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => setSignupAccountType('driver')}
                    className={`p-4 border-2 rounded-lg transition-all text-left ${
                      signupAccountType === 'driver'
                        ? 'border-green-600 bg-green-50 dark:bg-green-950'
                        : 'border-gray-200 dark:border-gray-700 hover:border-green-300'
                    }`}
                  >
                    <Truck className={`w-8 h-8 mb-2 ${signupAccountType === 'driver' ? 'text-green-600' : 'text-gray-400'}`} />
                    <p className={`text-sm font-semibold ${signupAccountType === 'driver' ? 'text-green-600' : 'text-muted-foreground'}`}>Driver</p>
                    <p className="text-xs text-muted-foreground">Earn money</p>
                  </button>
                </div>
              </div>

              {/* ... (First/Last name inputs same as before) ... */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="signup-firstname">First Name</Label>
                  <Input
                    id="signup-firstname"
                    placeholder="FirstName"
                    value={signupFirstName}
                    onChange={(e) => setSignupFirstName(e.target.value)}
                    className={errors.signupFirstName ? 'border-red-500' : ''}
                    required
                  />
                  {errors.signupFirstName && (
                    <p className="text-xs text-red-600 mt-1">{errors.signupFirstName}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="signup-lastname">Last Name</Label>
                  <Input
                    id="signup-lastname"
                    placeholder="LastName"
                    value={signupLastName}
                    onChange={(e) => setSignupLastName(e.target.value)}
                    className={errors.signupLastName ? 'border-red-500' : ''}
                    required
                  />
                  {errors.signupLastName && (
                    <p className="text-xs text-red-600 mt-1">{errors.signupLastName}</p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="signup-email">Email</Label>
                <Input
                  id="signup-email"
                  type="email"
                  placeholder="you@email.com"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  className={errors.signupEmail ? 'border-red-500' : ''}
                  required
                />
                {errors.signupEmail && (
                  <p className="text-sm text-red-600 mt-1">{errors.signupEmail}</p>
                )}
              </div>

              <div>
                <Label htmlFor="signup-password">Password</Label>
                <div className="relative">
                  <Input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Create a strong password"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    className={errors.signupPassword ? 'border-red-500' : ''}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {!errors.signupPassword && signupPassword && (
                  <div className="mt-2 space-y-1 text-xs">
                    <p className={signupPassword.length >= 8 ? 'text-green-600' : 'text-gray-500'}>✓ At least 8 characters</p>
                    <p className={/[A-Z]/.test(signupPassword) ? 'text-green-600' : 'text-gray-500'}>✓ One uppercase letter</p>
                    <p className={/[a-z]/.test(signupPassword) ? 'text-green-600' : 'text-gray-500'}>✓ One lowercase letter</p>
                    <p className={/\d/.test(signupPassword) ? 'text-green-600' : 'text-gray-500'}>✓ One number</p>
                    <p className={/[@$!%*?&]/.test(signupPassword) ? 'text-green-600' : 'text-gray-500'}>✓ One special character</p>
                  </div>
                )}
                {errors.signupPassword && (
                  <p className="text-xs text-red-600 mt-1">{errors.signupPassword}</p>
                )}
              </div>

              <div>
                <Label htmlFor="signup-confirm">Confirm Password</Label>
                <Input
                  id="signup-confirm"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Re-enter password"
                  value={signupConfirmPassword}
                  onChange={(e) => setSignupConfirmPassword(e.target.value)}
                  className={errors.signupConfirmPassword ? 'border-red-500' : ''}
                  required
                />
                {errors.signupConfirmPassword && (
                  <p className="text-sm text-red-600 mt-1">{errors.signupConfirmPassword}</p>
                )}
              </div>

              {/* Referral Code Input */}
              <div className="bg-purple-50 dark:bg-purple-950/20 p-3 rounded-lg border border-purple-100 dark:border-purple-800">
                <div className="flex items-center gap-2 mb-2">
                    <Gift className="w-4 h-4 text-purple-600" />
                    <Label htmlFor="referral-code" className="text-purple-900 dark:text-purple-100">Got a Referral Code?</Label>
                </div>
                <Input
                  id="referral-code"
                  placeholder="e.g. ALEX1234"
                  value={referralCodeInput}
                  onChange={(e) => setReferralCodeInput(e.target.value.toUpperCase())}
                  className="bg-white dark:bg-background border-purple-200 focus:border-purple-500"
                />
                <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">
                  Enter a friend's code to get $10 credit instantly.
                </p>
              </div>

              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  By signing up, you agree to our Terms of Service and Privacy Policy.
                </AlertDescription>
              </Alert>

              <Button type="submit" className="w-full" size="lg" disabled={loading}>
                {loading ? 'Creating Account...' : 'Create Account'}
              </Button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <Separator />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Or sign up with</span>
              </div>
            </div>

            {/* UPDATED: Only Google and Email icons (2 columns) */}
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" onClick={() => handleSocialAuth('google')} className="w-full">
                <Chrome className="w-5 h-5 mr-2" /> Google
              </Button>
              <Button variant="outline" onClick={() => handleSocialAuth('email')} className="w-full">
                <Mail className="w-5 h-5 mr-2" /> Email
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}