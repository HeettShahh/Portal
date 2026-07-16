import { ArrowLeft, Briefcase, ChevronRight, Package, TrendingUp, Users } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom'; // <-- IMPORT useNavigate
import {
  AnimatedCard,
  AnimatedSection,
  StaggeredContainer,
  StaggeredItem,
} from '../../components/common/AnimatedSection';
import { Button } from '../../components/ui/button';
import { Card } from '../../components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../../components/ui/dialog';

type CareersPageProps = {
  onBack: () => void;
  onNavigate?: (page: string) => void;
};

type JobRole = {
  id: number;
  title: string;
  description: string;
  type: string;
  location: string;
  responsibilities: string[];
  requirements: string[];
  benefits: string[];
};

const jobListings: JobRole[] = [
  {
    id: 1,
    title: 'Frontend Developer (React)',
    description: 'Build beautiful, responsive user interfaces for our web and mobile platforms.',
    type: 'Full-time',
    location: 'Remote',
    responsibilities: [
      'Develop new user-facing features using React.js',
      'Build reusable components and front-end libraries',
      'Optimize applications for maximum speed and scalability',
      'Collaborate with designers and backend engineers',
      'Participate in code reviews and technical discussions'
    ],
    requirements: [
      '3+ years of experience with React.js',
      'Strong proficiency in JavaScript, HTML, CSS',
      'Experience with TypeScript',
      'Familiarity with RESTful APIs',
      'Experience with Git and modern development workflows'
    ],
    benefits: [
      'Competitive salary ($100k-$140k)',
      'Health, dental, and vision insurance',
      'Flexible remote work',
      'Unlimited PTO',
      'Stock options'
    ]
  },
  {
    id: 2,
    title: 'Backend Engineer (Node.js)',
    description: 'Design and build scalable APIs and services to power our delivery platform.',
    type: 'Full-time',
    location: 'Remote',
    responsibilities: [
      'Design and develop RESTful APIs',
      'Build scalable microservices architecture',
      'Optimize database queries and performance',
      'Implement security best practices',
      'Monitor and maintain production systems'
    ],
    requirements: [
      '4+ years of backend development experience',
      'Strong knowledge of Node.js and Express',
      'Experience with PostgreSQL or MongoDB',
      'Understanding of cloud platforms (AWS/GCP)',
      'Experience with Docker and Kubernetes'
    ],
    benefits: [
      'Competitive salary ($110k-$150k)',
      'Health, dental, and vision insurance',
      'Flexible remote work',
      'Unlimited PTO',
      'Stock options'
    ]
  },
  {
    id: 3,
    title: 'Operations Associate',
    description: 'Help manage driver onboarding, customer support, and daily operations.',
    type: 'Full-time',
    location: 'On-site',
    responsibilities: [
      'Onboard and train new drivers',
      'Handle customer support inquiries',
      'Monitor delivery operations and resolve issues',
      'Analyze operational metrics and suggest improvements',
      'Coordinate with technical teams on platform issues'
    ],
    requirements: [
      '2+ years in operations or customer success',
      'Excellent communication skills',
      'Strong problem-solving abilities',
      'Experience with CRM tools',
      'Ability to work in fast-paced environment'
    ],
    benefits: [
      'Competitive salary ($60k-$80k)',
      'Health, dental, and vision insurance',
      'Commuter benefits',
      'Professional development budget',
      'Stock options'
    ]
  }
];

