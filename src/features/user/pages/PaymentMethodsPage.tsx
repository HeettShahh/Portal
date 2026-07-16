import { motion } from 'framer-motion';
import { AlertCircle, ArrowLeft, Check, CreditCard, Plus, Smartphone, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { AnimatedSection } from '../../../components/common/AnimatedSection';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../../../components/ui/alert-dialog';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent } from '../../../components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../../../components/ui/dialog';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select';
import { AddPaymentMethodDialog } from '../components/AddPaymentMethodDialog';
import { usePaymentMethods, type CardBrand, type DigitalWalletMethod, type PaymentMethod, type WalletType } from '../hooks/usePaymentMethods';
export type { CardBrand, PaymentMethod, WalletType };

type PaymentMethodsPageProps = {
  userId: string;
  onBack: () => void;
};

export function PaymentMethodsPage({ userId, onBack }: PaymentMethodsPageProps) {
  const {
    paymentMethods,
    addPaymentMethod,
    updatePaymentMethod,
    deletePaymentMethod,
    setDefaultPaymentMethod,
    getCardBrandName,
    getWalletName,
    formatCardNumber,
    detectCardBrand,
    validateCardNumber,
    validateExpiryDate,
    validateCVV,
  } = usePaymentMethods(userId);

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'card' | 'wallet'>('card');
  const [isAddCardOpen, setIsAddCardOpen] = useState(false);
  const [isAddWalletOpen, setIsAddWalletOpen] = useState(false);
  const [deleteConfirmMethod, setDeleteConfirmMethod] = useState<PaymentMethod | null>(null);
  // Card form state
  const [cardForm, setCardForm] = useState({
    cardNumber: '',
    cardholderName: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: '',
    billingZip: '',
    isDefault: false,
  });

  // Wallet form state
  const [walletForm, setWalletForm] = useState({
    walletType: 'apple-pay' as WalletType,
    email: '',
    isDefault: false,
  });

  const resetForms = () => {
    setCardForm({
      cardNumber: '',
      cardholderName: '',
      expiryMonth: '',
      expiryYear: '',
      cvv: '',
      billingZip: '',
      isDefault: false,
    });
    setWalletForm({
      walletType: 'apple-pay',
      email: '',
      isDefault: false,
    });
  };

  const handleCardInputChange = (field: string, value: string) => {
    if (field === 'cardNumber') {
      // Format card number with spaces
      const formatted = formatCardNumber(value);
      setCardForm((prev) => ({ ...prev, [field]: formatted }));
    } else if (field === 'expiryMonth' || field === 'expiryYear') {
      // Only allow numbers
      const cleaned = value.replace(/\D/g, '');
      setCardForm((prev) => ({ ...prev, [field]: cleaned }));
    } else if (field === 'cvv') {
      // Only allow numbers, max 4 digits
      const cleaned = value.replace(/\D/g, '').slice(0, 4);
      setCardForm((prev) => ({ ...prev, [field]: cleaned }));
    } else {
      setCardForm((prev) => ({ ...prev, [field]: value }));
    }
  };

  const handleAddCard = () => {
    // Validation
    if (!cardForm.cardNumber || !cardForm.cardholderName || !cardForm.expiryMonth || !cardForm.expiryYear || !cardForm.cvv) {
      toast.error('Please fill in all required fields');
      return;
    }

    const cleanedCardNumber = cardForm.cardNumber.replace(/\D/g, '');
    
    if (!validateCardNumber(cleanedCardNumber)) {
      toast.error('Invalid card number');
      return;
    }

    if (!validateExpiryDate(cardForm.expiryMonth, cardForm.expiryYear)) {
      toast.error('Invalid or expired date');
      return;
    }

    const detectedBrand = detectCardBrand(cleanedCardNumber);
    if (!validateCVV(cardForm.cvv, detectedBrand)) {
      toast.error(`Invalid CVV (${detectedBrand === 'amex' ? '4' : '3'} digits required)`);
      return;
    }

    // Add the card
    addPaymentMethod({
      type: 'card',
      cardBrand: detectedBrand,
      last4: cleanedCardNumber.slice(-4),
      expiryMonth: cardForm.expiryMonth.padStart(2, '0'),
      expiryYear: cardForm.expiryYear,
      cardholderName: cardForm.cardholderName,
      billingZip: cardForm.billingZip,
      isDefault: cardForm.isDefault,
    } as Omit<PaymentMethod, 'id'>);

    toast.success('Card added successfully');
    setIsAddDialogOpen(false);
    resetForms();
  };

  const handleDelete = (method: PaymentMethod) => {
    setDeleteConfirmMethod(method);
  };

  const confirmDelete = () => {
    if (deleteConfirmMethod) {
      deletePaymentMethod(deleteConfirmMethod.id);
      toast.success('Payment method removed');
      setDeleteConfirmMethod(null);
    }
  };

  const handleSetDefault = (id: string) => {
    setDefaultPaymentMethod(id);
    toast.success('Default payment method updated');
  };

  const getCardIcon = (brand: CardBrand) => {
    // You could use actual card brand logos here
    return <CreditCard className="w-6 h-6" />;
  };

  const getWalletIcon = (walletType: WalletType) => {
    return <Smartphone className="w-6 h-6" />;
  };

  const getPaymentMethodDisplay = (method: PaymentMethod) => {
    if (method.type === 'card') {
      return {
        icon: getCardIcon(method.cardBrand),
        title: `${getCardBrandName(method.cardBrand)} •••• ${method.last4}`,
        subtitle: `Expires ${method.expiryMonth}/${method.expiryYear}`,
        detail: method.cardholderName,
      };
    } else {
      return {
        icon: getWalletIcon(method.walletType),
        title: getWalletName(method.walletType),
        subtitle: method.email || 'Digital Wallet',
        detail: null,
      };
    }
  };

  const handleWalletInputChange = (field: string, value: string | WalletType | boolean) => {
    setWalletForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddWallet = async () => {
    if (walletForm.walletType === 'paypal' && !walletForm.email) {
      toast.error('Please enter your PayPal email');
      return;
    }

    // ✅ FIX 1: Explicitly cast as DigitalWalletMethod to fix TS error
    const newWallet: Omit<DigitalWalletMethod, 'id'> = {
      type: 'wallet',
      walletType: walletForm.walletType,
      email: walletForm.email || undefined,
      isDefault: walletForm.isDefault,
    };

    await addPaymentMethod(newWallet);

    toast.success(`${getWalletName(walletForm.walletType)} added successfully`);
    setIsAddWalletOpen(false);
    setWalletForm({ walletType: 'apple-pay', email: '', isDefault: false });
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 15 }, (_, i) => currentYear + i);

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-5xl mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Button variant="ghost" onClick={onBack} className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </motion.div>

        <AnimatedSection>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl mb-2">Payment Methods</h1>
              <p className="text-muted-foreground">
                Manage your payment options for quick and secure checkout
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setIsAddWalletOpen(true)}>
                <Smartphone className="w-4 h-4 mr-2" />
                Add Wallet
              </Button>
              {/* This opens the NEW Dialog */}
              <Button onClick={() => setIsAddCardOpen(true)} className="gap-2">
                <Plus className="w-4 h-4" />
                Add Card
              </Button>
            </div>
          </div>
        </AnimatedSection>

        {/* Payment Methods List */}
        <div className="space-y-4">
          {paymentMethods.length === 0 ? (
            <AnimatedSection>
              <Card className="text-center py-12">
                <CardContent>
                  <CreditCard className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-xl mb-2">No payment methods yet</h3>
                  <p className="text-muted-foreground mb-6">
                    Add a payment method to enable quick and secure checkout
                  </p>
                  <Button onClick={() => setIsAddDialogOpen(true)} className="gap-2">
                    <Plus className="w-4 h-4" />
                    Add Your First Payment Method
                  </Button>
                </CardContent>
              </Card>
            </AnimatedSection>
          ) : (
            paymentMethods.map((method, index) => {
              const display = getPaymentMethodDisplay(method);
              return (
                <AnimatedSection key={method.id} delay={index * 0.1}>
                  <motion.div
                    whileHover={{ x: 5 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 flex-1">
                            <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                              {display.icon}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="text-lg">{display.title}</h3>
                                {method.isDefault && (
                                  <Badge variant="default" className="gap-1">
                                    <Check className="w-3 h-3" />
                                    Default
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {display.subtitle}
                              </p>
                              {display.detail && (
                                <p className="text-sm text-muted-foreground">
                                  {display.detail}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {!method.isDefault && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleSetDefault(method.id)}
                              >
                                Set as Default
                              </Button>
                            )}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDelete(method)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </AnimatedSection>
              );
            })
          )}
        </div>

        {/* Security Notice */}
        <AnimatedSection delay={0.3} className="mt-8">
          <Card className="bg-blue-50/50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-800">
            <CardContent className="p-6">
              <div className="flex gap-4">
                <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="mb-2">Secure Payment Processing</h4>
                  <p className="text-sm text-muted-foreground">
                    Your payment information is encrypted and securely stored. We never store your full card number or CVV.
                    All transactions are processed through industry-standard payment gateways with PCI DSS compliance.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </AnimatedSection>

        <AddPaymentMethodDialog 
          open={isAddCardOpen} 
          onOpenChange={setIsAddCardOpen}
          userId={userId}
          onSuccess={() => {
             // Optional: Force refresh or analytics
          }}
        />

        {/* Wallet Dialog (Simple Manual One) */}
        <Dialog open={isAddWalletOpen} onOpenChange={setIsAddWalletOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Digital Wallet</DialogTitle>
              <DialogDescription>Connect your preferred digital wallet</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label>Wallet Type</Label>
                <Select
                  value={walletForm.walletType}
                  onValueChange={(value) => handleWalletInputChange('walletType', value as WalletType)}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="apple-pay">Apple Pay</SelectItem>
                    <SelectItem value="google-pay">Google Pay</SelectItem>
                    <SelectItem value="paypal">PayPal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {walletForm.walletType === 'paypal' && (
                <div>
                  <Label>PayPal Email</Label>
                  <Input 
                    placeholder="email@example.com" 
                    value={walletForm.email}
                    onChange={(e) => handleWalletInputChange('email', e.target.value)}
                  />
                </div>
              )}
              <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="walletDefault"
                    checked={walletForm.isDefault}
                    onChange={(e) => handleWalletInputChange('isDefault', e.target.checked)}
                    className="w-4 h-4"
                  />
                  <Label htmlFor="walletDefault">Set as default</Label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddWalletOpen(false)}>Cancel</Button>
              <Button onClick={handleAddWallet}>Add Wallet</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog
          open={!!deleteConfirmMethod}
          onOpenChange={(open) => !open && setDeleteConfirmMethod(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Remove Payment Method</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to remove this payment method? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
                Remove
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
