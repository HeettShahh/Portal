import { Button } from '../../../components/ui/button';
import { Card, CardContent } from '../../../components/ui/card';
import { ArrowLeft, Rocket, Sparkles } from 'lucide-react';

type ComingSoonPageProps = {
  onBack: () => void;
  title: string;
  description: string;
  icon?: React.ReactNode;
  features?: string[];
};

export function ComingSoonPage({ 
  onBack, 
  title, 
  description, 
  icon,
  features = []
}: ComingSoonPageProps) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <span className="text-xl font-semibold">Portal</span>
            </div>
            <Button variant="ghost" onClick={onBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <div className="inline-flex p-4 bg-linear-to-br from-purple-500 to-blue-600 rounded-2xl mb-6">
            {icon || <Rocket className="w-16 h-16 text-white" />}
          </div>
          
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">{title}</h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            {description}
          </p>

          <div className="inline-flex items-center gap-2 px-6 py-3 bg-yellow-100 dark:bg-yellow-900/30 border border-yellow-300 dark:border-yellow-700 rounded-full mb-12">
            <Sparkles className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
            <span className="font-semibold text-yellow-700 dark:text-yellow-300">
              Coming Soon
            </span>
          </div>

          {features.length > 0 && (
            <Card className="mb-8">
              <CardContent className="p-8">
                <h2 className="text-2xl font-semibold mb-6">Planned Features</h2>
                <div className="grid md:grid-cols-2 gap-4 text-left">
                  {features.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-purple-600 rounded-full mt-2 shrink-0" />
                      <span className="text-muted-foreground">{feature}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex gap-4 justify-center">
            <Button size="lg" onClick={onBack}>
              <ArrowLeft className="w-5 h-5 mr-2" />
              Go Back
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              onClick={() => window.location.href = 'mailto:hello@useportal.com?subject=Feature Request: ' + title}
            >
              Request Updates
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
