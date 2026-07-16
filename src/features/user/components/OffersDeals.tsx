import { ArrowLeft, Check, Clock, Copy, Gift, Percent, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '../../../components/ui/badge';
import { Button } from '../../../components/ui/button';
import { Card, CardContent } from '../../../components/ui/card';
import { useOffers } from '../hooks/useOffers'; // ✅ Import logic hook

export function OffersDeals() {
  const navigate = useNavigate();
  
  // 1. Connect the Logic Hook
  const { copyCode, usage } = useOffers(); 
  
  // Local state just for the "Checkmark" animation effect
  const [justCopied, setJustCopied] = useState<string | null>(null);

  // 2. Wrapper to handle the Copy Logic + The UI Animation
  const handleCopyWrapper = (code: string) => {
    copyCode(code); // <--- This saves to localStorage & Clipboard
    setJustCopied(code);
    setTimeout(() => setJustCopied(null), 2000);
  };

  // 3. Define the UI Data (Colors, Icons) mapped to your Logic Codes
  // Note: Ensure the 'code' matches what is in your useOffers.ts AVAILABLE_OFFERS
  const offersUI = [
    {
      id: 1,
      title: 'First Delivery Free',
      description: 'Get your first delivery completely free! Perfect for new users.',
      code: 'FIRST', // Matches useOffers logic
      discount: '100% OFF',
      expiry: 'One time use',
      icon: Gift,
      color: 'bg-gradient-to-br from-purple-500 to-pink-500',
    },
    {
      id: 2,
      title: 'Weekend Special',
      description: 'Save 20% on all deliveries made on Saturdays and Sundays.',
      code: 'WEEKEND20',
      discount: '20% OFF',
      expiry: 'Expires Dec 31, 2025',
      icon: Percent,
      color: 'bg-gradient-to-br from-blue-500 to-cyan-500',
    },
    {
      id: 3,
      title: 'Express Delivery Deal',
      description: 'Upgrade to express delivery for just $5 extra instead of $10.',
      code: 'EXPRESS5',
      discount: '$5 OFF',
      expiry: 'Limited time offer',
      icon: TrendingUp,
      color: 'bg-gradient-to-br from-orange-500 to-red-500',
    },
    // Add more UI cards here if you add more codes to useOffers.ts
  ];

  // Specific check for the Featured "Welcome" offer
  const welcomeCode = 'WELCOME3';
  const welcomeUsed = usage[welcomeCode] || 0;
  const welcomeMax = 3; // Or fetch from offer object if dynamic
  const isWelcomeFullyUsed = welcomeUsed >= welcomeMax;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Button variant="ghost" onClick={() => navigate('/')} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
          <h1 className="text-4xl mb-2 font-bold">Special Offers & Deals</h1>
          <p className="text-xl text-muted-foreground">
            Save money on your deliveries with our exclusive offers
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* --- FEATURED OFFER --- */}
        <Card className={`mb-12 overflow-hidden border-2 border-blue-500 transition-opacity ${isWelcomeFullyUsed ? 'opacity-75 grayscale' : ''}`}>
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-8">
            <div className="flex justify-between items-start">
                <Badge className="bg-white/90 dark:bg-white text-blue-600 mb-4 font-bold">FEATURED OFFER</Badge>
                {/* Usage Counter for Featured */}
                <span className="text-xs font-mono bg-black/20 px-2 py-1 rounded text-white/80">
                    USED: {welcomeUsed}/{welcomeMax}
                </span>
            </div>
            
            <h2 className="text-3xl mb-3 font-bold">Welcome Bonus: First 3 Deliveries Free!</h2>
            <p className="text-blue-100 mb-6 max-w-2xl">
              New to Portal? Get your first three deliveries completely free. No credit card required for the first delivery!
            </p>
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="text-blue-600 px-6 py-3 rounded-lg shadow-lg">
                <p className="text-xs uppercase tracking-wider font-bold text-blue-400">Promo Code</p>
                <p className="text-2xl font-mono font-bold tracking-widest">{welcomeCode}</p>
              </div>
              
              <Button
                size="lg"
                className="bg-white/90 dark:bg-white text-white hover:bg-blue-50 font-bold h-16 px-6 text-lg"
                onClick={() => handleCopyWrapper(welcomeCode)}
                disabled={isWelcomeFullyUsed}
              >
                {isWelcomeFullyUsed ? (
                  <>Limit Reached</>
                ) : justCopied === welcomeCode ? (
                  <><Check className="w-5 h-5 mr-2" /> Copied!</>
                ) : (
                  'Claim Offer'
                )}
              </Button>
            </div>
          </div>
        </Card>

        {/* --- ACTIVE OFFERS GRID --- */}
        <div className="mb-12">
          <h2 className="text-2xl mb-6 font-semibold">Active Promotions</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {offersUI.map((offer) => {
              const Icon = offer.icon;
              
              // LOGIC INTEGRATION: Check usage limits
              const usedCount = usage[offer.code] || 0;
              // You can hardcode max here or look it up from AVAILABLE_OFFERS
              const maxUses = offer.code === 'WEEKEND20' ? 10 : offer.code === 'EXPRESS5' ? 5 : 1; 
              const isFullyUsed = usedCount >= maxUses;

              return (
                <Card key={offer.id} className={`overflow-hidden hover:shadow-xl transition-all duration-300 ${isFullyUsed ? 'opacity-60' : 'hover:-translate-y-1'}`}>
                  {/* Colored Header */}
                  <div className={`${offer.color} text-white p-6 pb-4 relative`}>
                    <div className="flex items-start justify-between mb-3">
                      <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                        <Icon className="w-6 h-6" />
                      </div>
                      <Badge variant="secondary" className="bg-white/20 text-white border-0 backdrop-blur-md">
                        {offer.discount}
                      </Badge>
                    </div>
                    <h3 className="text-xl font-bold">{offer.title}</h3>
                    
                    {isFullyUsed && (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                            <span className="bg-black text-white px-3 py-1 rounded text-xs font-bold uppercase">Limit Reached</span>
                        </div>
                    )}
                  </div>

                  {/* Body */}
                  <CardContent className="p-6">
                    <p className="text-muted-foreground mb-4 text-sm h-10">{offer.description}</p>
                    
                    {/* Usage Progress Bar (Subtle integration) */}
                    <div className="mb-3">
                        <div className="flex justify-between text-[10px] text-muted-foreground uppercase font-bold mb-1">
                            <span>Redemptions</span>
                            <span>{usedCount} / {maxUses}</span>
                        </div>
                        <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden">
                            <div 
                                className={`h-full ${isFullyUsed ? 'bg-gray-400' : 'bg-blue-500'}`} 
                                style={{ width: `${(usedCount / maxUses) * 100}%` }}
                            />
                        </div>
                    </div>

                    <div className="bg-muted/30 border rounded-lg p-3 mb-4">
                      <p className="text-[10px] uppercase text-muted-foreground mb-1 font-bold">Promo Code</p>
                      <div className="flex items-center justify-between">
                        <p className="text-lg font-mono font-medium">{offer.code}</p>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleCopyWrapper(offer.code)}
                          disabled={isFullyUsed}
                          className={justCopied === offer.code ? "bg-green-50 text-green-600 border-green-200" : ""}
                        >
                          {justCopied === offer.code ? (
                            <>
                              <Check className="w-3 h-3 mr-1" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3 mr-1" />
                              Copy
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                      <Clock className="w-3 h-3" />
                      <span>{offer.expiry}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* How to Use Section (Preserved from your UI) */}
        <Card className="border-blue-200">
          <CardContent className="p-8">
            <h2 className="text-2xl mb-6 font-bold text-blue-900">How to Use Promo Codes</h2>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { step: 1, title: 'Copy the Code', desc: 'Click the "Copy" button on any offer above. It will be saved for checkout.' },
                { step: 2, title: 'Proceed to Checkout', desc: 'Complete your delivery request details and proceed to payment.' },
                { step: 3, title: 'Apply & Save', desc: 'Tap the "Paste Copied Code" suggestion button in the promo field!' },
              ].map((item) => (
                <div key={item.step} className="relative">
                  <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center mb-3 font-bold shadow-md">
                    {item.step}
                  </div>
                  <h3 className="mb-2 font-bold text-blue-900">{item.title}</h3>
                  <p className="text-sm text-blue-700/80 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Terms */}
        <div className="mt-12 text-center border-t pt-8">
          <p className="text-xs text-muted-foreground">
            *Terms and conditions apply. Offers cannot be combined unless specified. Offers valid only while supplies last.
          </p>
        </div>
      </div>
    </div>
  );
}