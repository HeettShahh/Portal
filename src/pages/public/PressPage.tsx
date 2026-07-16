import { motion } from "framer-motion";
import { ArrowLeft, Newspaper, Package } from 'lucide-react';
import { useNavigate, useLocation } from "react-router-dom";
import {
  AnimatedSection,
  StaggeredContainer,
  StaggeredItem
} from "../../components/common/AnimatedSection";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";

type PressPageProps = {
  onBack: () => void;
  onNavigate?: (page: string) => void;
};

export function PressPage() {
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
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatedSection className="mb-12">
          <h1 className="text-5xl mb-4">Press & Media</h1>
          <p className="text-xl text-gray-600">
            News, updates, and media resources about Portal.
          </p>
        </AnimatedSection>

        {/* RECENT COVERAGE */}
        <section className="mb-12">
          <AnimatedSection>
            <h2 className="text-3xl mb-6">Recent Coverage</h2>
          </AnimatedSection>
          <StaggeredContainer className="space-y-6">
            {[
              {
                title: 'Portal Raises $5M in Seed Funding',
                desc: 'The peer-to-peer delivery startup secures funding to expand operations across major cities.',
                source: 'TechCrunch • January 15, 2025'
              },
              {
                title: 'The Future of Local Delivery',
                desc: 'How Portal is disrupting traditional courier services with its innovative, community-driven platform.',
                source: 'Forbes • December 3, 2024'
              },
              {
                title: 'Top 10 Startups to Watch in 2025',
                desc: 'Portal makes the list of most promising startups revolutionizing local logistics.',
                source: 'Business Insider • November 20, 2024'
              }
            ].map((item, i) => (
              <StaggeredItem key={i}>
                <Card className="p-6 bg-card border border-border shadow-md rounded-lg">
                  <div className="flex items-start gap-4">
                    <Newspaper className="w-8 h-8 text-blue-600 flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="text-xl mb-2">{item.title}</h3>
                      <p className="text-gray-600 mb-2">{item.desc}</p>
                      <p className="text-sm text-gray-500">{item.source}</p>
                    </div>
                  </div>
                </Card>
              </StaggeredItem>
            ))}
          </StaggeredContainer>
        </section>

        {/* MEDIA KIT */}
        <AnimatedSection className="mb-16">
          <h2 className="text-3xl mb-6">Media Kit</h2>
          <Card className="p-6 bg-card border border-border shadow-md rounded-lg">
            <p className="mb-4 text-gray-700">
              Download our media kit for logos, brand guidelines, and official company info.
            </p>
            {/* Added motion wrapper for hover animation */}
            <motion.div
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.95 }}
              className="inline-block" // To make the wrapper fit the button
            >
              <Button
                onClick={() => {
                  const link = document.createElement("a");
                  link.href = "#"; // Placeholder
                  link.download = "Portal-Media-Kit-2025.zip";
                  link.click();
                  // Note: The alert is removed as it's not ideal UX,
                  // but you can add it back if needed for demo purposes.
                }}
              >
                Download Media Kit
              </Button>
            </motion.div>
          </Card>
        </AnimatedSection>

        {/* PRESS CONTACT */}
        <section className="mb-16">
          <h2 className="text-3xl mb-6">Press Contact</h2>
          <Card>
          <CardContent className="p-6">
          <p className="text-lg mb-4">
          For media inquiries, please reach out to our communications team:
          </p>
          <p className="text-gray-700">
          <strong>Email:</strong>{" "}
          <a
          href="mailto:press@Portal.com"
          className="text-blue-600 hover:underline"
          >
          press@Portal.com
          </a>
          </p>
          <p className="text-gray-700 mt-2">
          <strong>Phone:</strong> (555) 123-4567
          </p>
          </CardContent>
          </Card>
          </section>
      </main>
    </div>
  );
}
