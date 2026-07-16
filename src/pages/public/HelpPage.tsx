import { ArrowLeft, Package, Search } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../../components/ui/accordion';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';
import { Input } from '../../components/ui/input';


type HelpPageProps = {
  onBack: () => void;
  onNavigate?: (page: string) => void;
};

const faqs = [
  {
    question: 'How do I send a package?',
    answer: 'Simply click "Send a Package Now", enter the pickup and dropoff details, select your transport mode, and confirm. We\'ll match you with a nearby driver who will handle the delivery.'
  },
  {
    question: 'How much does delivery cost?',
    answer: 'Pricing depends on distance, package size, and transport type. You\'ll see an estimated price before confirming your request. Prices start as low as $5 for bike delivery.'
  },
  // ... (include all other FAQ items from the source file)
  {
    question: 'How does Portal work?',
    answer:
    'Simply request a delivery, match with a nearby driver, and track your package in real-time until it arrives.',
  },
  {
    question: 'How do I become a driver?',
    answer:
    'Click “Become a Driver”, complete a short application, and our team will review it within 24–48 hours.',
  },
  {
    question: 'How much does delivery cost?',
    answer:
    'Pricing depends on distance, package size, and delivery mode. You’ll see the price upfront before confirming.',
  },
  {
    question: 'Is my package insured?',
    answer:
    'Yes! Basic coverage is included up to $100. You can add more coverage when creating your delivery request.',
  },
  {
    question: 'How long does delivery take?',
    answer:
    'Most deliveries are completed within 1-2 hours depending on traffic and distance.',
  },
  {
    question: 'What items are restricted?',
    answer:
    'Hazardous materials, weapons, illegal substances, and perishable goods are not allowed.',
  }
];


export function HelpPage() {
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

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-5xl mb-4">Help Center</h1>
        <p className="text-xl text-gray-600 mb-8">
          Find answers to common questions or contact our support team.
        </p>

        {/* Search Bar */}
        <div className="mb-12">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              placeholder="Search for help..."
              className="pl-12 h-14 text-lg"
            />
          </div>
        </div>

        {/* FAQ Section */}
        <section className="mb-12">
          <h2 className="text-3xl mb-6">Frequently Asked Questions</h2>
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem 
                key={index} 
                value={`item-${index}`}
                className="border rounded-lg bg-card px-6 shadow-sm"
              >
                <AccordionTrigger className="hover:no-underline py-4">
                  <span className="text-lg text-left">{faq.question}</span>
                </AccordionTrigger>
                <AccordionContent className="text-gray-700 pb-4">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        {/* Support Section */}
        <section className="mb-12">
          <Card className="bg-black-50 border-black-200">
            <CardContent className="p-8 text-center">
              <h2 className="text-2xl mb-4">Still need help?</h2>
              <p className="text-gray-700 mb-6">
                Our support team is available 24/7 to assist you.
              </p>
              <div className="flex gap-4 justify-center">
                <Button size="lg" onClick={() => window.location.href = 'mailto:support@Portal.com'}>Contact Support</Button>
                <Button size="lg" variant="outline" onClick={() => alert('Live chat would open here in production')}
                >
                  Live Chat
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
