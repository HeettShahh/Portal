import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle, 
  Navigation, 
  MapPin, 
  Package, 
  Zap, 
  AlertCircle, 
  Gift, 
  X, 
  Eye, 
  Share2, 
  Clock, 
  Star, 
  Phone, 
  MessageSquare, 
  Send, 
  Heart 
} from 'lucide-react';

// UI Components (Assuming standard shadcn/ui structure)
import { Button } from '../../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Progress } from '../../../components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '../../../components/ui/avatar';
import { Badge } from '../../../components/ui/badge';
import { Textarea } from '../../../components/ui/textarea';

// Existing imports from your snippet
import { toast } from 'sonner';
import { useMapTheme } from '../../../hooks/useMapTheme';
import type { DeliveryRequest } from '../../../types';
type TrackingStatus = 
  | 'finding-driver'
  | 'driver-assigned'
  | 'heading-to-pickup'
  | 'arrived-at-pickup'
  | 'picked-up'
  | 'in-transit'
  | 'nearby'
  | 'arriving'
  | 'delivered';

type TrackingMilestone = {
  id: string;
  status: TrackingStatus;
  title: string;
  description: string;
  timestamp?: Date;
  completed: boolean;
  icon: any;
  color: string;
};

type ChatMessage = {
  id: string;
  sender: 'user' | 'driver';
  message: string;
  timestamp: Date;
};

type Props = {
  request: DeliveryRequest;
  onDeliveryComplete: () => void;
  onComplete: () => void;
  onBack: () => void;
};

const MOCK_DRIVER = {
  name: 'Marcus Rodriguez',
  rating: 4.9,
  totalDeliveries: 1247,
  vehicle: 'Honda Civic',
  plate: 'PRT-2024',
  photo: 'https://i.pravatar.cc/150?img=12',
  phone: '(555) 123-4567',
  personality: 'Professional & Friendly',
  badges: ['⚡ Speed Demon', '⭐ Top Rated', '🎯 Precision'],
};

