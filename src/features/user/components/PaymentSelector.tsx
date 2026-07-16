import { motion } from 'framer-motion';
import { Check, CreditCard, Loader2, Plus, Smartphone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../../../components/ui/dialog';
import { PaymentMethod, usePaymentMethods } from '../hooks/usePaymentMethods';

type PaymentSelectorProps = {
  onSelectPayment: (paymentMethod: PaymentMethod) => void;
  onAddNew?: () => void;
  selectedId?: string;
  label?: string;
  className?: string;
};

export function PaymentSelector({ 
  onSelectPayment, 
  onAddNew, 
  selectedId,
  label = 'Select Payment Method',
  className 
}: PaymentSelectorProps) {
  const { 
    paymentMethods, 
    loading,
    getCardBrandName,
    getWalletName
  } = usePaymentMethods();
  
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState<string | undefined>(selectedId);
  const selectedMethod = paymentMethods.find((m) => m.id === selectedId);
  
  const getIcon = (method: PaymentMethod) => {
    if (method.type === 'card') {
      return <CreditCard className="w-5 h-5" />;
    }
    return <Smartphone className="w-5 h-5" />;
  };

  const getDisplayText = (method: PaymentMethod) => {
    if (method.type === 'card') {
      return `${getCardBrandName(method.cardBrand)} •••• ${method.last4}`;
    }
    return getWalletName(method.walletType);
  };

  const handleSelect = (method: PaymentMethod) => {
    setSelected(method.id);
    onSelectPayment(method);
    setIsOpen(false);
  };

  // If payment methods have loaded and we haven't selected one yet
  // --- SAFE AUTO-SELECT LOGIC ---
useEffect(() => {
    if (!loading && paymentMethods.length > 0 && !selectedId) {
      const defaultMethod = paymentMethods.find(m => m.isDefault) || paymentMethods[0];
      if (defaultMethod) {
          onSelectPayment(defaultMethod);
      }
    }
  }, [loading, paymentMethods.length, selectedId]); // removed onSelectPayment from dependency to avoid loop

  // Loading State
  if (loading) return (
    <Button variant="outline" className="w-full justify-start gap-2 text-muted-foreground" disabled>
        <Loader2 className="w-4 h-4 animate-spin" /> Loading Wallet...
    </Button>
  );
  
  // Empty State
  if (paymentMethods.length === 0) {
    return (
      <div className={className}>
        <Button 
          type="button" 
          variant="outline"
          onClick={onAddNew}
          className="w-full gap-2 border-2 border-dashed h-12 rounded-lg hover:border-blue-500 hover:bg-blue-50"
        >
          <Plus className="w-4 h-4" />
          Add Payment Method
        </Button>
      </div>
    );
  }

  return (
    <div className={className}>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button 
            type="button" 
            variant="outline" 
            className="w-full justify-between gap-2"
          >
            <div className="flex items-center gap-2">
              {selectedMethod ? (
                <>
                  <div className="text-primary">{getIcon(selectedMethod)}</div>
                  <span className="font-bold uppercase italic text-xs tracking-tight">
                    {getDisplayText(selectedMethod)}
                  </span>
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4 opacity-50" />
                  <span className="font-bold uppercase italic text-xs tracking-tight">{label}</span>
                </>
              )}
            </div>
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Select Payment Method</DialogTitle>
            <DialogDescription>
              Choose how you'd like to pay for this delivery
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-3 py-4 max-h-[60vh] overflow-y-auto">
            {paymentMethods.map((method) => (
              <motion.button
                key={method.id}
                type="button"
                onClick={() => handleSelect(method)}
                className={`
                  w-full p-4 rounded-lg border-2 text-left transition-all
                  hover:border-blue-500 hover:bg-blue-50/50
                  ${selected === method.id ? 'border-blue-500 bg-blue-50/50' : 'border-border'}
                `}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 400 }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                      {getIcon(method)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm">
                          {getDisplayText(method)}
                        </span>
                        {method.isDefault && (
                          <Badge variant="secondary" className="text-xs">
                            Default
                          </Badge>
                        )}
                      </div>
                      {method.type === 'card' && (
                        <p className="text-xs text-muted-foreground">
                          Expires {method.expiryMonth}/{method.expiryYear}
                        </p>
                      )}
                      {method.type === 'wallet' && method.email && (
                        <p className="text-xs text-muted-foreground">
                          {method.email}
                        </p>
                      )}
                    </div>
                  </div>
                  {selected === method.id && (
                    <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  )}
                </div>
              </motion.button>
            ))}

            {onAddNew && (
              <motion.button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onAddNew();
                }}
                className="w-full p-4 rounded-lg border-2 border-dashed border-border text-left transition-all hover:border-blue-500 hover:bg-blue-50/50"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 400 }}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-muted">
                    <Plus className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-sm">Add New Payment Method</span>
                    <p className="text-xs text-muted-foreground">
                      Add a credit card or digital wallet
                    </p>
                  </div>
                </div>
              </motion.button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
