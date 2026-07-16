import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Separator } from '../../../components/ui/separator';
import { Switch } from '../../../components/ui/switch';
import { usePaymentMethods } from '../hooks/usePaymentMethods';

import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  DollarSign,
  Download,
  Filter,
  Loader2,
  Package,
  Plus,
  RefreshCw,
  Settings,
  TrendingDown,
  TrendingUp,
  Wallet
} from 'lucide-react';
import { toast } from 'sonner';
import { AnimatedSection } from '../../../components/common/AnimatedSection';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../../components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select';
import { useWallet, type TransactionType } from '../hooks/useWallet';

const presetAmounts = [25, 50, 100, 200];

export function WalletPage() {
  const navigate = useNavigate();

  // Hooks
  const {
    balance,
    transactions,
    settings,
    isProcessing,
    addFunds,
    updateSettings,
    getTransactionsByType,
    getTotalAdded,
    getTotalSpent,
    getTypeIcon,
    getTypeColor,
  } = useWallet();

  const { paymentMethods } = usePaymentMethods(); // Get real saved cards

  // Dialog States
  const [showAddFundsDialog, setShowAddFundsDialog] = useState(false);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  
  // Transaction State
  const [addAmount, setAddAmount] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<TransactionType | 'all'>('all');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');

  // "Real" Banking State
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState<string>('');

  // Settings state
  const [autoReload, setAutoReload] = useState(settings.autoReload);
  const [autoReloadThreshold, setAutoReloadThreshold] = useState(
    settings.autoReloadThreshold.toString()
  );
  const [autoReloadAmount, setAutoReloadAmount] = useState(
    settings.autoReloadAmount.toString()
  );

  // --- ACTIONS ---

  const handleAddFunds = async () => {
    const amount = parseFloat(addAmount);
    
    // 1. Validation
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    if (amount < 5) {
      toast.error('Minimum amount is $5.00');
      return;
    }
    
    // 2. Ensure Payment Method is selected
    // Note: If user has no saved cards, you might want to force them to add one first.
    // For now, we allow selecting "New Card" (mock ID) if list is empty or they choose it.
    const methodId = selectedPaymentMethodId || 'new_card_mock_id';

    try {
      // 3. Call Real Hook (Firestore Transaction)
      await addFunds(amount, methodId);
      
      // Success handling is done inside addFunds via Toast, but we close dialog here
      setShowAddFundsDialog(false);
      setAddAmount('');
    } catch (error) {
      // Error handling is also mostly done in hook, but safe to keep
      console.error(error);
    }
  };

  const handleSaveSettings = async () => {
    const threshold = parseFloat(autoReloadThreshold);
    const amount = parseFloat(autoReloadAmount);

    if (autoReload && (isNaN(threshold) || threshold <= 0)) {
      toast.error('Invalid threshold amount');
      return;
    }
    if (autoReload && (isNaN(amount) || amount <= 0)) {
      toast.error('Invalid reload amount');
      return;
    }

    await updateSettings({
      autoReload,
      autoReloadThreshold: threshold,
      autoReloadAmount: amount,
    });
    
    toast.success('Wallet settings updated');
    setShowSettingsDialog(false);
  };

  // --- HELPERS ---

  const filteredTransactions = getTransactionsByType(selectedFilter).sort((a, b) => {
    if (sortBy === 'date') {
        // Robust sort: Use timestamp object if available, else fall back to date string
        const timeA = a.timestamp?.seconds ? a.timestamp.seconds * 1000 : new Date(a.date).getTime();
        const timeB = b.timestamp?.seconds ? b.timestamp.seconds * 1000 : new Date(b.date).getTime();
        return timeB - timeA;
    } else {
      return Math.abs(b.amount) - Math.abs(a.amount);
    }
  });

  const getTransactionIcon = (type: TransactionType) => {
    const Icon = getTypeIcon(type) ?? Package;
    return <Icon className="w-5 h-5" />;
  };

  const formatTimestamp = (dateStr: string) => {
    // Since we store date as a string in our new Hook, we can just use it directly
    // or re-parse it if we want specific formatting options.
    const date = new Date(dateStr);
    // Safety check
    if(isNaN(date.getTime())) return dateStr;

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.nav
        className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-40"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => navigate(-1)}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <h1 className="text-xl font-bold">Wallet</h1>
            </div>
            <Button variant="outline" size="sm" onClick={() => setShowSettingsDialog(true)}>
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>
      </motion.nav>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatedSection>
          {/* Balance Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="mb-6 bg-gradient-to-br from-blue-600 to-purple-600 text-white border-0 shadow-lg">
              <CardContent className="pt-8">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 mb-2 font-medium">Available Balance</p>
                    <p className="text-5xl font-bold mb-1 tracking-tight">${balance.toFixed(2)}</p>
                    {settings.autoReload && (
                      <div className="flex items-center gap-2 mt-4 bg-white/10 w-fit px-3 py-1 rounded-full backdrop-blur-md">
                        <RefreshCw className="w-3 h-3 text-blue-200" />
                        <p className="text-xs text-blue-100 font-medium">
                          Auto-reload active
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="bg-white/10 p-4 rounded-2xl backdrop-blur-sm">
                    <Wallet className="w-12 h-12 text-white" />
                  </div>
                </div>
                <Separator className="my-6 bg-white/20" />
                <div className="flex gap-4">
                  <Button
                    onClick={() => setShowAddFundsDialog(true)}
                    className="flex-1 bg-white text-blue-600 hover:bg-blue-50 font-bold h-12"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Add Funds
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 bg-transparent border-2 border-white/30 text-white hover:bg-white/10 font-medium h-12"
                    onClick={() => toast.success('Statement exported to PDF')}
                  >
                    <Download className="w-5 h-5 mr-2" />
                    Statement
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Stats Grid */}
          <div className="grid gap-4 md:grid-cols-3 mb-8">
            <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground font-medium mb-1">Total Added</p>
                      <p className="text-2xl font-bold text-green-600">
                        +${getTotalAdded().toFixed(2)}
                      </p>
                    </div>
                    <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-xl">
                       <TrendingUp className="w-6 h-6 text-green-600" />
                    </div>
                  </div>
                </CardContent>
            </Card>

            <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground font-medium mb-1">Total Spent</p>
                      <p className="text-2xl font-bold text-red-600">
                        -${getTotalSpent().toFixed(2)}
                      </p>
                    </div>
                    <div className="p-3 bg-red-100 dark:bg-red-900/20 rounded-xl">
                       <TrendingDown className="w-6 h-6 text-red-600" />
                    </div>
                  </div>
                </CardContent>
            </Card>

            <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground font-medium mb-1">Total Transactions</p>
                      <p className="text-2xl font-bold text-blue-600">{transactions.length}</p>
                    </div>
                    <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-xl">
                        <DollarSign className="w-6 h-6 text-blue-600" />
                    </div>
                  </div>
                </CardContent>
            </Card>
          </div>

          {/* Transaction History Table */}
          <Card className="border shadow-sm">
            <CardHeader className="border-b bg-muted/30">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                 <div>
                    <CardTitle>History</CardTitle>
                    <CardDescription>Recent activity on your account</CardDescription>
                 </div>
                 
                 {/* Filters */}
                 <div className="flex gap-3">
                    <Select
                      value={selectedFilter}
                      onValueChange={(value) => setSelectedFilter(value as TransactionType | 'all')}
                    >
                      <SelectTrigger className="w-[180px] bg-background">
                        <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
                        <SelectValue placeholder="Filter type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="add_funds">Deposits</SelectItem>
                        <SelectItem value="delivery_payment">Payments</SelectItem>
                        <SelectItem value="refund">Refunds</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                      <SelectTrigger className="w-[160px] bg-background">
                        <SelectValue placeholder="Sort by" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="date">Date (Newest)</SelectItem>
                        <SelectItem value="amount">Amount (High-Low)</SelectItem>
                      </SelectContent>
                    </Select>
                 </div>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              <div className="divide-y">
                <AnimatePresence mode="popLayout">
                  {filteredTransactions.length === 0 ? (
                    <div className="py-16 text-center">
                      <div className="bg-muted w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Wallet className="w-8 h-8 text-muted-foreground opacity-50" />
                      </div>
                      <h3 className="text-lg font-medium">No transactions found</h3>
                      <p className="text-muted-foreground">Try adjusting your filters</p>
                    </div>
                  ) : (
                    filteredTransactions.map((transaction) => (
                      <motion.div
                        key={transaction.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="p-4 hover:bg-muted/40 transition-colors flex items-center gap-4 group"
                      >
                        {/* Icon Box */}
                        <div className={`p-3 rounded-full shrink-0 ${
                            transaction.amount > 0 
                             ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                             : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                        }`}>
                           <div className={getTypeColor(transaction.type)}>
                             {getTransactionIcon(transaction.type)}
                           </div>
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                           <div className="flex items-center gap-2 mb-1">
                             <p className="font-medium truncate">{transaction.description}</p>
                             <Badge 
                                variant="outline" 
                                className={`text-[10px] uppercase h-5 ${
                                  transaction.status === 'completed' ? 'text-green-600 border-green-200' : 
                                  transaction.status === 'pending' ? 'text-yellow-600 border-yellow-200' : 'text-red-600'
                                }`}
                             >
                               {transaction.status}
                             </Badge>
                           </div>
                           <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {formatTimestamp(transaction.date)}
                              </span>
                              {transaction.orderId && (
                                <span className="flex items-center gap-1">
                                  <Package className="w-3 h-3" />
                                  Order {transaction.orderId}
                                </span>
                              )}
                           </div>
                        </div>

                        {/* Amount */}
                        <div className="text-right">
                           <p className={`font-bold text-lg ${
                              transaction.amount > 0 ? 'text-green-600' : 'text-slate-900 dark:text-slate-100'
                           }`}>
                             {transaction.amount > 0 ? '+' : ''}
                             ${Math.abs(transaction.amount).toFixed(2)}
                           </p>
                           <p className="text-xs text-muted-foreground">
                             Balance: ${transaction.balanceAfter?.toFixed(2) ?? '---'}
                           </p>
                        </div>
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </CardContent>
          </Card>
        </AnimatedSection>
      </div>

      {/* -------------------- DIALOGS -------------------- */}

      {/* Add Funds Dialog */}
      <Dialog open={showAddFundsDialog} onOpenChange={setShowAddFundsDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add Funds</DialogTitle>
            <DialogDescription>
              Select an amount to securely deposit into your wallet.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            
            {/* Amount Presets */}
            <div className="space-y-3">
              <Label>Select Amount</Label>
              <div className="grid grid-cols-4 gap-2">
                {presetAmounts.map((amount) => (
                  <Button
                    key={amount}
                    variant={addAmount === amount.toString() ? 'default' : 'outline'}
                    onClick={() => setAddAmount(amount.toString())}
                    className="h-10"
                    disabled={isProcessing}
                  >
                    ${amount}
                  </Button>
                ))}
              </div>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="number"
                  placeholder="Custom amount (Min $5)"
                  value={addAmount}
                  onChange={(e) => setAddAmount(e.target.value)}
                  className="pl-9"
                  min="5"
                  step="0.01"
                  disabled={isProcessing}
                />
              </div>
            </div>

            <Separator />

            {/* Payment Method Selector (Using Real Methods) */}
            <div className="space-y-3">
              <Label>Payment Method</Label>
              <Select 
                value={selectedPaymentMethodId} 
                onValueChange={setSelectedPaymentMethodId} 
                disabled={isProcessing}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a card" />
                </SelectTrigger>
                <SelectContent>
                    {paymentMethods.length > 0 ? (
                        paymentMethods.map(method => (
                           <SelectItem key={method.id} value={method.id}>
                               {method.type === 'card' 
                                 ? `${method.cardBrand.toUpperCase()} •••• ${method.last4}` 
                                 : method.walletType}
                           </SelectItem> 
                        ))
                    ) : (
                        <SelectItem value="new_card" disabled>
                           No cards saved. Please add one in settings.
                        </SelectItem>
                    )}
                    <SelectItem value="bank_account">Bank Account (ACH)</SelectItem>
                </SelectContent>
              </Select>
            </div>

          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddFundsDialog(false)} disabled={isProcessing}>
              Cancel
            </Button>
            <Button 
                onClick={handleAddFunds} 
                disabled={!addAmount || isProcessing}
                className="bg-green-600 hover:bg-green-700"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                `Pay $${addAmount ? parseFloat(addAmount).toFixed(2) : '0.00'}`
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Settings Dialog */}
      <Dialog open={showSettingsDialog} onOpenChange={setShowSettingsDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Wallet Settings</DialogTitle>
            <DialogDescription>
              Configure auto-reload preferences.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            <div className="flex items-center justify-between p-4 border rounded-xl bg-muted/20">
              <div className="space-y-1">
                <Label className="text-base">Auto-Reload</Label>
                <p className="text-xs text-muted-foreground">
                  Add funds automatically when balance gets low.
                </p>
              </div>
              <Switch checked={autoReload} onCheckedChange={setAutoReload} />
            </div>

            {autoReload && (
              <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label>If balance drops below</Label>
                        <div className="relative">
                            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
                            <Input
                                type="number"
                                value={autoReloadThreshold}
                                onChange={(e) => setAutoReloadThreshold(e.target.value)}
                                className="pl-8"
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label>Add this amount</Label>
                        <div className="relative">
                            <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
                            <Input
                                type="number"
                                value={autoReloadAmount}
                                onChange={(e) => setAutoReloadAmount(e.target.value)}
                                className="pl-8"
                            />
                        </div>
                    </div>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSettingsDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveSettings}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}