import { useState, useEffect } from 'react';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { 
  ArrowLeft, Package, Shield, CheckCircle, Calculator, 
  FileText, ClipboardCheck, AlertCircle, Info,
  DollarSign, Clock, Award
} from 'lucide-react';
import { toast } from 'sonner';

// Corrected import path for your Footer
import { Footer } from '../../components/layout/Footer'; 
import { 
  INSURANCE_TIERS, 
  InsuranceQuoteEngine, 
  InsuranceUtils, 
  useInsuranceStore,
  type InsuranceTier,
  type ServiceType,
  type InsuranceQuote
} from '../../features/shared/hooks/useInsurance';
import { useSubscription } from '../../features/shared/context/SubscriptionContext';
import { User } from '../../types';

type InsurancePageProps = {
  onBack: () => void;
  onNavigate?: (page: string) => void;
  user?: User;
};

export function InsurancePage({ onBack, onNavigate, user }: InsurancePageProps) {
  const [selectedTier, setSelectedTier] = useState<InsuranceTier | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  
  // Quote calculator state
  const [itemValue, setItemValue] = useState<number>(250);
  const [serviceType, setServiceType] = useState<ServiceType>('package');
  const [calculatedQuotes, setCalculatedQuotes] = useState<InsuranceQuote[]>([]);
  const [recommendedTier, setRecommendedTier] = useState<InsuranceTier>('basic');

  // Hooks and Context
  const { getCurrentTier } = useSubscription();
  const { activeQuote, setActiveQuote, applications, claims } = useInsuranceStore();

  // Get current user's subscription tier to apply discounts
  const userTier = getCurrentTier(user?.accountType || 'user');
  const isSubscribed = userTier !== 'free' && userTier !== 'standard';

  // Dynamic Quote Calculation
  useEffect(() => {
    if (itemValue > 0) {
      const quotes = InsuranceQuoteEngine.compareAllTiers({
        serviceType,
        itemValue,
        hasSubscription: isSubscribed,
        subscriptionTier: isSubscribed ? (
          userTier === 'elite' ? 'plus' :
          userTier === 'pro' ? 'plus' :
          'basic'
        ) : undefined,
      });
      setCalculatedQuotes(quotes);
      setRecommendedTier(InsuranceQuoteEngine.recommendTier(itemValue));
    }
  }, [itemValue, serviceType, isSubscribed, userTier]);

  const handleSelectTier = (tier: InsuranceTier) => {
    setSelectedTier(tier);
    const quote = calculatedQuotes.find(q => q.tier === tier);
    if (quote) {
      setActiveQuote(quote);
      toast.success(`${tier.charAt(0).toUpperCase() + tier.slice(1)} Protection selected`);
    }
  };

  const handleApplyForInsurance = () => {
    if (!activeQuote) {
      toast.error('Please select a coverage tier first');
      return;
    }
    toast.success('Insurance application submitted! Policy will activate once approved.');
    setActiveTab('applications');
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2 cursor-pointer" onClick={onBack}>
              <Package className="w-8 h-8 text-blue-600" />
              <span className="text-xl font-bold">Portal</span>
            </div>
            <Button variant="ghost" onClick={onBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="mb-12">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
              <Shield className="w-12 h-12 text-blue-600" />
            </div>
            <div>
              <h1 className="text-5xl font-bold">Insurance Coverage</h1>
              <p className="text-xl text-muted-foreground mt-2">
                Protect every delivery with comprehensive insurance options.
              </p>
            </div>
          </div>

          {/* Quick Stats Banner */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            <Card className="bg-blue-50/50 dark:bg-blue-900/10">
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-blue-600">$100</div>
                <div className="text-sm text-muted-foreground">Standard Free Coverage</div>
              </CardContent>
            </Card>
            <Card className="bg-green-50/50 dark:bg-green-900/10">
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-green-600">{claims.length}</div>
                <div className="text-sm text-muted-foreground">Active Claims</div>
              </CardContent>
            </Card>
            <Card className="bg-purple-50/50 dark:bg-purple-900/10">
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-purple-600">{applications.length}</div>
                <div className="text-sm text-muted-foreground">Active Policies</div>
              </CardContent>
            </Card>
            <Card className="bg-orange-50/50 dark:bg-orange-900/10">
              <CardContent className="p-4">
                <div className="text-2xl font-bold text-orange-600">98%</div>
                <div className="text-sm text-muted-foreground">Claim Approval Rate</div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 h-auto p-1">
            <TabsTrigger value="overview" className="py-2">Overview</TabsTrigger>
            <TabsTrigger value="calculator" className="py-2">Calculator</TabsTrigger>
            <TabsTrigger value="compare" className="py-2">Compare</TabsTrigger>
            <TabsTrigger value="applications" className="py-2">Policies</TabsTrigger>
            <TabsTrigger value="claims" className="py-2">Claims</TabsTrigger>
          </TabsList>

          {/* OVERVIEW TAB */}
          <TabsContent value="overview" className="space-y-12">
            <section>
              <h2 className="text-3xl font-bold mb-6">Coverage Tiers</h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {(['basic', 'silver', 'gold', 'platinum'] as InsuranceTier[]).map((tier) => {
                  const info = INSURANCE_TIERS[tier];
                  const isSelected = selectedTier === tier;
                  const isRecommended = recommendedTier === tier;

                  return (
                    <Card
                      key={tier}
                      className={`cursor-pointer transition-all duration-200 relative border-2 ${
                        isSelected ? 'border-blue-500 shadow-xl scale-105' : 'hover:border-blue-400 hover:shadow-md'
                      }`}
                      onClick={() => handleSelectTier(tier)}
                    >
                      {isRecommended && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold rounded-full z-10">
                          RECOMMENDED
                        </div>
                      )}
                      <CardHeader>
                        <CardTitle className="text-xl capitalize flex justify-between items-center">
                          {tier}
                          {isSelected && <CheckCircle className="w-5 h-5 text-green-600" />}
                        </CardTitle>
                        <div className="text-3xl font-bold text-blue-600">
                          {info.premium === 0 ? 'FREE' : InsuranceUtils.formatCurrency(info.premium as number)}
                        </div>
                        <p className="text-sm text-muted-foreground">Up to {InsuranceUtils.formatCurrency(info.maxCoverage)} coverage</p>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2 text-sm">
                          {info.features.slice(0, 3).map((feature: string, idx: number) => (
                            <li key={idx} className="flex gap-2">
                              <CheckCircle className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                              <span>{feature}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </section>

            {/* How It Works Section */}
            <section>
              <h2 className="text-3xl font-bold mb-6">How It Works</h2>
              <div className="grid md:grid-cols-3 gap-8">
                <div className="text-center p-6 bg-card rounded-xl border">
                  <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Calculator className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">1. Get a Quote</h3>
                  <p className="text-muted-foreground">Use our calculator to get instant quotes based on your package value.</p>
                </div>
                <div className="text-center p-6 bg-card rounded-xl border">
                  <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">2. Apply</h3>
                  <p className="text-muted-foreground">Confirm your selection during the request process or right here in the dashboard.</p>
                </div>
                <div className="text-center p-6 bg-card rounded-xl border">
                  <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ClipboardCheck className="w-8 h-8" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">3. Relax</h3>
                  <p className="text-muted-foreground">Your items are protected. File claims easily through the app if needed.</p>
                </div>
              </div>
            </section>

            {/* Coverage Details */}
            <section>
              <h2 className="text-3xl font-bold mb-6">What's Covered</h2>
              <Card>
                <CardContent className="p-8">
                  <div className="grid md:grid-cols-2 gap-12">
                    <div>
                      <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-green-600">
                        <CheckCircle className="w-6 h-6" /> Covered Events
                      </h3>
                      <ul className="space-y-4 text-muted-foreground">
                        <li className="flex gap-3"><span>•</span> Loss of package during transit</li>
                        <li className="flex gap-3"><span>•</span> Accidental physical damage</li>
                        <li className="flex gap-3"><span>•</span> Theft by unauthorized parties</li>
                        <li className="flex gap-3"><span>•</span> Weather-related incidents</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-red-600">
                        <AlertCircle className="w-6 h-6" /> Not Covered
                      </h3>
                      <ul className="space-y-4 text-muted-foreground">
                        <li className="flex gap-3"><span>•</span> Inadequate original packaging</li>
                        <li className="flex gap-3"><span>•</span> Prohibited or illegal items</li>
                        <li className="flex gap-3"><span>•</span> Pre-existing damage to goods</li>
                        <li className="flex gap-3"><span>•</span> Intentional package damage</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>
          </TabsContent>

          {/* CALCULATOR TAB */}
          <TabsContent value="calculator" className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="w-6 h-6 text-blue-600" />
                  Insurance Quote Calculator
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-8">
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <Label htmlFor="itemValue" className="text-lg">Item Value ($)</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                      <Input
                        id="itemValue"
                        type="number"
                        className="pl-10 h-12 text-lg"
                        value={itemValue}
                        onChange={(e) => setItemValue(Number(e.target.value))}
                      />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <Label htmlFor="serviceType" className="text-lg">Service Category</Label>
                    <Select value={serviceType} onValueChange={(v) => setServiceType(v as ServiceType)}>
                      <SelectTrigger className="h-12 text-lg">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="package">Package Delivery</SelectItem>
                        <SelectItem value="ride">Ride Sharing</SelectItem>
                        <SelectItem value="food">Food Delivery</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {isSubscribed && (
                  <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 rounded-lg flex items-center gap-3">
                    <Award className="w-6 h-6 text-green-600" />
                    <span className="font-bold text-green-700">
                      {userTier.toUpperCase()} Member Discount Applied!
                    </span>
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-6">
                  {calculatedQuotes.map((quote) => (
                    <Card
                      key={quote.id}
                      className={`cursor-pointer transition-all border-2 ${
                        quote.tier === recommendedTier ? 'border-blue-500 bg-blue-50/10' : ''
                      }`}
                      onClick={() => handleSelectTier(quote.tier)}
                    >
                      <CardContent className="p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h4 className="text-xl font-bold capitalize">{quote.tier} Plan</h4>
                            <p className="text-3xl font-bold text-blue-600">
                              {InsuranceUtils.formatCurrency(quote.premium)}
                            </p>
                          </div>
                          {quote.tier === recommendedTier && (
                            <span className="px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded">RECOMMENDED</span>
                          )}
                        </div>
                        <div className="space-y-2 text-sm border-t pt-4">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Max Coverage:</span>
                            <span className="font-bold">{InsuranceUtils.formatCurrency(quote.coverageAmount)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Deductible:</span>
                            <span className="font-bold">{InsuranceUtils.formatCurrency(quote.deductible)}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {activeQuote && (
                  <Button size="lg" className="w-full h-14 text-xl" onClick={handleApplyForInsurance}>
                    Apply for {activeQuote.tier.toUpperCase()} Coverage
                  </Button>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* COMPARE TAB */}
          <TabsContent value="compare">
            <Card>
              <CardHeader><CardTitle>Full Comparison Table</CardTitle></CardHeader>
              <CardContent className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b">
                      <th className="p-4">Feature</th>
                      <th className="p-4">Basic</th>
                      <th className="p-4">Silver</th>
                      <th className="p-4">Gold</th>
                      <th className="p-4">Platinum</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b">
                      <td className="p-4 font-bold">Processing Time</td>
                      <td className="p-4">24h</td>
                      <td className="p-4">12h</td>
                      <td className="p-4">6h</td>
                      <td className="p-4">Instant</td>
                    </tr>
                    <tr className="border-b">
                      <td className="p-4 font-bold">Priority Support</td>
                      <td className="p-4 text-red-500">No</td>
                      <td className="p-4 text-green-500">Yes</td>
                      <td className="p-4 text-green-500">Yes</td>
                      <td className="p-4 text-green-500">Yes</td>
                    </tr>
                    <tr>
                      <td className="p-4 font-bold">Custom Quote</td>
                      <td className="p-4 text-red-500">No</td>
                      <td className="p-4 text-red-500">No</td>
                      <td className="p-4 text-red-500">No</td>
                      <td className="p-4 text-green-500">Yes</td>
                    </tr>
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* POLICIES TAB */}
          <TabsContent value="applications">
            <Card>
              <CardContent className="p-12 text-center">
                {applications.length === 0 ? (
                  <>
                    <FileText className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-2xl font-bold mb-2">No Active Policies</h3>
                    <p className="text-muted-foreground mb-6">You haven't applied for enhanced insurance yet.</p>
                    <Button onClick={() => setActiveTab('calculator')}>Explore Options</Button>
                  </>
                ) : (
                  <div className="grid gap-4">
                    {applications.map(app => (
                      <div key={app.id} className="border p-4 rounded-lg flex justify-between items-center text-left">
                        <div>
                          <p className="font-bold capitalize">{app.tier} Protection</p>
                          <p className="text-sm text-muted-foreground">ID: {app.id}</p>
                        </div>
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">{app.status.toUpperCase()}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* CLAIMS TAB */}
          <TabsContent value="claims">
            <Card>
              <CardContent className="p-12 text-center">
                {claims.length === 0 ? (
                  <>
                    <ClipboardCheck className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-2xl font-bold mb-2">No Claims Filed</h3>
                    <p className="text-muted-foreground mb-6">Everything looks good! No incidents reported.</p>
                  </>
                ) : (
                  <div className="grid gap-4">
                    {claims.map(claim => (
                      <div key={claim.id} className="border p-4 rounded-lg flex justify-between items-center text-left">
                        <div>
                          <p className="font-bold">Claim #{claim.id}</p>
                          <p className="text-sm text-muted-foreground">Amount: {InsuranceUtils.formatCurrency(claim.claimAmount)}</p>
                        </div>
                        <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold">{claim.status.toUpperCase()}</span>
                      </div>
                    ))}
                  </div>
                )}
                <Button variant="outline" className="mt-6">File a New Claim</Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Support CTA */}
        <Card className="bg-gradient-to-r from-blue-600 to-purple-600 text-white mt-16">
          <CardContent className="p-10 text-center">
            <h2 className="text-3xl font-bold mb-4">Need Dedicated Assistance?</h2>
            <p className="text-lg mb-8 opacity-90">Our insurance team is available 24/7 to answer coverage questions.</p>
            <Button 
              size="lg" 
              variant="secondary" 
              className="px-8 py-6 text-lg"
              onClick={() => window.location.href = 'mailto:insurance@useportal.com'}
            >
              Contact Support
            </Button>
          </CardContent>
        </Card>
      </main>

      {/* Shared Footer Navigation */}
      <Footer />
    </div>
  );
}