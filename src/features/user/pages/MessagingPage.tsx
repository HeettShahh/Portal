import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Send,
  Image as ImageIcon,
  Package,
  Phone,
  Archive,
  Trash2,
  MessageSquare,
  Clock,
  CheckCheck,
  Zap,
} from 'lucide-react';

// UI Components
import { Button } from '../../../components/ui/button';
import { Card, CardContent } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Textarea } from '../../../components/ui/textarea';
import { ScrollArea } from '../../../components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../../../components/ui/dialog';
import { auth } from '../../../firebaseConfig';

// Hooks and Logic
// Ensure 'Conversation' is imported correctly
import { useMessaging, type Conversation, type Message, quickReplies } from '../../shared/hooks/useMessaging';
import { AudioCallModal } from '../../shared/components/AudioCallModal';

type MessagingPageProps = {
  onBack: () => void;
};

export function MessagingPage({ onBack }: MessagingPageProps) {
  const location = useLocation();
  const initialOrderId = location.state?.orderId;
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // --- Local State ---
  const [selectedConversation, setSelectedConversation] = useState<string | null>(initialOrderId || null);
  const [messageInput, setMessageInput] = useState('');
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const [showImageDialog, setShowImageDialog] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  
  const userId = auth.currentUser?.uid;
  const userName = auth.currentUser?.displayName || "Customer";

  // --- Initialize Hook ---
  const {
    messages, 
    conversations,
    sendMessage,
    isChatLocked,
    currentOrderStatus,
    markConversationAsRead,
    getTotalUnreadCount,
    getActiveConversations,
    getCompletedConversations,
    archiveConversation,
    deleteConversation,
    callStatus,
    startCall,
    answerCall,
    leaveCall,
    audioRefs
  } = useMessaging('user', selectedConversation, userId, userName);

  // --- Derived Data ---
  const unreadCount = getTotalUnreadCount();
  const activeConversations = getActiveConversations();
  const completedConversations = getCompletedConversations();

  const filteredConversations =
    filter === 'active'
      ? activeConversations
      : filter === 'completed'
      ? completedConversations
      : conversations;

  // Find the selected conversation object safely
  const currentConversation = conversations.find((c) => c.id === selectedConversation) || (selectedConversation ? {
    id: selectedConversation,
    orderId: selectedConversation,
    name: 'Driver', // Placeholder
    trackingNumber: 'Loading...', 
    status: 'accepted',
    orderStatus: 'Active',
    lastMessage: '',
    lastMessageTime: '',
    unreadCount: 0,
    isFromSchedule: false
  } as Conversation : null);

  // Communication is ONLY allowed if chat is NOT locked
  const canCommunicate = !isChatLocked;

  // --- Effects ---
  useEffect(() => {
    if (selectedConversation) {
      markConversationAsRead(selectedConversation);
    }
  }, [selectedConversation, messages.length]);

  // Handle incoming navigation state (e.g. from Tracking Page)
  useEffect(() => {
    if (initialOrderId) {
      setSelectedConversation(initialOrderId);
    }
  }, [initialOrderId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = () => {
    // 🔒 Lock Check
    if (!messageInput.trim() || !selectedConversation || !canCommunicate) return;

    sendMessage(messageInput.trim());
    setMessageInput('');
    setShowQuickReplies(false);
  };

  const handleQuickReply = (text: string) => {
    if (!selectedConversation || !canCommunicate) return;
    sendMessage(text);
    setShowQuickReplies(false);
    scrollToBottom();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleArchive = () => {
    if (selectedConversation) {
      archiveConversation(selectedConversation);
      toast.success('Conversation archived');
      setSelectedConversation(null);
    }
  };

  const handleDelete = () => {
    if (selectedConversation) {
      deleteConversation(selectedConversation);
      toast.success('Conversation deleted');
      setSelectedConversation(null);
    }
  };

  // --- Reusable List Item ---
  const ConversationItem = ({ conversation }: { conversation: Conversation }) => (
    <motion.div
      key={conversation.id}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      whileHover={{ scale: 1.02 }}
    >
      <Card
        className={`cursor-pointer transition-all ${
          selectedConversation === conversation.id
            ? 'border-primary shadow-md bg-primary/5'
            : 'hover:border-muted-foreground/50'
        } ${
          conversation.unreadCount > 0 ? 'bg-blue-50/50 dark:bg-blue-950/20' : ''
        }`}
        onClick={() => setSelectedConversation(conversation.id)}
      >
        <CardContent className="p-3">
          <div className="flex gap-3">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              {conversation.driverPhoto ? (
                <img
                  src={conversation.driverPhoto}
                  alt={conversation.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
              ) : (
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white ${
                    conversation.status === 'delivered' || conversation.status === 'completed' 
                    ? 'bg-slate-400' 
                    : 'bg-gradient-to-br from-blue-600 to-purple-600'
                }`}>
                  {conversation.name.charAt(0)}
                </div>
              )}
              {/* Online/Active Indicator (Green dot if not delivered) */}
              {(conversation.status === 'accepted' || conversation.status === 'picked-up') && (
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
              )}
            </div>
            
            {/* Details */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm truncate font-medium">{conversation.name}</p>
                {conversation.unreadCount > 0 && (
                  <Badge
                    variant="destructive"
                    className="h-5 min-w-5 p-0 flex items-center justify-center text-xs"
                  >
                    {conversation.unreadCount}
                  </Badge>
                )}
              </div>
              
              <div className="flex items-center gap-2 mb-1">
                 <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded font-mono text-muted-foreground">
                    {conversation.trackingNumber}
                 </span>
              </div>

              <p className="text-xs text-muted-foreground truncate">
                {conversation.lastMessage || 'Start a conversation'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-background">
      
      {/* 1. Audio Call Modal */}
      <AudioCallModal 
        isOpen={callStatus !== 'idle'}
        status={callStatus}
        partnerName={currentConversation?.name || "Driver"}
        onAnswer={answerCall}
        onHangup={leaveCall}
        localAudioRef={audioRefs.localAudioRef}
        remoteAudioRef={audioRefs.remoteAudioRef}
      />

      {/* 2. Header */}
      <motion.nav
        className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-40"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={onBack}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div className="flex items-center gap-2">
                <h1 className="text-xl">Messages</h1>
                {unreadCount > 0 && (
                  <Badge variant="destructive" className="rounded-full">
                    {unreadCount}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* 3. Main Content Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid md:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
          
          {/* --- LEFT COLUMN: Conversations List --- */}
          <Card className="md:col-span-1 border-none shadow-sm">
            <CardContent className="p-4 h-full flex flex-col">
              {/* Filter Tabs */}
              <div className="flex gap-2 mb-4">
                <Button
                  variant={filter === 'all' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilter('all')}
                  className="flex-1"
                >
                  All
                </Button>
                <Button
                  variant={filter === 'active' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilter('active')}
                  className="flex-1"
                >
                  Active ({activeConversations.length})
                </Button>
                <Button
                  variant={filter === 'completed' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilter('completed')}
                  className="flex-1"
                >
                  History
                </Button>
              </div>

              {/* List Area */}
              <ScrollArea className="flex-1 -mr-3 pr-3">
                <div className="space-y-2">
                  {filteredConversations.length === 0 ? (
                    <div className="text-center py-12">
                      <MessageSquare className="w-16 h-16 mx-auto mb-4 text-muted-foreground/30" />
                      <p className="text-muted-foreground text-sm">No conversations found</p>
                    </div>
                  ) : (
                    filteredConversations.map((conversation) => (
                       <ConversationItem key={conversation.id} conversation={conversation} />
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* --- RIGHT COLUMN: Chat Area --- */}
          <Card className="md:col-span-2 flex flex-col border-none shadow-sm overflow-hidden">
            {selectedConversation && currentConversation ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b bg-muted/20">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {/* Avatar */}
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white ${
                           isChatLocked ? 'bg-slate-400' : 'bg-gradient-to-br from-blue-600 to-purple-600'
                      }`}>
                          {currentConversation.name.charAt(0)}
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium">{currentConversation.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] bg-background border px-1.5 rounded font-mono text-muted-foreground">
                                {currentConversation.trackingNumber}
                            </span>
                            <Badge variant={isChatLocked ? "secondary" : "default"} className="text-[10px] h-5">
                                {currentOrderStatus}
                            </Badge>
                        </div>
                      </div>
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      {/* Only show call button if NOT locked */}
                      {canCommunicate && (
                        <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={startCall}
                            className="rounded-full"
                        >
                            <Phone className="w-4 h-4" />
                        </Button>
                      )}
                      
                      {/* Archive/Delete for completed chats */}
                      {(isChatLocked) && (
                        <>
                          <Button variant="ghost" size="sm" onClick={handleArchive}>
                            <Archive className="w-4 h-4 text-muted-foreground" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleDelete}
                            className="text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Messages Feed */}
                <ScrollArea className="flex-1 p-4 bg-background">
                  <div className="space-y-4">
                    <AnimatePresence>
                      {messages.map((message: Message, index: number) => (
                        <motion.div
                          key={message.id || index}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className={`flex ${
                            message.sender === 'user' ? 'justify-end' : message.sender === 'system' ? 'justify-center' : 'justify-start'
                          }`}
                        >
                          {/* System Message */}
                          {message.type === 'system' ? (
                            <div className="flex items-center gap-2 text-[10px] text-muted-foreground bg-muted/50 px-3 py-1 rounded-full border border-border">
                              <Clock className="w-3 h-3" />
                              <span>{message.content}</span>
                            </div>
                          ) : (
                            /* User/Driver Message */
                            <div
                              className={`max-w-[75%] ${
                                message.sender === 'user' ? 'items-end' : 'items-start'
                              } flex flex-col gap-1`}
                            >
                              <div
                                className={`rounded-2xl px-4 py-2 text-sm shadow-sm ${
                                  message.sender === 'user'
                                    ? 'bg-primary text-primary-foreground rounded-tr-none'
                                    : 'bg-muted border border-border rounded-tl-none'
                                }`}
                              >
                                {message.imageUrl ? (
                                  <img
                                    src={message.imageUrl}
                                    alt="Shared image"
                                    className="rounded-lg max-w-sm"
                                  />
                                ) : (
                                  <p>{message.content}</p>
                                )}
                              </div>
                              <div className="flex items-center gap-1 px-1">
                                <p className="text-[10px] text-muted-foreground">
                                  {new Date(message.timestamp).toLocaleTimeString('en-US', {
                                    hour: 'numeric',
                                    minute: '2-digit',
                                  })}
                                </p>
                                {message.sender === 'user' && message.read && (
                                  <CheckCheck className="w-3 h-3 text-primary" />
                                )}
                              </div>
                            </div>
                          )}
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>

                {/* Quick Replies Panel */}
                <AnimatePresence>
                  {showQuickReplies && canCommunicate && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      className="p-3 border-t bg-muted/20"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Zap className="w-3.5 h-3.5 text-primary" />
                        <p className="text-xs font-medium text-muted-foreground">Quick Replies</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {quickReplies.map((reply: {id: string, text: string}) => (
                          <Button
                            key={reply.id}
                            variant="outline"
                            size="sm"
                            onClick={() => handleQuickReply(reply.text)}
                            className="text-xs bg-background h-7"
                          >
                            {reply.text}
                          </Button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Input Area (Logic Locked if Complete) */}
                {canCommunicate ? (
                  <div className="p-4 border-t bg-background">
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setShowQuickReplies(!showQuickReplies)}
                        className={showQuickReplies ? 'bg-primary/10 text-primary' : 'text-muted-foreground'}
                      >
                        <Zap className="w-5 h-5" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setShowImageDialog(true)} className="text-muted-foreground">
                        <ImageIcon className="w-5 h-5" />
                      </Button>
                      <Textarea
                        placeholder="Type your message..."
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        onKeyDown={handleKeyPress}
                        className="flex-1 min-h-[44px] max-h-[100px] py-3 resize-none"
                        rows={1}
                      />
                      <Button onClick={handleSendMessage} disabled={!messageInput.trim()}>
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  // LOCKED STATE UI
                  <div className="p-6 border-t bg-muted/30 text-center">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-2">
                        <CheckCheck className="w-5 h-5 text-green-600" />
                    </div>
                    <h3 className="font-semibold text-sm">Delivery Completed</h3>
                    <p className="text-xs text-muted-foreground max-w-xs mx-auto mt-1">
                      This conversation has been archived. You can view the history, but new messages cannot be sent.
                    </p>
                  </div>
                )}
              </>
            ) : (
              // Empty State (No Conversation Selected)
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                      <MessageSquare className="w-10 h-10 text-muted-foreground/40" />
                  </div>
                  <p className="text-lg font-semibold mb-2">Select a conversation</p>
                  <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                    Choose a conversation from the list to start chatting with your driver.
                  </p>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Image Share Dialog (Placeholder) */}
      <Dialog open={showImageDialog} onOpenChange={setShowImageDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share Image</DialogTitle>
            <DialogDescription>Image sharing feature coming soon</DialogDescription>
          </DialogHeader>
          <div className="text-center py-8">
            <ImageIcon className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">
              Image upload and sharing will be available in the next update
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}