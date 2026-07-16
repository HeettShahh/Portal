// Voice Commands System - Hands-free control for drivers
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Volume2, Check, X, Loader } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Card } from '../../../components/ui/card';
import { toast } from 'sonner';

interface VoiceCommand {
  phrase: string;
  action: () => void;
  category: 'navigation' | 'status' | 'request' | 'help';
}

export function VoiceCommands({ onAction }: { onAction: (action: string, data?: any) => void }) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [confidence, setConfidence] = useState(0);
  const [lastCommand, setLastCommand] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  const commands: VoiceCommand[] = [
    { phrase: 'go online', action: () => onAction('goOnline'), category: 'status' },
    { phrase: 'go offline', action: () => onAction('goOffline'), category: 'status' },
    { phrase: 'accept request', action: () => onAction('acceptRequest'), category: 'request' },
    { phrase: 'decline request', action: () => onAction('declineRequest'), category: 'request' },
    { phrase: 'navigate to pickup', action: () => onAction('navigatePickup'), category: 'navigation' },
    { phrase: 'navigate to dropoff', action: () => onAction('navigateDropoff'), category: 'navigation' },
    { phrase: 'call customer', action: () => onAction('callCustomer'), category: 'help' },
    { phrase: 'arrived at pickup', action: () => onAction('arrivedPickup'), category: 'status' },
    { phrase: 'picked up order', action: () => onAction('pickedUp'), category: 'status' },
    { phrase: 'completed delivery', action: () => onAction('completed'), category: 'status' },
    { phrase: 'need help', action: () => onAction('help'), category: 'help' },
    { phrase: 'take a break', action: () => onAction('break'), category: 'status' },
    { phrase: 'show earnings', action: () => onAction('showEarnings'), category: 'help' },
    { phrase: 'show stats', action: () => onAction('showStats'), category: 'help' },
  ];

  useEffect(() => {
    // Check if browser supports speech recognition
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      console.warn('Speech recognition not supported');
      return;
    }

    // Initialize speech recognition (mock for this demo)
    // In real implementation, use: const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    // recognitionRef.current = new SpeechRecognition();
  }, []);

  const startListening = () => {
    setIsListening(true);
    setTranscript('');
    toast.info('🎤 Listening... Say a command');

    // Simulate voice recognition (in production, use real speech recognition API)
    setTimeout(() => {
      const mockCommands = [
        'go online',
        'accept request',
        'navigate to pickup',
        'arrived at pickup',
      ];
      const randomCommand = mockCommands[Math.floor(Math.random() * mockCommands.length)];
      setTranscript(randomCommand);
      setConfidence(Math.random() * 0.3 + 0.7); // 70-100%
      processCommand(randomCommand);
    }, 2000);
  };

  const stopListening = () => {
    setIsListening(false);
    setTranscript('');
  };

  const processCommand = (text: string) => {
    setIsProcessing(true);
    const normalizedText = text.toLowerCase().trim();

    // Find matching command
    const matchedCommand = commands.find(cmd =>
      normalizedText.includes(cmd.phrase) || cmd.phrase.includes(normalizedText)
    );

    setTimeout(() => {
      setIsProcessing(false);
      setIsListening(false);

      if (matchedCommand) {
        setLastCommand(matchedCommand.phrase);
        matchedCommand.action();
        toast.success(`✅ Command executed: "${matchedCommand.phrase}"`, {
          description: 'Voice command processed successfully',
        });
        speak(`${matchedCommand.phrase} - command executed`);
      } else {
        toast.error('❌ Command not recognized', {
          description: 'Try saying one of the available commands',
        });
        speak('Command not recognized. Please try again.');
      }
    }, 1000);
  };

  const speak = (text: string) => {
    // Text-to-speech feedback
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.1;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="space-y-4">
      {/* Voice Control Card */}
      <Card className="p-6 bg-linear-to-br from-purple-900/30 via-blue-900/30 to-purple-900/30 border-purple-500/30">
        <div className="flex flex-col items-center gap-4">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Volume2 className="w-6 h-6 text-purple-400" />
            Voice Commands
          </h3>

          {/* Microphone Button */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={isListening ? stopListening : startListening}
            className={`w-32 h-32 rounded-full flex items-center justify-center transition-all ${
              isListening
                ? 'bg-linear-to-br from-red-500 to-pink-500 animate-pulse'
                : 'bg-linear-to-br from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600'
            }`}
          >
            {isListening ? (
              <MicOff className="w-12 h-12 text-white" />
            ) : (
              <Mic className="w-12 h-12 text-white" />
            )}
          </motion.button>

          {/* Status */}
          <div className="text-center">
            {isListening && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-white font-semibold"
              >
                🎤 Listening...
              </motion.p>
            )}
            {isProcessing && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-yellow-400 font-semibold flex items-center gap-2 justify-center"
              >
                <Loader className="w-4 h-4 animate-spin" />
                Processing...
              </motion.p>
            )}
            {!isListening && !isProcessing && (
              <p className="text-gray-400">Tap microphone to start</p>
            )}
          </div>

          {/* Transcript */}
          <AnimatePresence>
            {transcript && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full max-w-md p-4 bg-black/30 rounded-lg border border-purple-500/30"
              >
                <p className="text-sm text-gray-400 mb-1">You said:</p>
                <p className="text-white font-semibold">"{transcript}"</p>
                {confidence > 0 && (
                  <p className="text-xs text-gray-500 mt-1">
                    Confidence: {(confidence * 100).toFixed(0)}%
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Last Command */}
          {lastCommand && !isListening && !isProcessing && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-2 text-green-400"
            >
              <Check className="w-5 h-5" />
              <p className="text-sm">Last: "{lastCommand}"</p>
            </motion.div>
          )}
        </div>
      </Card>

      {/* Available Commands */}
      <Card className="p-6 bg-gray-800/50 border-gray-700/30">
        <h4 className="text-lg font-bold text-white mb-4">Available Commands</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {['navigation', 'status', 'request', 'help'].map((category) => {
            const categoryCommands = commands.filter(cmd => cmd.category === category);
            return (
              <div key={category}>
                <h5 className="text-sm font-semibold text-purple-400 mb-2 capitalize">{category}</h5>
                <div className="space-y-1">
                  {categoryCommands.map((cmd) => (
                    <div
                      key={cmd.phrase}
                      className="text-sm text-gray-300 bg-white/5 rounded px-2 py-1"
                    >
                      "{cmd.phrase}"
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Tips */}
      <Card className="p-4 bg-blue-500/10 border-blue-500/30">
        <div className="flex gap-3">
          <Volume2 className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
          <div>
            <h5 className="text-sm font-semibold text-white mb-1">Voice Command Tips</h5>
            <ul className="text-xs text-gray-300 space-y-1">
              <li>• Speak clearly and at a normal pace</li>
              <li>• Say exact command phrases shown above</li>
              <li>• Reduce background noise for better accuracy</li>
              <li>• Voice feedback will confirm each action</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
