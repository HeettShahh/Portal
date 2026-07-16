// src/features/auth/authService.ts
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider,
  User
} from "firebase/auth";
import { app } from "../../firebaseConfig";

const auth = getAuth(app);

export const loginWithGoogle = async (): Promise<User | undefined> => {
  const provider = new GoogleAuthProvider();
  
  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;
    console.log("Google Login Success:", user.email);
    return user;
  } catch (error: any) {
    const errorCode = error.code;
    
    if (errorCode === 'auth/popup-closed-by-user' || errorCode === 'auth/cancelled-popup-request') {
        console.warn("Google Login cancelled by user.");
        return undefined;
    }

    console.error(`Google Login Error (${errorCode}):`, error.message);
    throw error;
  }
};