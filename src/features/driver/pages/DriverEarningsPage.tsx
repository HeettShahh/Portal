import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  DollarSign, 
  TrendingUp, 
  Calendar, 
  Download, 
  CreditCard, 
  Wallet, 
  Clock, 
  Package,
  ArrowUpRight,
  Loader2,
  ChevronRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// UI Components
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { AnimatedSection, AnimatedCard } from '../../../components/common/AnimatedSection';

// Hooks
import { useWallet, Transaction } from '../../user/hooks/useWallet';
import { usePaymentMethods } from '../../user/hooks/usePaymentMethods';
import { toast } from 'sonner';

type DriverEarningsPageProps = {
  onBack?: () => void;
};

// --- HELPER: Filter transactions by date period ---
function filterTransactionsByPeriod(transactions: Transaction[], period: 'week' | 'month' | 'year') {
  const now = new Date();
  const startOfPeriod = new Date();

  if (period === 'week') {
    const day = now.getDay(); // 0 is Sunday
    const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Adjust to get Monday
    startOfPeriod.setDate(diff);
    startOfPeriod.setHours(0, 0, 0, 0);
  } else if (period === 'month') {
    startOfPeriod.setDate(1);
    startOfPeriod.setHours(0, 0, 0, 0);
  } else if (period === 'year') {
    startOfPeriod.setMonth(0, 1);
    startOfPeriod.setHours(0, 0, 0, 0);
  }

  return transactions.filter(tx => {
    // Robust date parsing (handles Firestore Timestamps or strings)
    const txDate = tx.timestamp?.toDate ? tx.timestamp.toDate() : new Date(tx.date);
    return txDate >= startOfPeriod;
  });
}