export function CareersPage() {
  const navigate = useNavigate(); // <-- GET the navigate function
  const [selectedJob, setSelectedJob] = useState<JobRole | null>(null);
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
            {/* USE navigate to go back to the homepage */}
            <Button variant="ghost" onClick={handleSmartBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </div>
        </div>
      </header>

      {/* Main */}
<main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
  {/* You can also wrap this intro in an AnimatedSection */}
  <AnimatedSection>
    <h1 className="text-5xl mb-4">Careers at Portal</h1>
    <p className="text-xl text-gray-600 mb-12">
      Join our small but fast-moving team and help build the future of local delivery.
    </p>
  </AnimatedSection>

  <section className="mb-12">
    <AnimatedSection className="mb-8"> {/* Added margin to the wrapper */}
      <h2 className="text-3xl mb-6">Why work with us</h2>
      <p className="text-lg text-gray-700 leading-relaxed">
        Portal is a lean startup solving everyday logistics. We offer meaningful work, a collaborative culture, and opportunities to grow with the company.
      </p>
    </AnimatedSection>

    {/* 1. Use StaggeredContainer instead of the simple div */}
    <StaggeredContainer className="grid md:grid-cols-3 gap-6">
      
      {/* 2. Define data in an array and map over it */}
      {[
        {
          icon: Briefcase,
          title: "Meaningful Work",
          desc: "Solve real problems and make an impact on people's daily lives.",
        },
        {
          icon: Users,
          title: "Great Team",
          desc: "Work with talented, passionate people who love what they do.",
        },
        {
          icon: TrendingUp,
          title: "Growth",
          desc: "Opportunities to learn, advance, and shape the company's future.",
        },
      ].map((item, i) => (
        
        // 3. Wrap each item in StaggeredItem
        <StaggeredItem key={i}>
          
          {/* 4. Use AnimatedCard instead of Card and CardContent */}
          {/* We use p-6 from your original CardContent style */}
          <Card className="p-6 bg-card rounded-lg shadow-md transition border border-border h-full">
            <item.icon className="w-12 h-12 text-blue-600 mb-4" />
            <h3 className="text-xl mb-2">{item.title}</h3>
            <p className="text-gray-600">{item.desc}</p>
          </Card>
        </StaggeredItem>
      ))}
    </StaggeredContainer>
  </section>

      <section className="mb-12">
        <AnimatedSection>
          <h2 className="text-3xl mb-6">Open roles</h2>
        </AnimatedSection>

        {/* 1. Replaced div with StaggeredContainer */}
        <StaggeredContainer className="space-y-4">
          {jobListings.map((job) => (
            // 2. Wrapped the card in StaggeredItem
            <StaggeredItem key={job.id}>
              {/* 3. Replaced Card with AnimatedCard */}
              <div onClick={() => setSelectedJob(job)}
                className="cursor-pointer"
              >
              <AnimatedCard className="hover:shadow-lg transition border border-border bg-card rounded-lg">
                {/* 4. Removed CardContent and applied its padding here */}
                <div className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-xl mb-2">{job.title}</h3>
                      <p className="text-gray-600 mb-4">{job.description}</p>
                      <div className="flex gap-2">
                        {/* 5. Fixed tag colors for better readability */}
                        <span className="px-3 py-1 bg-blue-500 text-blue-700 rounded-full text-sm">
                          {job.type}
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-sm ${
                            job.location === 'Remote'
                              ? 'bg-green-500 text-green-700'
                              : 'bg-purple-500 text-purple-700'
                          }`}
                        >
                          {job.location}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400 ml-4 flex-shrink-0" />
                  </div>
                </div>
              </AnimatedCard>
              </div>
            </StaggeredItem>
          ))}
        </StaggeredContainer>

        {/* This box remains the same */}
        <div className="mt-8 p-6 bg-blue-200 rounded-lg border border-blue-300">
          <p className="text-lg mb-4">
            Interested? Email your resume to{' '}
            <a href="mailto:careers@Portal.com" className="text-blue-600 hover:underline">
              careers@Portal.com
            </a>
          </p>
        </div>
      </section>
      </main>

      {/* Job Details Modal */}
      {selectedJob && (
        <Dialog open={!!selectedJob} onOpenChange={() => setSelectedJob(null)}>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl">{selectedJob.title}</DialogTitle>
              <DialogDescription>
                <div className="flex gap-2 mt-2">
                  <span className="px-3 py-1 bg-blue-500 text-white rounded-full text-sm">{selectedJob.type}</span>
                  <span className={`px-3 py-1 text-white rounded-full text-sm ${selectedJob.location === 'Remote' ? 'bg-green-500 text-green-700' : 'bg-purple-500 text-purple-700'}`}>
                    {selectedJob.location}
                  </span>
                </div>
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 mt-4">
              <div>
                <h3 className="text-lg mb-3">About the Role</h3>
                <p className="text-gray-700">{selectedJob.description}</p>
              </div>

              <div>
                <h3 className="text-lg mb-3">Responsibilities</h3>
                <ul className="space-y-2">
                  {selectedJob.responsibilities.map((item, idx) => (
                    <li key={idx} className="flex gap-2 text-gray-700">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-lg mb-3">Requirements</h3>
                <ul className="space-y-2">
                  {selectedJob.requirements.map((item, idx) => (
                    <li key={idx} className="flex gap-2 text-gray-700">
                      <span className="text-blue-600 mt-1">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-lg mb-3">Benefits</h3>
                <ul className="space-y-2">
                  {selectedJob.benefits.map((item, idx) => (
                    <li key={idx} className="flex gap-2 text-gray-700">
                      <span className="text-green-600 mt-1">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t">
                <Button 
                  size="lg" 
                  className="w-full"
                  onClick={() => window.location.href = `mailto:careers@Portal.com?subject=Application for ${selectedJob.title}`}
                >
                  Apply for this position
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
