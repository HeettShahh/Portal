import { ArrowLeft, Mail, Package, Phone } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { Card, CardContent } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';


type ContactPageProps = {
  onBack: () => void;
  onNavigate?: (page: string) => void;
};

export function ContactPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast.error('Please fill in all required fields');
      return;
    }
    toast.success('Message sent! We\'ll get back to you within 24 hours.');
    setFormData({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2" onClick={() => navigate('/')}>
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
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-5xl mb-4">Contact Us</h1>
        <p className="text-xl text-gray-600 mb-12">
          Get in touch with our team. We're here to help!
        </p>

        <div className="space-y-8">
          {/* Contact Form */}
          <Card>
              <CardContent className="p-8">
                <h2 className="text-2xl mb-6">Send us a message</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Name *</Label>
                    <Input id="name" placeholder="Your name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
                  </div>
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input id="email" type="email" placeholder="you@example.com" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
                  </div>
                  <div>
                    <Label htmlFor="subject">Subject</Label>
                    <Input id="subject" placeholder="How can we help?" value={formData.subject} onChange={(e) => setFormData({...formData, subject: e.target.value})} />
                  </div>
                  <div>
                    <Label htmlFor="message">Message *</Label>
                    <Textarea id="message" rows={6} placeholder="Tell us more..." value={formData.message} onChange={(e) => setFormData({...formData, message: e.target.value})} required />
                  </div>
                  <Button type="submit" className="w-full" size="lg">Send Message</Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Contact Information */}
          <div className="space-y-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <Mail className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-xl mb-2">Email</h3>
                    <p className="text-gray-600 mb-1">General inquiries:</p>
                    <a href="mailto:support@Portal.com" className="text-blue-600 hover:underline">support@Portal.com</a>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <Phone className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-xl mb-2">Phone</h3>
                    <p className="text-gray-600 mb-1">Customer support (24/7):</p>
                    <a href="tel:+15551234567" className="text-blue-600 hover:underline">(555) 123-4567</a>
                  </div>
                </div>
              </CardContent>
            </Card>

          <section>
            <h2 className="text-2xl text-blue-800 mb-2">Business Partnerships</h2>
            <p>
              Interested in partnering with us? Contact{" "}
              <a
                href="mailto:partners@Portal.com"
                className="text-blue-600 hover:underline"
              >
                partners@Portal.com
              </a>
            </p>
          </section>

          <section>
            <h2 className="text-2xl text-blue-800 mb-2">Office</h2>
            <p className="text-gray-700">
              123 Delivery Street<br />
              Suite 100<br />
              San Francisco, CA 94102<br />
              United States
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
