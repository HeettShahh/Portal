import { ArrowLeft, CheckCircle, Package, Shield } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  AnimatedCard,
  AnimatedSection,
  StaggeredContainer,
  StaggeredItem,
} from '../../components/common/AnimatedSection';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';

export function SafetyPage() {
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
              className="flex items-center gap-2 cursor-pointer"
              onClick={handleSmartBack}
            >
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
        <AnimatedSection className="mb-12">
          <div className="flex items-center gap-4 mb-4">
            <Shield className="w-12 h-12 text-blue-600" />
            <h1 className="text-5xl">Safety</h1>
          </div>
          <p className="text-xl text-gray-600">
            Your safety and security are our top priorities.
          </p>
        </AnimatedSection>

        <section className="mb-12">
          <AnimatedSection>
            <h2 className="text-3xl mb-6">Our Safety Commitments</h2>
          </AnimatedSection>

          {/* Replaced div with StaggeredContainer */}
          <StaggeredContainer className="space-y-4">
            {/* Array of commitments for easier mapping */}
            {[
              {
                title: 'Verified Drivers',
                desc: 'All drivers undergo comprehensive background checks and identity verification before joining our platform.',
              },
              {
                title: 'Real-Time Tracking',
                desc: 'Track your package in real-time with GPS monitoring. Know exactly where your items are at all times.',
              },
              {
                title: 'Secure Payments',
                desc: 'All transactions are encrypted and processed through secure payment gateways. Your financial information is never stored.',
              },
              {
                title: 'Insurance Coverage',
                desc: 'Every delivery includes basic insurance coverage. Optional additional coverage available for valuable items.',
              },
              {
                title: '24/7 Support',
                desc: 'Our safety and support team is available around the clock to address any concerns or emergencies.',
              },
              {
                title: 'Photo Verification',
                desc: 'Drivers take photos at pickup and delivery for proof of service and your peace of mind.',
              },
            ].map((item, i) => (
              // Wrapped in StaggeredItem
              <StaggeredItem key={i}>
                {/* Replaced Card/CardContent with AnimatedCard */}
                <AnimatedCard className="p-6 bg-card border border-border shadow-md rounded-lg">
                  <div className="flex items-start gap-4">
                    <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="text-xl mb-2">{item.title}</h3>
                      <p className="text-gray-700">{item.desc}</p>
                    </div>
                  </div>
                </AnimatedCard>
              </StaggeredItem>
            ))}
          </StaggeredContainer>
        </section>

        <section className="mb-12">
            <h2 className="text-3xl mb-6">Safety Tips</h2>
            <Card className="p-6 bg-card border border-border shadow-md rounded-lg">
              <CardContent className="p-6">
              <ul className="space-y-3 text-gray-700">
                <li className="flex gap-3">
                  <span className="text-blue-600">•</span>
                  <span>
                    Always verify driver identity and vehicle details before
                    handing over your package
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="text-blue-600">•</span>
                  <span>
                    Use the in-app messaging for all communication with drivers
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="text-blue-600">•</span>
                  <span>
                    Never share personal information like passwords or banking
                    details
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="text-blue-600">•</span>
                  <span>
                    Report any suspicious behavior immediately through the app
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="text-blue-600">•</span>
                  <span>
                    Package items securely and label fragile contents
                    appropriately
                  </span>
                </li>
              </ul>
              </CardContent>
            </Card>
        </section>

        <section>
          {/* Reverted to standard Card and CardContent */}
          <Card className="bg-blue-200 dark:bg-blue-900/30 border border-gray-700 dark:border-blue-800 rounded-lg">
            <CardContent className="p-8 text-center">
              <h2 className="text-2xl mb-4">Report a Safety Concern</h2>
              <p className="text-gray-700 dark:text-gray-300 mb-6">
                If you have any safety concerns or need to report an incident,
                please contact us immediately.
              </p>
              {/* Buttons are now wrapped in StaggeredContainer */}
              <StaggeredContainer className="flex flex-col sm:flex-row gap-4 justify-center">
                <StaggeredItem>
                  <Button
                    size="lg"
                    variant="destructive"
                    onClick={() =>
                      (window.location.href =
                        'mailto:safety@Portal.com?subject=Safety Issue Report&body=Please describe the safety issue in detail.')
                    }
                  >
                    Report Issue
                  </Button>
                </StaggeredItem>
                <StaggeredItem>
                  <Button
                    size="lg"
                    variant="outline"
                    className="bg-card hover:bg-card/80"
                    onClick={() => (window.location.href = 'tel:911')}
                  >
                    Emergency: Call 911
                  </Button>
                </StaggeredItem>
              </StaggeredContainer>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