export function DriverEarningsPage({ onBack }: DriverEarningsPageProps) {
  const navigate = useNavigate();
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('week');
  
  // 1. Get Real Wallet Data
  const { 
    balance, 
    transactions, 
    getFormattedBalance, 
    withdrawFunds, 
    isLoading,
    getTypeIcon 
  } = useWallet();

  const { paymentMethods } = usePaymentMethods();

  // 2. CALCULATE REAL STATS (No Mock Data) ✅ FIXED
  const currentStats = useMemo(() => {
    // A. Filter by selected time period
    const periodTxs = filterTransactionsByPeriod(transactions, selectedPeriod);

    // B. Filter only EARNINGS (driver_earning, tip, referral_bonus)
    const earningTxs = periodTxs.filter(tx => 
      ['driver_earning', 'tip', 'referral_bonus'].includes(tx.type)
    );

    // C. Separate by type for detailed stats
    const deliveryEarnings = earningTxs.filter(tx => tx.type === 'driver_earning');
    const tips = earningTxs.filter(tx => tx.type === 'tip');
    const referrals = earningTxs.filter(tx => tx.type === 'referral_bonus');

    // D. Calculate Totals
    const deliveryTotal = deliveryEarnings.reduce((sum, tx) => sum + tx.amount, 0);
    const tipsTotal = tips.reduce((sum, tx) => sum + tx.amount, 0);
    const referralTotal = referrals.reduce((sum, tx) => sum + tx.amount, 0);
    const totalEarnings = deliveryTotal + tipsTotal + referralTotal;

    const deliveriesCount = deliveryEarnings.length;
    
    // E. Calculate Average Per Delivery
    const averagePerTrip = deliveriesCount > 0 ? deliveryTotal / deliveriesCount : 0;

    // F. Estimate Hours (20 mins per delivery = 0.333 hours, round up)
    const estimatedHours = Math.ceil(deliveriesCount * 0.333);

    console.log('📊 Driver Stats:', {
      deliveriesCount,
      deliveryTotal,
      tipsTotal,
      totalEarnings,
      averagePerTrip,
      estimatedHours
    });

    return {
      total: totalEarnings,
      deliveries: deliveriesCount,
      tips: tipsTotal,
      average: averagePerTrip,
      hours: estimatedHours,
      referrals: referralTotal
    };
  }, [transactions, selectedPeriod]);

  // Logic for Payout
  const handleCashOut = async () => {
    const defaultMethod = paymentMethods.find(m => m.isDefault) || paymentMethods[0];
    
    if (!defaultMethod) {
      toast.error("No payout method found", { 
        description: "Please link a bank account or card in your settings." 
      });
      // Redirect to settings to add method
      setTimeout(() => navigate('/driver/settings'), 1500);
      return;
    }

    if (balance <= 0) {
      toast.error("Insufficient balance for payout");
      return;
    }

    await withdrawFunds(balance, defaultMethod.id);
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <motion.div 
        className="bg-gradient-to-r from-green-600 to-emerald-600 text-white p-6 sticky top-0 z-40 shadow-xl"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4 mb-6">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onBack ? onBack() : navigate(-1)}
              className="text-white hover:bg-white/10 rounded-full"
            >
              <ArrowLeft className="w-6 h-6" />
            </Button>
            <div className="flex-1">
              <h1 className="text-2xl font-black tracking-tight uppercase italic">Driver Revenue</h1>
              <p className="text-green-100 text-xs font-bold opacity-80 uppercase tracking-widest">Financial Analytics</p>
            </div>
            <Button variant="secondary" size="sm" className="font-bold rounded-full px-6 text-green-700" onClick={() => toast.info("Exporting CSV...")}>
              <Download className="w-4 h-4 mr-2" /> Export
            </Button>
          </div>

          {/* Period Selector */}
          <div className="flex bg-white/10 p-1 rounded-full w-fit backdrop-blur-md border border-white/20">
            {(['week', 'month', 'year'] as const).map((period) => (
              <button
                key={period}
                onClick={() => setSelectedPeriod(period)}
                className={`px-6 py-2 rounded-full text-xs font-black uppercase tracking-tighter transition-all ${
                  selectedPeriod === period ? 'bg-white text-green-600 shadow-lg' : 'text-white hover:bg-white/10'
                }`}
              >
                {period}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      <AnimatedSection className="max-w-7xl mx-auto p-6 space-y-6">
        
        {/* Balance & Actions */}
        <div className="grid gap-6 md:grid-cols-2">
          <AnimatedCard delay={0.1}>
            <Card className="portal-card bg-gradient-to-br from-card to-muted border-none shadow-xl overflow-hidden relative group">
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Wallet className="w-32 h-32 rotate-12" />
              </div>
              <CardHeader>
                <CardTitle className="text-sm font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-green-600" /> Current Earnings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2 mb-6">
                  <h2 className="text-5xl font-black tracking-tighter">{getFormattedBalance()}</h2>
                  {/* Dynamic Trend Indicator */}
                  {currentStats.total > 0 && (
                     <span className="text-green-500 font-bold text-sm flex items-center gap-1">
                       <TrendingUp className="w-3 h-3" /> Active
                     </span>
                  )}
                </div>
                <Button 
                  className="w-full h-14 portal-button text-lg font-black rounded-2xl shadow-lg bg-green-600 hover:bg-green-700 text-white" 
                  disabled={isLoading || balance <= 0}
                  onClick={handleCashOut}
                >
                  {isLoading ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <><CreditCard className="w-5 h-5 mr-2" /> Instant Payout</>
                  )}
                </Button>
              </CardContent>
            </Card>
          </AnimatedCard>

          <AnimatedCard delay={0.2}>
            <Card className="border-2 border-green-500/10 flex flex-col justify-center">
              <CardHeader>
                <CardTitle className="text-sm font-black uppercase text-muted-foreground tracking-widest flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-green-600" /> Payout Schedule
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center bg-muted/50 p-4 rounded-2xl border">
                  <div>
                    <p className="text-lg font-black leading-none mb-1">Friday, 12:00 PM</p>
                    <p className="text-xs text-muted-foreground font-medium uppercase">Next Automatic Sweep</p>
                  </div>
                  <Badge className="bg-green-500/10 text-green-600 border-green-200 uppercase font-black text-[10px]">On Track</Badge>
                </div>
                <p className="text-[10px] text-muted-foreground text-center font-bold px-4">
                  Earnings are swept to your default payout method every Friday.
                </p>
                <Button variant="outline" className="w-full" onClick={() => navigate('/driver/settings')}>
                    Manage Payment Methods
                </Button>
              </CardContent>
            </Card>
          </AnimatedCard>
        </div>

        {/* DYNAMIC Stats Grid (Calculated from Real Data) ✅ FIXED */}
        <div className="grid gap-4 md:grid-cols-4">
          {[
            { label: 'Deliveries', value: currentStats.deliveries, icon: Package, color: 'text-blue-500' },
            { label: 'Tips', value: `$${currentStats.tips.toFixed(2)}`, icon: DollarSign, color: 'text-green-500' },
            { label: 'Avg / Trip', value: `$${currentStats.average.toFixed(2)}`, icon: ArrowUpRight, color: 'text-indigo-500' },
            { label: 'Est. Hours', value: currentStats.hours, icon: Clock, color: 'text-orange-500' },
          ].map((item, i) => (
            <Card key={i} className="hover:border-green-500/30 transition-colors cursor-default">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase text-muted-foreground mb-1 tracking-widest">{item.label}</p>
                  <p className={`text-2xl font-black ${item.color}`}>{item.value}</p>
                </div>
                <item.icon className={`w-8 h-8 opacity-20 ${item.color}`} />
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Transaction History */}
        <Card className="border-2 border-muted overflow-hidden">
          <CardHeader className="bg-muted/30 border-b flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-black uppercase tracking-tight">Income Stream</CardTitle>
              <CardDescription className="text-xs font-bold uppercase">Recent Earnings Breakdown</CardDescription>
            </div>
            <Button variant="link" size="sm" className="font-bold" onClick={() => navigate('/wallet')}>
              See Full Ledger <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-muted/50">
              {transactions
                // Filter only positive earning types
                .filter(tx => ['driver_earning', 'tip', 'referral_bonus'].includes(tx.type))
                .slice(0, 5)
                .map((tx) => {
                  const Icon = getTypeIcon(tx.type) ?? DollarSign;
                  return (
                    <div key={tx.id} className="flex items-center justify-between p-5 hover:bg-muted/20 transition-colors group">
                      <div className="flex items-center gap-4">
                        <div className="p-3 rounded-2xl bg-card border-2 group-hover:border-green-500/40 transition-all">
                          <Icon className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <p className="font-black text-sm uppercase leading-tight tracking-tight">{tx.description}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <p className="text-[10px] font-black text-muted-foreground uppercase">
                              {tx.date}
                            </p>
                            <Badge variant="outline" className="text-[9px] h-4 uppercase font-black border-green-500/20 text-green-600">
                              {tx.type.replace('_', ' ')}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-black text-green-600 tracking-tighter">
                          +${tx.amount.toFixed(2)}
                        </p>
                        <p className="text-[9px] font-black uppercase text-muted-foreground">REF: {tx.id.slice(0, 6)}</p>
                      </div>
                    </div>
                  );
              })}
              {transactions.filter(tx => ['driver_earning', 'tip', 'referral_bonus'].includes(tx.type)).length === 0 && (
                <div className="p-12 text-center text-muted-foreground font-bold italic">
                  No earning transactions recorded yet. Complete deliveries to see earnings!
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </AnimatedSection>
    </div>
  );
}