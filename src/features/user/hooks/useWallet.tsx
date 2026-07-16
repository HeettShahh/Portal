import {
  collection,
  doc,
  increment,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc
} from 'firebase/firestore';
import {
  ArrowUpRight,
  CreditCard,
  DollarSign,
  Gift,
  Package,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Users
} from 'lucide-react';
import React, { createContext, ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { auth, db } from '../../../firebaseConfig';

// --- Types ---
export type TransactionType = 
  | 'add_funds' 
  | 'delivery_payment' 
  | 'refund' 
  | 'promo_credit' 
  | 'referral_bonus'
  | 'cashback'
  | 'driver_earning'  // ✅ For delivery earnings
  | 'tip'             // ✅ For tips received
  | 'withdrawal'
  | 'auto_reload';

export type Transaction = {
  id: string;
  type: TransactionType;
  amount: number;
  description: string;
  date: string;
  timestamp: any; 
  status: 'completed' | 'pending' | 'failed';
  orderId?: string;
  deliveryId?: string;  // ✅ NEW: Link to delivery
  balanceAfter: number;
};

export type WalletSettings = {
  autoReload: boolean;
  autoReloadThreshold: number;
  autoReloadAmount: number;
  defaultPaymentMethod?: string;
};

type WalletContextType = {
  balance: number;
  transactions: Transaction[];
  settings: WalletSettings;
  isProcessing: boolean;
  isLoading: boolean;
  addFunds: (amount: number, paymentMethodId: string, type?: TransactionType) => Promise<void>;
  addTestFunds: () => Promise<void>;
  withdrawFunds: (amount: number, methodId: string) => Promise<boolean>;
  deductFunds: (amount: number, description: string, orderId?: string) => Promise<boolean>;
  
  // ✅ NEW: Driver earning functions
  addDriverEarning: (amount: number, description: string, deliveryId: string) => Promise<boolean>;
  addTip: (amount: number, description: string, deliveryId: string) => Promise<boolean>;
  addReferralBonus: (amount: number) => Promise<boolean>;
  
  updateSettings: (newSettings: Partial<WalletSettings>) => Promise<void>;
  getTransactionsByType: (type: TransactionType | 'all') => Transaction[];
  getFormattedBalance: () => string;
  getTotalAdded: () => number;
  getTotalSpent: () => number;
  getTypeLabel: (type: TransactionType) => string;
  getTypeIcon: (type: TransactionType) => React.ElementType;
  getTypeColor: (type: TransactionType) => string;
};

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: ReactNode }) {
  const [balance, setBalance] = useState<number>(0); 
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [settings, setSettings] = useState<WalletSettings>({
    autoReload: false,
    autoReloadThreshold: 20,
    autoReloadAmount: 50,
  });

  const user = auth.currentUser;
  const isReloadingRef = useRef(false);

  // 1. REAL-TIME SYNC
  useEffect(() => {
    if (!user) {
      setBalance(0);
      setIsLoading(false);
      return;
    }

    // Listener for Balance
    const walletRef = doc(db, 'users', user.uid, 'wallet', 'info');
    const unsubWallet = onSnapshot(walletRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setBalance(data.balance || 0);
        if (data.settings) setSettings(data.settings);
      } else {
        // Init wallet if it doesn't exist
        setDoc(walletRef, { balance: 0, settings }, { merge: true });
      }
      setIsLoading(false);
    });

    // Listener for History
    const q = query(
      collection(db, 'users', user.uid, 'transactions'),
      orderBy('timestamp', 'desc')
    );

    const unsubTx = onSnapshot(q, (snapshot) => {
      const txs = snapshot.docs.map(d => ({ 
        id: d.id, 
        ...d.data(),
        date: d.data().timestamp?.toDate ? d.data().timestamp.toDate().toLocaleDateString() : new Date().toLocaleDateString()
      })) as Transaction[];
      setTransactions(txs);
    });

    return () => {
      unsubWallet();
      unsubTx();
    };
  }, [user]);

  // 2. AUTO-RELOAD WATCHER
  useEffect(() => {
    if (settings.autoReload && !isReloadingRef.current && balance < settings.autoReloadThreshold) {
      console.log(`Auto-reload triggered: Balance $${balance} < Threshold $${settings.autoReloadThreshold}`);
      triggerAutoReload();
    }
  }, [balance, settings]); 

  const triggerAutoReload = async () => {
    if (!user || isReloadingRef.current) return;
    
    isReloadingRef.current = true;
    toast.info("Low balance: Auto-reloading wallet...");

    try {
      await addFunds(settings.autoReloadAmount, 'auto_reload_system', 'auto_reload');
      toast.success(`Auto-reloaded $${settings.autoReloadAmount}`);
    } catch (error) {
      console.error("Auto-reload failed", error);
      toast.error("Auto-reload failed. Please check payment method.");
    } finally {
      setTimeout(() => { isReloadingRef.current = false; }, 2000);
    }
  };

  // --- ACTIONS ---

  const addTestFunds = async () => {
    if (!user) {
        toast.error("You must be logged in to add funds.");
        return;
    }
    try {
        const walletRef = doc(db, 'users', user.uid, 'wallet', 'info');
        await setDoc(walletRef, { 
            balance: increment(1000),
            updatedAt: serverTimestamp()
        }, { merge: true });
        toast.success("💰 Added $1,000 Test Funds");
    } catch (error: any) {
        console.error("Test funds failed:", error);
        toast.error(`Failed: ${error.message}`);
    }
  };
  
  const addFunds = async (amount: number, paymentMethodId: string, type: TransactionType = 'add_funds') => {
    if(!user) return;
    setIsProcessing(true);
    
    try {
        const walletRef = doc(db, 'users', user.uid, 'wallet', 'info');
        const transactionsRef = collection(db, 'users', user.uid, 'transactions');

        await runTransaction(db, async (transaction) => {
            const sfDoc = await transaction.get(walletRef);
            if (!sfDoc.exists()) throw "Wallet does not exist!";

            const newBalance = (sfDoc.data().balance || 0) + amount;

            transaction.update(walletRef, { balance: newBalance });

            const newTxRef = doc(transactionsRef);
            transaction.set(newTxRef, {
                type: type,
                amount: amount,
                description: type === 'auto_reload' ? 'Auto-Reload Deposit' : 'Deposit via Card', 
                timestamp: serverTimestamp(),
                status: 'completed',
                balanceAfter: newBalance
            });
        });
        
        if (type !== 'auto_reload') toast.success(`$${amount} added successfully!`);
    } catch (error) {
        console.error("Add Funds Error:", error);
        toast.error("Failed to add funds.");
    } finally {
        setIsProcessing(false);
    }
  };

  // ✅ NEW: Add driver earning (called when delivery completes)
  const addDriverEarning = async (amount: number, description: string, deliveryId: string) => {
    if(!user) return false;
    setIsProcessing(true);

    try {
        const walletRef = doc(db, 'users', user.uid, 'wallet', 'info');
        const transactionsRef = collection(db, 'users', user.uid, 'transactions');

        await runTransaction(db, async (transaction) => {
            const sfDoc = await transaction.get(walletRef);
            if (!sfDoc.exists()) throw "Wallet does not exist!";

            const newBalance = (sfDoc.data().balance || 0) + amount;

            transaction.update(walletRef, { balance: newBalance });

            const newTxRef = doc(transactionsRef);
            transaction.set(newTxRef, {
                type: 'driver_earning',
                amount: amount,
                description: description,
                timestamp: serverTimestamp(),
                status: 'completed',
                deliveryId: deliveryId,
                balanceAfter: newBalance
            });
        });

        toast.success(`Earned $${amount.toFixed(2)}`);
        return true;
    } catch (error) {
        console.error("Driver Earning Error:", error);
        toast.error("Failed to add earning");
        return false;
    } finally {
        setIsProcessing(false);
    }
  };

  // ✅ NEW: Add tip (called when customer tips)
  const addTip = async (amount: number, description: string, deliveryId: string) => {
    if(!user) return false;
    setIsProcessing(true);

    try {
        const walletRef = doc(db, 'users', user.uid, 'wallet', 'info');
        const transactionsRef = collection(db, 'users', user.uid, 'transactions');

        await runTransaction(db, async (transaction) => {
            const sfDoc = await transaction.get(walletRef);
            if (!sfDoc.exists()) throw "Wallet does not exist!";

            const newBalance = (sfDoc.data().balance || 0) + amount;

            transaction.update(walletRef, { balance: newBalance });

            const newTxRef = doc(transactionsRef);
            transaction.set(newTxRef, {
                type: 'tip',
                amount: amount,
                description: description,
                timestamp: serverTimestamp(),
                status: 'completed',
                deliveryId: deliveryId,
                balanceAfter: newBalance
            });
        });

        toast.success(`Received tip: $${amount.toFixed(2)}`);
        return true;
    } catch (error) {
        console.error("Tip Error:", error);
        toast.error("Failed to add tip");
        return false;
    } finally {
        setIsProcessing(false);
    }
  };

  // ✅ NEW: Add referral bonus
  const addReferralBonus = async (amount: number) => {
    if(!user) return false;
    setIsProcessing(true);

    try {
        const walletRef = doc(db, 'users', user.uid, 'wallet', 'info');
        const transactionsRef = collection(db, 'users', user.uid, 'transactions');

        await runTransaction(db, async (transaction) => {
            const sfDoc = await transaction.get(walletRef);
            if (!sfDoc.exists()) throw "Wallet does not exist!";

            const newBalance = (sfDoc.data().balance || 0) + amount;

            transaction.update(walletRef, { balance: newBalance });

            const newTxRef = doc(transactionsRef);
            transaction.set(newTxRef, {
                type: 'referral_bonus',
                amount: amount,
                description: 'Referral Bonus',
                timestamp: serverTimestamp(),
                status: 'completed',
                balanceAfter: newBalance
            });
        });

        toast.success(`Referral bonus: $${amount.toFixed(2)}`);
        return true;
    } catch (error) {
        console.error("Referral Bonus Error:", error);
        toast.error("Failed to add referral bonus");
        return false;
    } finally {
        setIsProcessing(false);
    }
  };

  const withdrawFunds = async (amount: number, methodId: string) => {
    if(!user) return false;
    setIsProcessing(true);

    try {
        const walletRef = doc(db, 'users', user.uid, 'wallet', 'info');
        const transactionsRef = collection(db, 'users', user.uid, 'transactions');

        await runTransaction(db, async (transaction) => {
            const sfDoc = await transaction.get(walletRef);
            if (!sfDoc.exists()) throw "Wallet does not exist!";

            const currentBalance = sfDoc.data().balance || 0;
            if (currentBalance < amount) {
                throw "Insufficient funds"; 
            }

            const newBalance = currentBalance - amount;

            transaction.update(walletRef, { balance: newBalance });
            
            const newTxRef = doc(transactionsRef);
            transaction.set(newTxRef, {
                type: 'withdrawal',
                amount: -amount,
                description: `Withdrawal to Bank`,
                timestamp: serverTimestamp(),
                status: 'completed',
                balanceAfter: newBalance
            });
        });

        toast.success("Payout processed successfully");
        return true;
    } catch (error) {
        console.error("Withdraw Error:", error);
        toast.error("Withdrawal failed");
        return false;
    } finally {
        setIsProcessing(false);
    }
  };

  const deductFunds = async (amount: number, description: string, orderId?: string) => {
    if(!user) return false;
    setIsProcessing(true);
    
    try {
        const walletRef = doc(db, 'users', user.uid, 'wallet', 'info');
        const transactionsRef = collection(db, 'users', user.uid, 'transactions');

        await runTransaction(db, async (transaction) => {
            const sfDoc = await transaction.get(walletRef);
            if (!sfDoc.exists()) throw "Wallet does not exist! Try adding funds first.";

            const currentBalance = sfDoc.data().balance || 0;
            if (currentBalance < amount) {
                throw "Insufficient funds";
            }

            const newBalance = currentBalance - amount;

            transaction.update(walletRef, { balance: newBalance });
            
            const newTxRef = doc(transactionsRef);
            transaction.set(newTxRef, {
                type: 'delivery_payment',
                amount: -amount,
                description: description,
                timestamp: serverTimestamp(),
                status: 'completed',
                orderId: orderId || null,
                balanceAfter: newBalance
            });
        });
        return true;
    } catch (e) {
        console.error(e);
        toast.error("Payment failed: Insufficient funds or error.");
        return false;
    } finally {
      setIsProcessing(false);
    }
  };

  const updateSettings = async (newSettings: Partial<WalletSettings>) => {
    if (!user) return;
    const walletRef = doc(db, 'users', user.uid, 'wallet', 'info');
    const updated = { ...settings, ...newSettings };
    await runTransaction(db, async (t) => {
        t.update(walletRef, { settings: updated });
    });
    setSettings(updated);
  };

  // 3. UI HELPERS
  const getFormattedBalance = () => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(balance);
  };

  const getTransactionsByType = (type: TransactionType | 'all') => {
    return type === 'all' ? transactions : transactions.filter(t => t.type === type);
  };

  const getTotalAdded = () => transactions
    .filter(t => t.amount > 0 && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);

  const getTotalSpent = () => Math.abs(transactions
    .filter(t => t.amount < 0 && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0));

  const getTypeLabel = (type: TransactionType) => {
    const labels: Record<TransactionType, string> = {
      add_funds: 'Deposit',
      delivery_payment: 'Payment',
      refund: 'Refund',
      promo_credit: 'Credit',
      referral_bonus: 'Bonus',
      cashback: 'Cashback',
      driver_earning: 'Earnings',
      tip: 'Tip',
      withdrawal: 'Payout',
      auto_reload: 'Auto Reload'
    };
    return labels[type];
  };

  const getTypeIcon = (type: TransactionType) => {
    const icons: Record<TransactionType, React.ElementType> = {
      add_funds: Plus,
      delivery_payment: Package,
      refund: RotateCcw,
      promo_credit: Gift,
      referral_bonus: Users,
      cashback: Sparkles,
      driver_earning: ArrowUpRight,
      tip: DollarSign,
      withdrawal: CreditCard,
      auto_reload: RefreshCw
    };
    return icons[type] || Package;
  };

  const getTypeColor = (type: TransactionType) => {
    const colors: Record<TransactionType, string> = {
      add_funds: 'text-green-600',
      delivery_payment: 'text-red-600',
      refund: 'text-blue-600',
      promo_credit: 'text-purple-600',
      referral_bonus: 'text-orange-600',
      cashback: 'text-yellow-600',
      driver_earning: 'text-blue-500',
      tip: 'text-green-500',
      withdrawal: 'text-slate-600',
      auto_reload: 'text-indigo-600'
    };
    return colors[type];
  };

  return (
    <WalletContext.Provider value={{
      balance, transactions, settings, isProcessing, isLoading,
      addFunds, addTestFunds, withdrawFunds, deductFunds,
      addDriverEarning, addTip, addReferralBonus, // ✅ NEW: Export new functions
      getFormattedBalance, updateSettings, getTransactionsByType, getTotalAdded, getTotalSpent,
      getTypeLabel, getTypeIcon, getTypeColor
    }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) throw new Error('useWallet must be used within a WalletProvider');
  return context;
}