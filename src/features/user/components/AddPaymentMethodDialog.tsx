// AddPaymentMethodDialog.tsx
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../../components/ui/dialog';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { Label } from '../../../components/ui/label';
import { CreditCard, Lock } from 'lucide-react';
import { usePaymentMethods, type CreditCardMethod } from '../hooks/usePaymentMethods'; // Adjust path as needed
import { toast } from 'sonner';

type AddPaymentMethodDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId?: string;
  onSuccess?: () => void;
};

export function AddPaymentMethodDialog({ 
  open, 
  onOpenChange, 
  userId,
  onSuccess 
}: AddPaymentMethodDialogProps) {
  const { 
    addPaymentMethod, 
    detectCardBrand, 
    validateCardNumber, 
    validateExpiryDate, 
    validateCVV, 
    formatCardNumber 
  } = usePaymentMethods(userId);

  const [formData, setFormData] = useState({
    cardNumber: '',
    expiry: '',
    cvc: '',
    cardholderName: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (field: string, value: string) => {
    let formattedValue = value;
    
    if (field === 'cardNumber') {
      formattedValue = formatCardNumber(value);
    }
    if (field === 'expiry') {
      // Auto-add slash
      formattedValue = value.replace(/\D/g, '');
      if (formattedValue.length >= 2) {
        formattedValue = `${formattedValue.slice(0, 2)}/${formattedValue.slice(2, 4)}`;
      }
    }
    setFormData(prev => ({ ...prev, [field]: formattedValue }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const { cardNumber, expiry, cvc, cardholderName } = formData;
    const [expMonth, expYear] = expiry.split('/');
    const cleanCardNumber = cardNumber.replace(/\s/g, '');
    const cardBrand = detectCardBrand(cleanCardNumber);

    // 1. Validation
    if (!validateCardNumber(cleanCardNumber)) {
      toast.error('Invalid card number');
      setIsSubmitting(false);
      return;
    }
    if (!validateExpiryDate(expMonth, expYear)) {
      toast.error('Invalid or expired date');
      setIsSubmitting(false);
      return;
    }
    if (!validateCVV(cvc, cardBrand)) {
      toast.error('Invalid CVC');
      setIsSubmitting(false);
      return;
    }
    if (!cardholderName.trim()) {
      toast.error('Cardholder name is required');
      setIsSubmitting(false);
      return;
    }

    // 2. Submit to Firestore via hook
    try {
      // ✅ FIX: Create a typed object first to satisfy Union type requirements
      const newCard: Omit<CreditCardMethod, 'id'> = {
        type: 'card',
        cardBrand: cardBrand,
        last4: cleanCardNumber.slice(-4),
        expiryMonth: expMonth,
        expiryYear: expYear, 
        cardholderName: cardholderName,
        isDefault: true, 
      };

      await addPaymentMethod(newCard);

      toast.success('Payment method added successfully');
      setFormData({ cardNumber: '', expiry: '', cvc: '', cardholderName: '' });
      onOpenChange(false);
      if (onSuccess) onSuccess();
    } catch (error) {
      toast.error('Failed to add card');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Add New Card
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="cardNumber">Card Number</Label>
            <div className="relative">
              <Input
                id="cardNumber"
                placeholder="0000 0000 0000 0000"
                value={formData.cardNumber}
                onChange={(e) => handleChange('cardNumber', e.target.value)}
                maxLength={19}
              />
              <div className="absolute right-3 top-2.5 text-muted-foreground">
                <Lock className="w-4 h-4" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="expiry">Expiry (MM/YY)</Label>
              <Input
                id="expiry"
                placeholder="MM/YY"
                value={formData.expiry}
                onChange={(e) => handleChange('expiry', e.target.value)}
                maxLength={5}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cvc">CVC</Label>
              <Input
                id="cvc"
                placeholder="123"
                value={formData.cvc}
                onChange={(e) => handleChange('cvc', e.target.value)}
                maxLength={4}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Cardholder Name</Label>
            <Input
              id="name"
              placeholder="John Doe"
              value={formData.cardholderName}
              onChange={(e) => handleChange('cardholderName', e.target.value)}
            />
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Adding...' : 'Add Card'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}