import { useEffect, useRef, useState } from 'react';
import SimplePeer, { Instance as PeerInstance } from 'simple-peer';
import io, { Socket } from 'socket.io-client';

// --- TYPES ---
export type Message = {
  id: string;
  room: string;
  sender: 'user' | 'driver' | 'system';
  senderName?: string;
  content: string;
  timestamp: string;
  read: boolean;
  type?: 'text' | 'image' | 'system';
  imageUrl?: string;
};

export type Conversation = {
  id: string; // Matches Order ID
  orderId: string;
  trackingNumber: string;
  name: string;
  driverPhoto?: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;

  // Status Logic
  status: 'accepted' | 'picked-up' | 'in_progress' | 'picked_up' |'delivered' | 'completed';
  orderStatus?: string;

  // Schedule Logic
  isFromSchedule: boolean;
  scheduledDate?: string;
  scheduledTime?: string;
};

export const quickReplies = [
  { id: '1', text: "I'm on my way" },
  { id: '2', text: "I've arrived" },
  { id: '3', text: "Where should I leave the package?" },
];

// Initialize Socket outside component to prevent multiple instances
const socket: Socket = io({ 
  path: '/socket.io',
  autoConnect: false, // We handle connection manually
  transports: ['websocket'], 
});

export function useMessaging(
  currentUserRole: 'user' | 'driver', 
  activeConversationId: string | null, 
  userId?: string,
  userName?: string
) {

  // --- 1. STATE ---
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isConnected, setIsConnected] = useState(socket.connected);

  // Lock & Status State
  const [isChatLocked, setIsChatLocked] = useState(false);
  const [currentOrderStatus, setCurrentOrderStatus] = useState<string>('accepted');

  // Call State
  const [callStatus, setCallStatus] = useState<'idle' | 'calling' | 'incoming' | 'connected'>('idle');
  const [callerSignal, setCallerSignal] = useState<any>();
  
  // Refs (Crucial for stability)
  // We use a Ref for activeConversationId so we don't have to rebuild listeners when it changes
  const activeConversationIdRef = useRef(activeConversationId);
  const localAudioRef = useRef<HTMLVideoElement>(null);
  const remoteAudioRef = useRef<HTMLVideoElement>(null);
  const connectionRef = useRef<PeerInstance>();

  // Update ref when prop changes
  useEffect(() => {
    activeConversationIdRef.current = activeConversationId;
  }, [activeConversationId]);

  const formatStatus = (status: string) => {
    if (!status) return 'Active';
    // Fix inconsistencies like "picked_up" vs "picked-up"
    return status.replace(/_/g, '-').replace(/-/g, ' '); 
  };

  // --- 2. INSTANT STATUS SYNC & LOCK LOGIC ---
  useEffect(() => {
    if (!activeConversationId) return;

    const currentChat = conversations.find(c => c.id === activeConversationId);

    if (currentChat) {
        // Priority: orderStatus (Driver view) -> status (Conversation view)
        const rawStatus = currentChat.orderStatus || currentChat.status || 'accepted';
        
        setCurrentOrderStatus(formatStatus(rawStatus));

        // 🛑 STRICT LOCK LOGIC based on your flow
        // Locked ONLY if 'delivered' or 'completed'
        const isFinished = 
            rawStatus === 'delivered' || 
            rawStatus === 'completed';

        setIsChatLocked(isFinished);
    }
  }, [activeConversationId, conversations]);


  // --- 3. SOCKET LISTENERS & CONNECTION ---
  useEffect(() => {
    if (!socket.connected) {
        socket.connect();
    }

    const onConnect = () => {
      console.log("🟢 Socket Connected");
      setIsConnected(true);
      // Fetch list immediately upon connection if we know the user
      if (userId) {
        socket.emit("get_conversations", { role: currentUserRole, userId });
      }
    };

    const onDisconnect = () => {
      console.log("🔴 Socket Disconnected");
      setIsConnected(false);
    };

    // A. Message Handler
    const handleReceiveMessage = (data: Message) => {
      // Only add message to state if it belongs to the active window
      if (activeConversationId && data.room === activeConversationId) {
        setMessages((prev) => {
          if (prev.some(m => m.id === data.id)) return prev;
          return [...prev, data];
        });
      }
      // Refresh the sidebar list (unread counts, last message)
      if (userId) socket.emit("get_conversations", { role: currentUserRole, userId: userId });
    };

    // B. History Handler
    const handleLoadHistory = (history: Message[]) => {
      setMessages(history);
    };

    // C. Status Updates (Real-time Locking)
    const handleStatusUpdate = (status: string) => {
      console.log(`📡 Socket Status Update: ${status}`);
      
      setCurrentOrderStatus(status);

      // Update Lock State immediately
      const isFinished = status === 'delivered' || status === 'completed';
      setIsChatLocked(isFinished);

      // Update the specific conversation in the list so the sidebar updates too
      setConversations(prev => prev.map(c => 
          c.id === activeConversationId ? { ...c, status: status as any } : c
      ));
    };

    // D. List Updates
    const handleUpdateList = (list: Conversation[]) => {
        setConversations(list);
    };

    // E. Refresh Trigger
    const handleRefresh = () => {
      if (userId) socket.emit("get_conversations", { role: currentUserRole, userId: userId });
    };

    // F. Call Listeners
    const handleCallIncoming = (data: any) => {
       // Only allow calls if valid room and NOT locked
       if(data.room === activeConversationId && !isChatLocked) {
         setCallStatus('incoming');
         setCallerSignal(data.signal);
       }
    };

    const handleCallEnded = () => {
        setCallStatus('idle');
        connectionRef.current?.destroy();
        window.location.reload(); 
    };

    // Attach Listeners
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on("receive_message", handleReceiveMessage);
    socket.on("load_chat_history", handleLoadHistory);
    socket.on("status_update", handleStatusUpdate);
    socket.on("update_conversations_list", handleUpdateList);
    socket.on("refresh_conversations", handleRefresh);
    socket.on("call_incoming", handleCallIncoming);
    socket.on("call_ended", handleCallEnded);

    // Initial Fetch (if already connected)
    if (socket.connected && userId) {
        socket.emit("get_conversations", { role: currentUserRole, userId });
    }

    // Cleanup
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off("receive_message", handleReceiveMessage);
      socket.off("load_chat_history", handleLoadHistory);
      socket.off("status_update", handleStatusUpdate);
      socket.off("update_conversations_list", handleUpdateList);
      socket.off("refresh_conversations", handleRefresh);
      socket.off("call_incoming", handleCallIncoming);
      socket.off("call_ended", handleCallEnded);
    };
  }, [currentUserRole, activeConversationId, userId, isChatLocked]);


  // --- 4. JOIN/LEAVE ROOM LOGIC ---
  // Separated so it doesn't rebuild the listeners above
  useEffect(() => {
    // Only attempt to join if we are connected AND have an ID
    if (activeConversationId && isConnected) {
      console.log(`🔌 Joining Chat: ${activeConversationId}`);
      setMessages([]); // Clear old messages
      socket.emit("join_chat", activeConversationId);
    }

    return () => {
      if (activeConversationId && isConnected) {
        console.log(`🔌 Leaving Chat: ${activeConversationId}`);
        socket.emit("leave_chat", activeConversationId);
      }
    };
  }, [activeConversationId, isConnected]); // Re-run if ID changes OR connection is restored


  // --- 5. ACTIONS ---

  const sendMessage = (text: string) => {
    // 🛑 BLOCK IF LOCKED
    if (!activeConversationId || isChatLocked || !userId) {
        console.warn("Cannot send message: Chat is locked or invalid.");
        return;
    }

    const msgData = {
      id: Date.now().toString(),
      room: activeConversationId,
      sender: currentUserRole,
      senderId: userId, // REQUIRED
      senderName: userName || currentUserRole,
      content: text,
      timestamp: new Date().toISOString(),
      read: false,
      type: 'text'
    };

    // Optimistic Update
    setMessages(prev => [...prev, msgData as Message]);
    socket.emit("send_message", msgData);
  };

  const markConversationAsRead = (id?: string) => {
     if(id) socket.emit("mark_read", { room: id, role: currentUserRole });
  };
  
  // Helpers
  const archiveConversation = (id?: string) => console.log("Archiving:", id);
  const deleteConversation = (id: string) => setConversations(prev => prev.filter(c => c.id !== id));

  const getTotalUnreadCount = () => conversations.reduce((acc, c) => acc + c.unreadCount, 0);

  // --- Filter Helpers ---
  // Active = Not Delivered AND Not Completed
  const getActiveConversations = () => conversations.filter(c => c.status !== 'delivered' && c.status !== 'completed');
  // Completed = Delivered OR Completed
  const getCompletedConversations = () => conversations.filter(c => c.status === 'delivered' || c.status === 'completed');

  // --- 6. CALL LOGIC ---
  const startCall = () => {
    if(!activeConversationId || isChatLocked) return;
    setCallStatus('calling');
    navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
      const peer = new SimplePeer({ initiator: true, trickle: false, stream });
      peer.on("signal", (data) => {
        socket.emit("call_user", { room: activeConversationId, signalData: data, from: currentUserRole });
      });
      peer.on("stream", (remoteStream) => { 
        if(remoteAudioRef.current) remoteAudioRef.current.srcObject = remoteStream; 
      });
      socket.on("call_accepted", (signal) => { 
        setCallStatus('connected'); 
        peer.signal(signal); 
      });
      connectionRef.current = peer;
    });
  };

  const answerCall = () => {
    setCallStatus('connected');
    navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
      const peer = new SimplePeer({ initiator: false, trickle: false, stream });
      peer.on("signal", (data) => {
        socket.emit("answer_call", { signal: data, room: activeConversationId });
      });
      peer.on("stream", (remoteStream) => { 
        if(remoteAudioRef.current) remoteAudioRef.current.srcObject = remoteStream; 
      });
      peer.signal(callerSignal);
      connectionRef.current = peer;
    });
  };

  const leaveCall = () => {
    setCallStatus('idle');
    connectionRef.current?.destroy();
    if(activeConversationId) socket.emit("end_call", { room: activeConversationId });
    window.location.reload(); 
  };

  return {
    messages,
    conversations,
    sendMessage,
    isConnected,
    isChatLocked,       // UI uses this to hide input
    currentOrderStatus, // UI uses this for Badge text
    
    markConversationAsRead,
    archiveConversation,
    deleteConversation,
    
    getTotalUnreadCount,
    getActiveConversations,
    getCompletedConversations,
    
    callStatus,
    startCall,
    answerCall,
    leaveCall,
    audioRefs: { localAudioRef, remoteAudioRef }
  };
}