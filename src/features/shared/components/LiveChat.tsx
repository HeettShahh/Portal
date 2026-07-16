// Advanced Live Chat System - Real-time messaging between drivers and customers
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Paperclip, Image, Mic, Phone, Video, MapPin, Clock, CheckCheck, X } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';

interface Message {
  id: string;
  sender: 'driver' | 'user';
  type: 'text' | 'image' | 'location' | 'voice';
  content: string;
  timestamp: Date;
  read: boolean;
  delivered: boolean;
}

interface LiveChatProps {
  orderId: string;
  userType: 'driver' | 'user';
  otherPersonName: string;
  otherPersonAvatar?: string;
  onClose: () => void;
}

export function LiveChat({ orderId, userType, otherPersonName, otherPersonAvatar, onClose }: LiveChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: userType === 'driver' ? 'user' : 'driver',
      type: 'text',
      content: 'Hi! Just checking on the delivery status.',
      timestamp: new Date(Date.now() - 5 * 60000),
      read: true,
      delivered: true,
    },
    {
      id: '2',
      sender: userType,
      type: 'text',
      content: 'Hi! I\'m on my way, about 5 minutes away.',
      timestamp: new Date(Date.now() - 4 * 60000),
      read: true,
      delivered: true,
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Simulate typing indicator
  useEffect(() => {
    if (Math.random() > 0.7) {
      setIsTyping(true);
      const timer = setTimeout(() => setIsTyping(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [messages]);

  const sendMessage = (type: 'text' | 'image' | 'location' | 'voice', content: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      sender: userType,
      type,
      content,
      timestamp: new Date(),
      read: false,
      delivered: true,
    };
    setMessages([...messages, newMessage]);
    setInputValue('');

    // Simulate response
    if (Math.random() > 0.5) {
      setTimeout(() => {
        const responses = [
          'Got it, thanks!',
          'Perfect, see you soon!',
          'Sounds good!',
          'Thanks for the update!',
          'Appreciated!',
        ];
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          sender: userType === 'driver' ? 'user' : 'driver',
          type: 'text',
          content: responses[Math.floor(Math.random() * responses.length)],
          timestamp: new Date(),
          read: true,
          delivered: true,
        }]);
      }, 2000);
    }
  };

  const quickReplies = userType === 'driver' 
    ? ['On my way!', 'Arriving in 5 min', 'At pickup location', 'Delivered!']
    : ['Thanks!', 'Got it!', 'Call me please', 'Need help'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        className="bg-linear-to-br from-gray-900 via-gray-800 to-gray-900 border border-purple-500/30 rounded-2xl shadow-2xl max-w-2xl w-full h-150 flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-purple-500/30 bg-linear-to-r from-purple-500/10 to-blue-500/10">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-12 h-12 rounded-full bg-linear-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold">
                {otherPersonName[0]}
              </div>
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-900"></div>
            </div>
            <div>
              <h3 className="text-white font-semibold">{otherPersonName}</h3>
              <p className="text-xs text-gray-400">
                {isTyping ? 'Typing...' : 'Online'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" className="hover:bg-white/10">
              <Phone className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="ghost" className="hover:bg-white/10">
              <Video className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="ghost" onClick={onClose} className="hover:bg-white/10">
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <AnimatePresence>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`flex ${message.sender === userType ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-lg rounded-2xl p-3 ${
                    message.sender === userType
                      ? 'bg-linear-to-br from-purple-500 to-blue-500 text-white'
                      : 'bg-white/10 text-white'
                  }`}
                >
                  {message.type === 'text' && <p className="text-sm">{message.content}</p>}
                  {message.type === 'location' && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      <span className="text-sm">Shared location</span>
                    </div>
                  )}
                  <div className="flex items-center justify-end gap-1 mt-1">
                    <p className="text-xs opacity-70">
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    {message.sender === userType && (
                      <CheckCheck className={`w-3 h-3 ${message.read ? 'text-blue-300' : 'opacity-50'}`} />
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {/* Typing Indicator */}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="bg-white/10 rounded-2xl px-4 py-3">
                <div className="flex gap-1">
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 0.6, delay: 0 }}
                    className="w-2 h-2 bg-gray-400 rounded-full"
                  />
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 0.6, delay: 0.1 }}
                    className="w-2 h-2 bg-gray-400 rounded-full"
                  />
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }}
                    className="w-2 h-2 bg-gray-400 rounded-full"
                  />
                </div>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Replies */}
        <div className="px-4 py-2 flex gap-2 overflow-x-auto">
          {quickReplies.map((reply) => (
            <Button
              key={reply}
              size="sm"
              variant="outline"
              onClick={() => sendMessage('text', reply)}
              className="whitespace-nowrap text-xs bg-white/5 border-white/10 hover:bg-white/10"
            >
              {reply}
            </Button>
          ))}
        </div>

        {/* Input */}
        <div className="p-4 border-t border-purple-500/30 bg-linear-to-r from-purple-500/5 to-blue-500/5">
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              className="hover:bg-white/10"
              onClick={() => sendMessage('location', 'Current location')}
            >
              <MapPin className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="ghost" className="hover:bg-white/10">
              <Paperclip className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="ghost" className="hover:bg-white/10">
              <Image className="w-4 h-4" />
            </Button>
            <Input
              value={inputValue}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInputValue(e.target.value)}
              onKeyPress={(e: React.KeyboardEvent<HTMLInputElement>) => e.key === 'Enter' && inputValue.trim() && sendMessage('text', inputValue)}
              placeholder="Type a message..."
              className="flex-1 bg-white/5 border-white/10 text-white placeholder:text-gray-400"
            />
            {isRecording ? (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setIsRecording(false);
                  sendMessage('voice', 'Voice message');
                }}
                className="bg-red-500/20 hover:bg-red-500/30 animate-pulse"
              >
                <Mic className="w-4 h-4 text-red-500" />
              </Button>
            ) : (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setIsRecording(true)}
                className="hover:bg-white/10"
              >
                <Mic className="w-4 h-4" />
              </Button>
            )}
            <Button
              size="sm"
              onClick={() => inputValue.trim() && sendMessage('text', inputValue)}
              disabled={!inputValue.trim()}
              className="bg-linear-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
