import { Phone, PhoneOff, Mic, MicOff } from 'lucide-react';
import { Button } from '../../../components/ui/button'; // Adjust your import path
import { motion, AnimatePresence } from 'framer-motion';
import { useState, RefObject } from 'react';

type AudioCallModalProps = {
  isOpen: boolean;
  status: 'incoming' | 'calling' | 'connected' | 'idle';
  partnerName: string;
  onAnswer: () => void;
  onHangup: () => void;
  // We pass refs to the hidden video elements that actually play the audio
  localAudioRef: RefObject<HTMLVideoElement>;
  remoteAudioRef: RefObject<HTMLVideoElement>;
};

export function AudioCallModal({ 
  isOpen, 
  status, 
  partnerName, 
  onAnswer, 
  onHangup,
  localAudioRef,
  remoteAudioRef
}: AudioCallModalProps) {
  const [muted, setMuted] = useState(false);

  const toggleMute = () => {
    if (localAudioRef.current && localAudioRef.current.srcObject) {
      const stream = localAudioRef.current.srcObject as MediaStream;
      stream.getAudioTracks().forEach(track => {
        track.enabled = !track.enabled;
      });
      setMuted(!muted);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm"
        >
          {/* Hidden Audio Elements (We use video tags for WebRTC audio streams) */}
          <video ref={localAudioRef} autoPlay muted className="hidden" />
          <video ref={remoteAudioRef} autoPlay className="hidden" />
          
          <motion.div 
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            className="bg-background w-full max-w-sm rounded-3xl p-8 flex flex-col items-center gap-8 shadow-2xl border border-white/10"
          >
            {/* Avatar / Status */}
            <div className="relative mt-4">
               {(status === 'calling' || status === 'incoming') && (
                 <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
               )}
               <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-3xl text-white font-bold relative z-10 shadow-lg">
                 {partnerName.charAt(0)}
               </div>
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-2xl font-bold">{partnerName}</h3>
              <p className="text-muted-foreground font-medium">
                {status === 'incoming' && <span className="text-blue-500 animate-pulse">Incoming Audio Call...</span>}
                {status === 'calling' && <span className="text-muted-foreground animate-pulse">Calling...</span>}
                {status === 'connected' && <span className="text-green-500">Connected • 00:00</span>}
              </p>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-6 pb-4">
              {status === 'incoming' ? (
                <>
                  <Button 
                    size="icon" 
                    className="h-16 w-16 rounded-full bg-red-500 hover:bg-red-600 shadow-lg"
                    onClick={onHangup}
                  >
                    <PhoneOff className="w-8 h-8 text-white" />
                  </Button>
                  <Button 
                    size="icon" 
                    className="h-16 w-16 rounded-full bg-green-500 hover:bg-green-600 shadow-lg animate-bounce"
                    onClick={onAnswer}
                  >
                    <Phone className="w-8 h-8 text-white" />
                  </Button>
                </>
              ) : (
                <>
                  <Button 
                    variant="outline"
                    size="icon" 
                    className={`h-14 w-14 rounded-full border-2 ${muted ? 'bg-muted text-destructive' : ''}`}
                    onClick={toggleMute}
                  >
                    {muted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                  </Button>
                  <Button 
                    size="icon" 
                    className="h-16 w-16 rounded-full bg-red-500 hover:bg-red-600 shadow-lg"
                    onClick={onHangup}
                  >
                    <PhoneOff className="w-8 h-8 text-white" />
                  </Button>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}