export function EnhancedTrackingExperience({ request, onDeliveryComplete }: Props) {
  const [currentStatus, setCurrentStatus] = useState<TrackingStatus>('driver-assigned');
  const [eta, setEta] = useState(12);
  const [progress, setProgress] = useState(15);
  const [milestones, setMilestones] = useState<TrackingMilestone[]>([]);
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [tipAmount, setTipAmount] = useState<number | null>(null);
  const [showDriverInfo, setShowDriverInfo] = useState(true);
  const { mapTheme } = useMapTheme();

  useEffect(() => {
    // Initialize milestones
    const initialMilestones: TrackingMilestone[] = [
      {
        id: '1',
        status: 'driver-assigned',
        title: 'Driver Assigned',
        description: `${MOCK_DRIVER.name} accepted your delivery`,
        timestamp: new Date(),
        completed: true,
        icon: CheckCircle,
        color: 'text-green-600'
      },
      {
        id: '2',
        status: 'heading-to-pickup',
        title: 'Heading to Pickup',
        description: 'Driver is on the way to pickup location',
        completed: false,
        icon: Navigation,
        color: 'text-blue-600'
      },
      {
        id: '3',
        status: 'arrived-at-pickup',
        title: 'Arrived at Pickup',
        description: 'Driver has arrived at pickup location',
        completed: false,
        icon: MapPin,
        color: 'text-purple-600'
      },
      {
        id: '4',
        status: 'picked-up',
        title: 'Package Picked Up',
        description: 'Package secured and ready for delivery',
        completed: false,
        icon: Package,
        color: 'text-orange-600'
      },
      {
        id: '5',
        status: 'in-transit',
        title: 'In Transit',
        description: 'Package is on the way to destination',
        completed: false,
        icon: Zap,
        color: 'text-yellow-600'
      },
      {
        id: '6',
        status: 'nearby',
        title: 'Driver Nearby',
        description: 'Driver is approaching destination',
        completed: false,
        icon: AlertCircle,
        color: 'text-red-600'
      },
      {
        id: '7',
        status: 'delivered',
        title: 'Delivered',
        description: 'Package successfully delivered',
        completed: false,
        icon: Gift,
        color: 'text-green-600'
      }
    ];
    setMilestones(initialMilestones);

    // Simulate delivery progression
    const statuses: TrackingStatus[] = [
      'driver-assigned',
      'heading-to-pickup',
      'arrived-at-pickup',
      'picked-up',
      'in-transit',
      'nearby',
      'arriving',
      'delivered'
    ];

    let currentIndex = 0;
    const interval = setInterval(() => {
      if (currentIndex < statuses.length - 1) {
        currentIndex++;
        const newStatus = statuses[currentIndex];
        setCurrentStatus(newStatus);
        
        // Update milestones
        setMilestones(prev => 
          prev.map(m => 
            m.status === newStatus 
              ? { ...m, completed: true, timestamp: new Date() }
              : m
          )
        );

        // Update progress
        setProgress(((currentIndex + 1) / statuses.length) * 100);

        // Update ETA
        setEta(prev => Math.max(0, prev - 2));

        // Show toast notification
        const milestone = initialMilestones.find(m => m.status === newStatus);
        if (milestone) {
          toast.success(milestone.title, {
            description: milestone.description,
          });
        }

        // If delivered, complete
        if (newStatus === 'delivered') {
          setTimeout(() => {
            onDeliveryComplete();
          }, 3000);
        }
      }
    }, 8000); // Change status every 8 seconds

    return () => clearInterval(interval);
  }, [onDeliveryComplete]);

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const message: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      message: newMessage,
      timestamp: new Date()
    };

    setChatMessages(prev => [...prev, message]);
    setNewMessage('');

    // Simulate driver response
    setTimeout(() => {
      const responses = [
        "Got it, thanks!",
        "On my way!",
        "Will be there shortly",
        "Understood, thank you",
        "Perfect, see you soon!"
      ];
      const response: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'driver',
        message: responses[Math.floor(Math.random() * responses.length)],
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, response]);
    }, 1500);
  };

  const handleAddTip = (amount: number) => {
    setTipAmount(amount);
    toast.success(`Added $${amount} tip`, {
      description: `Thank you for tipping ${MOCK_DRIVER.name}!`
    });
  };

  const currentMilestone = milestones.find(m => m.status === currentStatus);

  return (
    <div className="min-h-screen bg-linear-to-b from-purple-50 to-white dark:from-gray-950 dark:to-gray-900 p-4">
      <div className="max-w-6xl mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Track Your Delivery</h1>
            <p className="text-muted-foreground">Real-time updates on your package</p>
          </div>
          <Button variant="outline" onClick={() => window.history.back()}>
            <X className="w-4 h-4 mr-2" />
            Close
          </Button>
        </div>

        {/* Progress Overview */}
        <Card className="border-purple-500/50 shadow-lg">
          <CardContent className="p-6">
            <div className="space-y-4">
              {/* Current Status */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {currentMilestone && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className={`w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center ${currentMilestone.color}`}
                    >
                      <currentMilestone.icon className="w-6 h-6" />
                    </motion.div>
                  )}
                  <div>
                    <h2 className="text-xl font-bold">{currentMilestone?.title}</h2>
                    <p className="text-sm text-muted-foreground">
                      {currentMilestone?.description}
                    </p>
                  </div>
                </div>
                {currentStatus !== 'delivered' && (
                  <div className="text-right">
                    <div className="text-2xl font-bold text-purple-600">
                      {eta} min
                    </div>
                    <p className="text-xs text-muted-foreground">Estimated</p>
                  </div>
                )}
              </div>

              {/* Progress Bar */}
              <div className="space-y-2">
                <Progress value={progress} className="h-3" />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Started</span>
                  <span>{Math.round(progress)}% Complete</span>
                  <span>Delivered</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid md:grid-cols-3 gap-4">
          {/* Main Content - Map & Timeline */}
          <div className="md:col-span-2 space-y-4">
            {/* Map Placeholder */}
            <Card>
              <CardContent className="p-0">
                <div className="relative h-96 bg-linear-to-br from-blue-100 to-purple-100 dark:from-blue-950/20 dark:to-purple-950/20 rounded-lg overflow-hidden">
                  {/* Map placeholder with animated route */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center space-y-4">
                      <motion.div
                        animate={{ y: [0, -10, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="text-6xl"
                      >
                        🚗
                      </motion.div>
                      <div>
                        <p className="font-semibold">Live Tracking Active</p>
                        <p className="text-sm text-muted-foreground">
                          Theme: {mapTheme || 'Default'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions Overlay */}
                  <div className="absolute top-4 right-4 space-y-2">
                    <Button size="sm" variant="secondary" className="w-full">
                      <Eye className="w-4 h-4 mr-2" />
                      Street View
                    </Button>
                    <Button size="sm" variant="secondary" className="w-full">
                      <Share2 className="w-4 h-4 mr-2" />
                      Share ETA
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-purple-600" />
                  Delivery Timeline
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {milestones.map((milestone, index) => (
                    <motion.div
                      key={milestone.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex gap-4"
                    >
                      {/* Icon */}
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            milestone.completed
                              ? 'bg-green-100 dark:bg-green-900/20'
                              : 'bg-gray-100 dark:bg-gray-800'
                          }`}
                        >
                          <milestone.icon
                            className={`w-5 h-5 ${
                              milestone.completed
                                ? 'text-green-600'
                                : 'text-gray-400'
                            }`}
                          />
                        </div>
                        {index < milestones.length - 1 && (
                          <div
                            className={`w-0.5 h-12 ${
                              milestone.completed
                                ? 'bg-green-600'
                                : 'bg-gray-200 dark:bg-gray-700'
                            }`}
                          />
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 pb-8">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3
                              className={`font-semibold ${
                                milestone.completed
                                  ? 'text-foreground'
                                  : 'text-muted-foreground'
                              }`}
                            >
                              {milestone.title}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {milestone.description}
                            </p>
                          </div>
                          {milestone.timestamp && (
                            <span className="text-xs text-muted-foreground">
                              {milestone.timestamp.toLocaleTimeString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar - Driver Info & Actions */}
          <div className="space-y-4">
            {/* Driver Info */}
            <AnimatePresence>
              {showDriverInfo && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <Card className="border-purple-500/50">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">Your Driver</CardTitle>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowDriverInfo(false)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Driver Avatar & Info */}
                      <div className="flex items-start gap-3">
                        <Avatar className="w-16 h-16">
                          <img src={MOCK_DRIVER.photo} alt={MOCK_DRIVER.name} />
                        </Avatar>
                        <div className="flex-1">
                          <h3 className="font-semibold">{MOCK_DRIVER.name}</h3>
                          <div className="flex items-center gap-1 text-sm">
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                            <span>{MOCK_DRIVER.rating}</span>
                            <span className="text-muted-foreground">
                              ({MOCK_DRIVER.totalDeliveries})
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {MOCK_DRIVER.personality}
                          </p>
                        </div>
                      </div>

                      {/* Badges */}
                      <div className="flex flex-wrap gap-2">
                        {MOCK_DRIVER.badges.map((badge, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {badge}
                          </Badge>
                        ))}
                      </div>

                      {/* Vehicle Info */}
                      <div className="p-3 bg-muted rounded-lg">
                        <p className="text-sm font-medium">{MOCK_DRIVER.vehicle}</p>
                        <p className="text-xs text-muted-foreground">
                          Plate: {MOCK_DRIVER.plate}
                        </p>
                      </div>

                      {/* Action Buttons */}
                      <div className="space-y-2">
                        <Button className="w-full" variant="outline">
                          <Phone className="w-4 h-4 mr-2" />
                          Call Driver
                        </Button>
                        <Button
                          className="w-full"
                          variant="outline"
                          onClick={() => setShowChat(!showChat)}
                        >
                          <MessageSquare className="w-4 h-4 mr-2" />
                          Message Driver
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Chat */}
            <AnimatePresence>
              {showChat && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base">Chat</CardTitle>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowChat(false)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Messages */}
                      <div className="space-y-2 max-h-72 overflow-y-auto">
                        {chatMessages.length === 0 ? (
                          <p className="text-sm text-muted-foreground text-center py-4">
                            No messages yet. Say hi to your driver!
                          </p>
                        ) : (
                          chatMessages.map(msg => (
                            <div
                              key={msg.id}
                              className={`flex ${
                                msg.sender === 'user' ? 'justify-end' : 'justify-start'
                              }`}
                            >
                              <div
                                className={`max-w-xl p-3 rounded-lg ${
                                  msg.sender === 'user'
                                    ? 'bg-purple-600 text-white'
                                    : 'bg-muted'
                                }`}
                              >
                                <p className="text-sm">{msg.message}</p>
                                <p className="text-xs opacity-70 mt-1">
                                  {msg.timestamp.toLocaleTimeString()}
                                </p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Input */}
                      <div className="flex gap-2">
                        <Textarea
                          placeholder="Type a message..."
                          value={newMessage}
                          onChange={e => setNewMessage(e.target.value)}
                          onKeyDown={e => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              handleSendMessage();
                            }
                          }}
                          rows={2}
                        />
                        <Button onClick={handleSendMessage} size="sm">
                          <Send className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Tip Driver */}
            {currentStatus === 'in-transit' && (
              <Card className="border-green-500/50">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Heart className="w-5 h-5 text-red-500" />
                    Add a Tip
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Show your appreciation for great service
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {[2, 5, 10].map(amount => (
                      <Button
                        key={amount}
                        variant={tipAmount === amount ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => handleAddTip(amount)}
                      >
                        ${amount}
                      </Button>
                    ))}
                  </div>
                  {tipAmount && (
                    <div className="p-2 bg-green-50 dark:bg-green-950/20 rounded text-center">
                      <p className="text-sm text-green-600">
                        Tip of ${tipAmount} will be added at delivery
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Package Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Package className="w-5 h-5 text-purple-600" />
                  Package Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Size:</span>
                  <span className="font-medium">Medium</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Value:</span>
                  <span className="font-medium">$50</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Insurance:</span>
                  <span className="font-medium">Standard</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}