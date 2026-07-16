import { ArrowLeft, CheckCircle, Package, Shield } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';

type CoverageTier = 'basic' | 'silver' | 'gold' | 'platinum' | null;

type InsurancePageProps = {
  onBack: () => void;
  onNavigate?: (page: string) => void;
};


export function InsurancePage() {
const navigate = useNavigate();
const [selectedCoverage, setSelectedCoverage] = useState<CoverageTier>(null);
  const location = useLocation();
  const role = (location.state as any)?.role;
  const handleSmartBack = () => {
    // Explicit Redirect based on role
    if (role === 'driver') {
      navigate('/driver-home');
    } else {
      navigate('/');
    }
  };

const handleSelectCoverage = (tier: CoverageTier) => {
    setSelectedCoverage(tier);
    const tierNames = {
      basic: 'Basic Protection (Free)',
      silver: 'Silver Protection ($2.99)',
      gold: 'Gold Protection ($5.99)',
      platinum: 'Platinum Protection (Custom Quote)'
    };
    if (tier) {
      toast.success(`${tierNames[tier]} selected`);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2" onClick={handleSmartBack}>
              <Package className="w-8 h-8 text-blue-600" />
              <span className="text-xl">Portal</span>
            </div>
            <Button variant="ghost" onClick={handleSmartBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-4 mb-4">
          <Shield className="w-12 h-12 text-blue-600" />
          <h1 className="text-5xl">Insurance Coverage</h1>
        </div>
        <p className="text-xl text-gray-400 mb-12">
          Protect your deliveries with our comprehensive insurance options.
        </p>

        {/* Basic Coverage */}
        <section className="mb-12">
          <h2 className="text-3xl mb-6">Standard Coverage</h2>
          <Card
            className={`border-2 cursor-pointer transition-all duration-200 ${
              selectedCoverage === 'basic' 
                ? 'border-blue-500 shadow-lg' 
                : 'border-blue-200 hover:border-blue-400 hover:shadow-md'
            }`}
            onClick={() => handleSelectCoverage('basic')}
            style ={{ transition: 'none'}}
          >
            <CardContent className="p-8">
              <div className="flex items-start gap-4 mb-6">
                <CheckCircle className="w-8 h-8 text-blue-600 flex-shrink-0" />
                <div>
                  <h3 className="text-2xl mb-2">Basic Protection - FREE</h3>
                  <p className="text-xl text-blue-600 mb-4">Included with every delivery</p>
                </div>
                {selectedCoverage === 'basic' && (
                  <div className="ml-auto">
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                )}
              </div>
              
              <ul className="space-y-3 text-gray-700">
                <li className="flex gap-3">
                  <span className="text-blue-600">✓</span>
                  <span>Coverage up to $100 for lost or damaged items</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-blue-600">✓</span>
                  <span>No additional cost or paperwork required</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-blue-600">✓</span>
                  <span>Simple claims process through the app</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-blue-600">✓</span>
                  <span>24-hour claims turnaround</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </section>


          <section className="mb-12">
          <h2 className="text-3xl mb-6">Enhanced Coverage</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <Card
              className={`cursor-pointer transition-all duration-200 ${
                selectedCoverage === 'silver'
                  ? 'border-2 border-blue-500 shadow-lg'
                  : 'hover:border-blue-400 hover:shadow-md'
              }`}
              onClick={() => handleSelectCoverage('silver')}
              style ={{ transition: 'none'}}
            >
              <CardContent className="p-6">
                {/* ... Silver Protection content ... */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-2xl mb-2">Silver Protection</h3>
                    <p className="text-3xl text-blue-600 mb-4">$2.99</p>
                    <p className="text-gray-400 mb-4">Coverage up to $500</p>
                  </div>
                  {selectedCoverage === 'silver' && (
                    <CheckCircle className="w-8 h-8 text-green-600 flex-shrink-0" />
                  )}
                </div>
                <ul className="space-y-2 text-gray-700 text-sm">
                  <li className="flex gap-2">
                    <span className="text-blue-600">✓</span>
                    <span>All basic coverage benefits</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-blue-600">✓</span>
                    <span>Perfect for electronics and valuables</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-blue-600">✓</span>
                    <span>Priority claims processing</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card
              className={`cursor-pointer transition-all duration-200 ${
                selectedCoverage === 'gold'
                  ? 'border-2 border-blue-500 shadow-lg'
                  : 'hover:border-blue-400 hover:shadow-md'
              }`}
              onClick={() => handleSelectCoverage('gold')}
              style ={{ transition: 'none'}}
            >
              <CardContent className="p-6">
                {/* ... Gold Protection content ... */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-2xl mb-2">Gold Protection</h3>
                    <p className="text-3xl text-blue-600 mb-4">$5.99</p>
                    <p className="text-gray-400 mb-4">Coverage up to $1,000</p>
                  </div>
                  {selectedCoverage === 'gold' && (
                    <CheckCircle className="w-8 h-8 text-green-600 flex-shrink-0" />
                  )}
                </div>
                <ul className="space-y-2 text-gray-700 text-sm">
                  <li className="flex gap-2">
                    <span className="text-blue-600">✓</span>
                    <span>All silver coverage benefits</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-blue-600">✓</span>
                    <span>Ideal for high-value items</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-blue-600">✓</span>
                    <span>Dedicated claims specialist</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card 
              className={`border-2 cursor-pointer transition-all duration-200 ${
                selectedCoverage === 'platinum' 
                  ? 'border-2 border-purple-500 shadow-lg' 
                  : 'border-purple-500 hover:border-purple-500 hover:shadow-md'
              }`}
              onClick={() => handleSelectCoverage('platinum')}
              style={{ transition: 'none' }}
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-2xl mb-2">Platinum Protection</h3>
                    <p className="text-3xl text-purple-500 mb-4">Custom Quote</p>
                    <p className="text-gray-400 mb-4">Coverage for items valued over $1,000</p>
                    <ul className="space-y-2 text-gray-700 text-sm">
                      <li className="flex gap-2">
                        <span className="text-purple-500">✓</span>
                        <span>Customized coverage limits</span>
                      </li>
                      <li className="flex gap-2">
                        <span className="text-purple-500">✓</span>
                        <span>White-glove claims handling</span>
                      </li>
                      <li className="flex gap-2">
                        <span className="text-purple-600">✓</span>
                        <span>Dedicated account manager</span>
                      </li>
                      <li className="flex gap-2">
                        <span className="text-purple-600">✓</span>
                        <span>Same-day claims resolution</span>
                      </li>
                    </ul>
                  </div>
                  {selectedCoverage === 'platinum' && (
                    <div className="ml-auto">
                    <CheckCircle className="w-8 h-8 text-green-600 flex-shrink-0" />
                  </div>
                  )}
                </div>
                <Button 
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation();
                    window.location.href = 'mailto:insurance@Portal.com?subject=Platinum Coverage Quote Request&body=Please provide details about your package value and delivery needs.';
                  }}
                >
                  Contact for Quote
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>


        {/* How It Works */}
        <section className="mb-12">
          <h2 className="text-3xl mb-6">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mb-4">
                  1
                </div>
                <h3 className="text-xl mb-2">Select Coverage</h3>
                <p className="text-gray-400 text-sm">
                  Choose your insurance level when creating a delivery request based on item value
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mb-4">
                  2
                </div>
                <h3 className="text-xl mb-2">Declare Value</h3>
                <p className="text-gray-400 text-sm">
                  Enter the estimated value of your package for appropriate coverage
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center mb-4">
                  3
                </div>
                <h3 className="text-xl mb-2">File Claims Easily</h3>
                <p className="text-gray-400 text-sm">
                  If something goes wrong, file a claim through the app and get reimbursed quickly
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* What's Covered */}
        <section className="mb-12">
          <h2 className="text-3xl mb-6">What's Covered</h2>
          <Card>
            <CardContent className="p-6">
              <ul className="space-y-3 text-white-gray-700">
                <li className="flex gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span>Loss of package during transit</span>
                </li>
                <li className="flex gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span>Damage to items during delivery</span>
                </li>
                <li className="flex gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span>Theft by unauthorized parties</span>
                </li>
                <li className="flex gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <span>Accidents during transport</span>
                </li>
              </ul>

              <div className="mt-6 pt-6 border-t">
                <p className="text-sm text-gray-400">
                  <strong>Note:</strong> Items must be properly packaged. Insurance does not cover damage due to inadequate packaging, prohibited items, or items not declared at time of request.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Help CTA */}
        <section className='mb-6'>
          <Card className="bg-black-50 border-black-200">
            <CardContent className="p-8 text-center">
              <h2 className="text-2xl mb-4">Need Help Choosing?</h2>
              <p className="text-gray-400 mb-6">
                Our team can guide you in selecting the right coverage for your needs.
              </p>
              <Button 
                size="lg"
                onClick={() => window.location.href = 'mailto:insurance@Portal.com?subject=Insurance Coverage Inquiry'}
              >
                Contact Support
              </Button>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
