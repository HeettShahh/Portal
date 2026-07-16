import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { 
  ArrowLeft, 
  Search, 
  Send, 
  Phone, 
  Package, 
  Clock, 
  CheckCheck, 
  MessageSquare,
  Zap,
  Archive,
  Trash2,
  ImageIcon
} from 'lucide-react';

// UI Components
import { Button } from '../../../components/ui/button';
import { Card, CardContent } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { Input } from '../../../components/ui/input';
import { ScrollArea } from '../../../components/ui/scroll-area';
import { Textarea } from '../../../components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../../../components/ui/dialog';
import { auth } from '../../../firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';

// Shared Components
import { AudioCallModal } from '../../shared/components/AudioCallModal';

// Shared Hooks
import { useMessaging, type Message, type Conversation, quickReplies } from '../../shared/hooks/useMessaging';

type DriverMessagingPageProps = {
  onBack: () => void;
};

export function DriverMessagingPage({ onBack }: DriverMessagingPageProps) {
  const location = useLocation();
  const incomingOrderId = location.state?.orderId;
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // --- Local State ---
  const [searchQuery, setSearchQuery] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [selectedConversation, setSelectedConversation] = useState<string | null>(incomingOrderId || null);
  const [showQuickReplies, setShowQuickReplies] = useState(false);
  const [showImageDialog, setShowImageDialog] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  
  // Auth State
  const [userId, setUserId] = useState<string | undefined>(auth.currentUser?.uid);
  const [userName, setUserName] = useState<string>(auth.currentUser?.displayName || "Driver");

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserId(user.uid);
        setUserName(user.displayName || "Driver");
      }
    });
    return () => unsubscribe();
  }, []);

  // --- 1. Initialize Hook ---
  const { 
    messages, 
    conversations, 
    isConnected,
    sendMessage, 
    currentOrderStatus,
    isChatLocked,
    markConversationAsRead,
    getTotalUnreadCount,
    deleteConversation,
    archiveConversation,
    getActiveConversations,
    getCompletedConversations,
    // Call props
    callStatus,
    startCall,
    answerCall,
    leaveCall,
    audioRefs
  } = useMessaging('driver', selectedConversation, userId, userName);

  // --- Derived Data & Filtering ---
  const activeConversationsList = getActiveConversations();
  const completedConversationsList = getCompletedConversations();

  // Safe Conversation Logic
  // If conversations are loaded, find the real one. If not, fallback ONLY if we have an ID.
  const foundConversation = conversations.find(c => c.id === selectedConversation);

  // 1. Filter by Tab
  let visibleConversations = 
    filter === 'active' ? activeConversationsList :
    filter === 'completed' ? completedConversationsList :
    conversations;

  // 2. Filter by Search
  if (searchQuery) {
    visibleConversations = visibleConversations.filter(c => 
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.orderId.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }

  // Ensure active object exists for UI render
  const currentConversation = foundConversation || (selectedConversation ? {
        id: selectedConversation,
        orderId: selectedConversation,
        trackingNumber: "N/A",
        name: 'Loading Customer...', // Improved fallback name
        status: 'accepted',
        lastMessage: '',
        lastMessageTime: '',
        unreadCount: 0,
        isFromSchedule: false
  } as Conversation : null);

  const canCommunicate = !isChatLocked; 
  const currentMessages = messages;

  useEffect(() => {
    if (selectedConversation) {
      markConversationAsRead(selectedConversation);
      scrollToBottom();
    }
  }, [selectedConversation, currentMessages.length]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // --- Handlers ---
  const handleSendMessage = () => {
    if (messageInput.trim() && selectedConversation && canCommunicate) {
      sendMessage(messageInput.trim());
      setMessageInput('');
      setShowQuickReplies(false);
      scrollToBottom();
    }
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

  // --- UI Components ---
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
            ? 'border-blue-600 shadow-md bg-blue-50/50 dark:bg-blue-900/20'
            : 'hover:border-muted-foreground/50'
        } ${conversation.unreadCount > 0 ? 'bg-blue-50/30' : ''}`}
        onClick={() => setSelectedConversation(conversation.id)}
      >
        <CardContent className="p-3">
          <div className="flex gap-3">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white shadow-sm ${
                 conversation.status === 'delivered' || conversation.status === 'completed' 
                 ? 'bg-slate-400' 
                 : 'bg-gradient-to-br from-cyan-500 to-blue-600'
              }`}>
                {conversation.name.charAt(0)}
              </div>
              {/* Online/Active Indicator */}
              {(conversation.status === 'accepted' || conversation.status === 'picked-up' || conversation.status === 'picked_up') && (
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
                 <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded font-mono text-muted-foreground flex items-center gap-1">
                    <Package className="w-3 h-3" /> {conversation.orderId}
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
        partnerName={currentConversation?.name || "Customer"}
        onAnswer={answerCall}
        onHangup={leaveCall}
        localAudioRef={audioRefs.localAudioRef}
        remoteAudioRef={audioRefs.remoteAudioRef}
      />

      {/* 2. Header */}
      <motion.nav 
        className="border-b bg-gradient-to-r from-blue-600 to-cyan-600 text-white sticky top-0 z-40 shadow-md"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
             <div className="flex items-center gap-4">
                <Button 
                  variant="ghost" 
                  onClick={onBack} 
                  className="text-white hover:bg-white/20 hover:text-white"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-semibold">Driver Messages</h1>
                  {getTotalUnreadCount() > 0 && (
                    <Badge className="bg-white text-blue-600 hover:bg-white">
                      {getTotalUnreadCount()}
                    </Badge>
                  )}
                </div>
             </div>
          </div>
        </div>
      </motion.nav>

      {/* 3. Main Content - 3 Column Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-8 py-12">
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
                  Active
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

              {/* Search Bar */}
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search orders..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* List */}
              <ScrollArea className="flex-1 -mx-2 px-2">
                 <div className="space-y-2">
                    {!isConnected && conversations.length === 0 ? (
                       <div className="text-center py-12 text-muted-foreground animate-pulse">
                          Connecting...
                       </div>
                    ) : visibleConversations.length === 0 ? (
                      <div className="text-center py-12">
                        <MessageSquare className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                        <p className="text-muted-foreground text-sm">No conversations found</p>
                      </div>
                   ) : (
                    visibleConversations.map((conv) => (
                       <ConversationItem key={conv.id} conversation={conv} />
                    ))
                   )}
                 </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* --- RIGHT COLUMN: Chat Window --- */}
          <Card className="md:col-span-2 flex flex-col border-none shadow-sm overflow-hidden">
            {currentConversation ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b bg-muted/20 flex justify-between items-center">
                   <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white shadow-sm ${
                          isChatLocked ? 'bg-slate-400' : 'bg-gradient-to-br from-cyan-500 to-blue-600'
                      }`}>
                        {currentConversation.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm">{currentConversation.name}</h3>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                           <span className="text-[10px] bg-background border px-1.5 rounded font-mono text-muted-foreground flex items-center gap-1">
                             <Package className="w-3 h-3" /> {currentConversation.orderId}
                           </span>
                           <Badge variant={isChatLocked ? "secondary" : "default"} className={`text-[10px] h-5 px-1.5 font-normal uppercase ${!isChatLocked ? 'bg-blue-100 text-blue-700 hover:bg-blue-100' : ''}`}>
                             {currentOrderStatus}
                           </Badge>
                        </div>
                      </div>
                   </div>

                   <div className="flex gap-2">
                     {/* Call Button */}
                     {canCommunicate && (
                       <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={startCall} 
                          className={`rounded-full ${callStatus !== 'idle' ? 'bg-green-100 text-green-700 border-green-200' : ''}`}
                       >
                          <Phone className="w-4 h-4 mr-2" /> 
                          {callStatus === 'idle' ? 'Call' : 'In Call'}
                       </Button>
                     )}

                     {/* Archive/Delete for completed chats */}
                     {isChatLocked && (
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

                {/* Messages Feed */}
                <ScrollArea className="flex-1 p-4 bg-slate-50/50 dark:bg-slate-900/50">
                  <div className="space-y-4">
                    <AnimatePresence>
                      {currentMessages.map((message: Message, index) => (
                        <motion.div 
                          key={message.id || index}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`flex ${
                            message.sender === 'driver' ? 'justify-end' : message.sender === 'system' ? 'justify-center' : 'justify-start'
                          }`}
                        >
                          {/* System Message */}
                          {message.type === 'system' ? (
                              <div className="bg-muted/50 px-3 py-1 rounded-full text-[10px] text-muted-foreground flex items-center gap-1.5 border border-border">
                                <Clock className="w-3 h-3" /> {message.content}
                              </div>
                          ) : (
                            /* Normal Message */
                            <div className={`max-w-[75%] flex flex-col gap-1 ${message.sender === 'driver' ? 'items-end' : 'items-start'}`}>
                               <div className={`px-4 py-2 rounded-2xl shadow-sm text-sm ${
                                  message.sender === 'driver' 
                                    ? 'bg-blue-600 text-white rounded-tr-none' 
                                    : 'bg-white dark:bg-slate-800 border rounded-tl-none'
                               }`}>
                                  {message.content}
                               </div>
                               <div className="flex items-center gap-1 px-1">
                                  <span className="text-[10px] text-muted-foreground">
                                    {new Date(message.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                  </span>
                                  {message.sender === 'driver' && message.read && (
                                     <CheckCheck className="w-3 h-3 text-blue-600" />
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
                        <Zap className="w-3.5 h-3.5 text-blue-600" />
                        <p className="text-xs font-medium text-muted-foreground">Quick Replies</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {quickReplies.map((reply: {id: string, text: string}) => (
                          <Button
                            key={reply.id}
                            variant="outline"
                            size="sm"
                            onClick={() => handleQuickReply(reply.text)}
                            className="text-xs h-7 bg-background hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200"
                          >
                            {reply.text}
                          </Button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Input Area */}
                {canCommunicate ? (
                  <div className="p-4 border-t bg-background">
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setShowQuickReplies(!showQuickReplies)}
                        className={showQuickReplies ? 'bg-blue-100 text-blue-600 border-blue-200' : 'text-muted-foreground'}
                      >
                        <Zap className="w-5 h-5" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setShowImageDialog(true)} className="text-muted-foreground">
                        <ImageIcon className="w-5 h-5" />
                      </Button>
                      <Textarea 
                        placeholder="Type a message..." 
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        onKeyDown={handleKeyPress}
                        className="flex-1 min-h-[44px] max-h-[100px] py-3 resize-none"
                        rows={1}
                      />
                      <Button 
                        onClick={handleSendMessage} 
                        disabled={!messageInput.trim()}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  // Locked State
                  <div className="p-6 border-t bg-muted/30 text-center">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-2">
                       <CheckCheck className="w-5 h-5 text-green-600" />
                    </div>
                    <p className="text-sm font-medium">Order Completed</p>
                    <p className="text-xs text-muted-foreground">This chat has been archived.</p>
                  </div>
                )}
              </>
            ) : (
              // Empty State
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                   <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                      <MessageSquare className="w-10 h-10 text-muted-foreground/40" />
                   </div>
                   <h3 className="text-lg font-semibold text-foreground">No Chat Selected</h3>
                   <p className="text-sm max-w-xs mx-auto mt-2">Select a customer from the list to start messaging.</p>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Image Dialog Placeholder */}
      <Dialog open={showImageDialog} onOpenChange={setShowImageDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share Image</DialogTitle>
            <DialogDescription>Feature coming soon</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
}