import { ArrowLeft, Package } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '../../components/ui/button';


type TermsPageProps = {
  onBack: () => void;
  onNavigate?: (page: string) => void;
};


export function TermsPage() {
  const navigate = useNavigate();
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
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div 
            className="flex items-center gap-2"
            onClick={handleSmartBack}>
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
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-5xl mb-4">Terms of Service</h1>
        <p className="text-gray-600 mb-8">Last updated: {new Date().toLocaleDateString()}</p>

        <div className="prose prose-lg max-w-none">
          <section className="mb-8">
            <h2 className="text-3xl mb-4">1. Acceptance of Terms</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              By accessing and using Portal's services, you accept and agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our platform.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl mb-4">2. Service Description</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Portal provides a platform connecting users who need items delivered with independent drivers who provide delivery services. Portal acts as an intermediary and is not responsible for the actual delivery of items.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl mb-4">3. User Responsibilities</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Users agree to:
            </p>
            <ul className="list-disc pl-6 text-gray-700 space-y-2">
              <li>Provide accurate information when creating delivery requests</li>
              <li>Only send legal items that comply with local, state, and federal laws</li>
              <li>Package items securely and appropriately for transport</li>
              <li>Be available at pickup and delivery locations at agreed times</li>
              <li>Treat drivers with respect and professionalism</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl mb-4">4. Prohibited Items</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              The following items are strictly prohibited from delivery through Portal:
            </p>
            <ul className="list-disc pl-6 text-gray-700 space-y-2">
              <li>Illegal drugs or substances</li>
              <li>Weapons, firearms, or explosives</li>
              <li>Hazardous or flammable materials</li>
              <li>Stolen goods</li>
              <li>Live animals</li>
              <li>Perishable items requiring refrigeration (unless specifically arranged)</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl mb-4">5. Pricing and Payment</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Delivery pricing is determined based on distance, package size, and vehicle type. All prices are shown before confirmation. Payment is processed securely through our platform. Refunds may be issued at Portal's discretion for failed or significantly delayed deliveries.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl mb-4">6. Liability and Insurance</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Basic insurance coverage up to $100 is included with all deliveries. Additional coverage is available for valuable items. Portal is not liable for damages exceeding insurance coverage or for items not properly declared.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl mb-4">7. Privacy</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Your use of Portal is also governed by our Privacy Policy. Please review our Privacy Policy to understand our data practices.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl mb-4">8. Termination</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Portal reserves the right to suspend or terminate accounts that violate these terms or engage in fraudulent or abusive behavior.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl mb-4">9. Changes to Terms</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Portal may update these Terms of Service from time to time. Continued use of the platform after changes constitutes acceptance of the new terms.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl mb-4">10. Contact</h2>
            <p className="text-gray-700 leading-relaxed">
              For questions about these Terms of Service, please contact us at{' '}
              <a href="mailto:legal@Portal.com" className="text-blue-600 hover:underline">
                legal@Portal.com
              </a>
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
