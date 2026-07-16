import { ArrowLeft, Package } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  AnimatedSection,
  StaggeredContainer,
  StaggeredItem,
} from '../../components/common/AnimatedSection';
import { Button } from '../../components/ui/button';

export function AboutPage() {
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

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatedSection className="mb-12">
          <h1 className="text-5xl mb-4">About Portal</h1>
          <p className="text-xl text-gray-600">
            Connecting people through simple, secure local delivery.
          </p>
        </AnimatedSection>

        {/* Wrapped "Who we are" in AnimatedSection */}
        <AnimatedSection className="mb-12">
          <h2 className="text-3xl mb-4">Who we are</h2>
          <p className="text-lg text-gray-700 leading-relaxed">
            Portal is a modern peer-to-peer delivery platform that helps users
            send items locally without the friction of traditional couriers.
            Whether it's a forgotten charger, a gift, or time-sensitive
            documents, Portal connects senders to verified drivers for fast,
            reliable delivery.
          </p>
        </AnimatedSection>

        {/* Wrapped "Mission" in AnimatedSection */}
        <AnimatedSection className="mb-12">
          <h2 className="text-3xl mb-4">Mission</h2>
          <p className="text-lg text-gray-700 leading-relaxed">
            We make local delivery effortless and trustworthy. Our aim is to
            remove logistics headaches for individuals and small businesses
            through an intuitive app and verified driver network.
          </p>
        </AnimatedSection>

        <section className="mb-12">
          {/* Wrapped "Values" title in AnimatedSection */}
          <AnimatedSection>
            <h2 className="text-3xl mb-4">Values</h2>
          </AnimatedSection>
          {/* Wrapped ul in StaggeredContainer */}
          <StaggeredContainer className="space-y-4 text-lg text-gray-700">
            {/* Wrapped each li in StaggeredItem */}
            <StaggeredItem>
              <li className="flex gap-2">
                <strong className="text-blue-600">Trust:</strong>
                <span>Verified drivers and transparent tracking.</span>
              </li>
            </StaggeredItem>
            <StaggeredItem>
              <li className="flex gap-2">
                <strong className="text-blue-600">Speed:</strong>
                <span>Fast pickup and delivery within your city radius.</span>
              </li>
            </StaggeredItem>
            <StaggeredItem>
              <li className="flex gap-2">
                <strong className="text-blue-600">Simplicity:</strong>
                <span>
                  A frictionless experience from request to confirmation.
                </span>
              </li>
            </StaggeredItem>
          </StaggeredContainer>
        </section>
      </main>
    </div>
  );
}
