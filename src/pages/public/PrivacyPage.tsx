import { ArrowLeft, Package } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '../../components/ui/button';

type PrivacyPageProps = {
  onBack: () => void;
};


export function PrivacyPage() {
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

      {/* MAIN */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-5xl font-bold text-blue-900 mb-4">
          Privacy Policy
        </h1>
        <p className="text-gray-600 mb-8">
          Last updated: {new Date().toLocaleDateString()}
        </p>

        <div className="prose prose-lg max-w-none">
          <section className="mb-8">
            <h2 className="text-3xl mb-4">1. Information We Collect</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              We collect information you provide directly to us, including:
            </p>
            <ul className="list-disc pl-6 text-gray-700 space-y-2">
              <li>Account information (name, email, phone number)</li>
              <li>Delivery addresses (pickup and dropoff locations)</li>
              <li>Payment information (processed securely through third-party providers)</li>
              <li>Package descriptions and details</li>
              <li>Communication with drivers and support</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl mb-4">2. How We Use Your Information</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              We use the information we collect to:
            </p>
            <ul className="list-disc pl-6 text-gray-700 space-y-2">
              <li>Facilitate deliveries between senders and drivers</li>
              <li>Process payments and send receipts</li>
              <li>Provide customer support</li>
              <li>Send service updates and promotional communications</li>
              <li>Improve our platform and services</li>
              <li>Prevent fraud and ensure platform security</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl mb-4">3. Information Sharing</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              We share your information only in the following circumstances:
            </p>
            <ul className="list-disc pl-6 text-gray-700 space-y-2">
              <li>With drivers to facilitate your delivery</li>
              <li>With payment processors to complete transactions</li>
              <li>With service providers who assist in operating our platform</li>
              <li>When required by law or to protect our rights</li>
              <li>With your consent</li>
            </ul>
            <p className="text-gray-700 leading-relaxed mt-4">
              We never sell your personal information to third parties.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl mb-4">4. Location Data</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              We collect location data to:
            </p>
            <ul className="list-disc pl-6 text-gray-700 space-y-2">
              <li>Match you with nearby drivers</li>
              <li>Provide real-time tracking</li>
              <li>Calculate accurate delivery times and pricing</li>
              <li>Improve route optimization</li>
            </ul>
            <p className="text-gray-700 leading-relaxed mt-4">
              You can disable location services, but this may limit functionality.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl mb-4">5. Data Security</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              We implement industry-standard security measures to protect your information, including encryption, secure servers, and regular security audits. However, no method of transmission over the internet is 100% secure.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl mb-4">6. Your Rights</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              You have the right to:
            </p>
            <ul className="list-disc pl-6 text-gray-700 space-y-2">
              <li>Access your personal information</li>
              <li>Correct inaccurate information</li>
              <li>Request deletion of your data</li>
              <li>Opt-out of marketing communications</li>
              <li>Export your data</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl mb-4">7. Cookies and Tracking</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              We use cookies and similar technologies to improve user experience, analyze platform usage, and deliver personalized content. You can control cookie preferences through your browser settings.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl mb-4">8. Children's Privacy</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Portal is not intended for users under 18 years of age. We do not knowingly collect information from children.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl mb-4">9. Changes to Privacy Policy</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              We may update this Privacy Policy from time to time. We will notify you of significant changes via email or through the platform.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl mb-4">10. Contact Us</h2>
            <p className="text-gray-700 leading-relaxed">
              For questions about this Privacy Policy or to exercise your privacy rights, contact us at{' '}
              <a href="mailto:privacy@Portal.com" className="text-blue-600 hover:underline">
                privacy@Portal.com
              </a>
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
