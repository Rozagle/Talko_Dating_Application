import { useEffect, useRef, useState } from 'react';
import { useCalls } from '@stream-io/video-react-sdk';
import { useNavigate } from 'react-router-dom';
import { Loader2, PhoneForwarded } from 'lucide-react';
import toast from 'react-hot-toast';
import { useChatClient } from '../../Hooks/useChatClient';

const IncomingCallListener = () => {
  const calls = useCalls();
  const navigate = useNavigate();
  const audioRef = useRef(null);
  const [isAccepting, setIsAccepting] = useState(false);
  const { client: chatClient } = useChatClient(); 

  const incomingCall = calls.find((call) => call.isCreatedByMe === false && call.state.callingState === 'ringing');

  useEffect(() => {
    if (incomingCall) {
        const audio = new Audio("https://cdn.pixabay.com/audio/2022/03/15/audio_7368817551.mp3"); 
        audio.loop = true;
        audio.play().catch(e => console.log("Otomatik oynatma engellendi:", e));
        audioRef.current = audio;
    } else {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
        }
    }
    return () => { if (audioRef.current) audioRef.current.pause(); };
  }, [incomingCall]);

  if (!incomingCall) return null;

  const isVideoCall = incomingCall.state.custom?.isVideoCall ?? true; 

  const handleAccept = async () => {
    setIsAccepting(true);
    try {
      await incomingCall.accept();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0; 
        audioRef.current = null;
      }
      navigate(`/call/${incomingCall.id}`, {
          state: {
              isVideoCall: isVideoCall, 
              targetUser: {
                  name: incomingCall.state.createdBy.name,
                  image: incomingCall.state.createdBy.image,
              },
              channelId: incomingCall.state.custom?.channelId 
          }
      }); 
    } catch (err) {
      console.error("Accept error:", err);
      toast.error("Failed to connect.");
    } finally {
      setIsAccepting(false);
    }
  };

  const handleReject = async () => {
    try {
      await incomingCall.leave({ reject: true });
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current = null;
      }
      
      const channelId = incomingCall.state.custom?.channelId; 
      if (channelId && chatClient) {
         const channel = chatClient.channel("messaging", channelId);
         await channel.sendMessage({
            text: "Cevapsız Arama",
            custom: {
               type: "call_log",
               callType: isVideoCall ? "video" : "audio",
               status: "rejected",
               duration: 0
            }
         });
      }
    } catch (err) { console.log(err); }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-md p-4 font-sans animate-in fade-in duration-300">
      <div className="bg-white/90 backdrop-blur-2xl p-8 rounded-[3rem] border border-white/20 text-center shadow-[0_30px_70px_-15px_rgba(0,0,0,0.3)] max-w-sm w-full relative overflow-hidden animate-in zoom-in-95">
        
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-[#1D9BF0]/10 blur-[60px] rounded-full pointer-events-none"></div>

        <div className="relative z-10 flex flex-col items-center">
            <div className="relative mb-8">
                <div className="absolute inset-0 bg-[#1D9BF0]/20 rounded-full animate-ping scale-125"></div>
                <div className="absolute inset-0 bg-[#1D9BF0]/10 rounded-full animate-pulse scale-150"></div>
                <img 
                  src={incomingCall.state.createdBy?.image || "https://avatar.iran.liara.run/public"} 
                  className="w-28 h-28 rounded-full mx-auto border-4 border-white shadow-2xl object-cover relative z-10"
                  alt="Caller"
                />
            </div>
            
            <h2 className="text-3xl font-black text-black mb-3 tracking-tight">
              {incomingCall.state.createdBy?.name || "Someone"}
            </h2>
            
            <div className="flex items-center gap-2 px-5 py-2 bg-gray-50/50 rounded-full border border-gray-100 shadow-sm mb-10">
               <PhoneForwarded size={14} className="text-[#1D9BF0] animate-pulse" />
               <p className="text-gray-600 font-bold tracking-widest text-[10px] uppercase">
                 {isVideoCall ? "Incoming Video Call..." : "Incoming Audio Call..."}
               </p>
            </div>
            
            <div className="flex gap-10 justify-center w-full">
                <button onClick={handleReject} disabled={isAccepting} className="w-16 h-16 bg-red-500 hover:bg-red-600 text-white rounded-full transition-all hover:scale-110 shadow-[0_10px_30px_rgba(239,68,68,0.4)] flex items-center justify-center disabled:opacity-50 active:scale-95">
                   <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.42 19.42 0 0 1-3.33-2.67m-2.67-3.34a19.79 19.79 0 0 1-3.07-8.63A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91"/><line x1="23" y1="1" x2="1" y2="23"/></svg>
                </button>
                <button onClick={handleAccept} disabled={isAccepting} className="w-16 h-16 bg-green-500 hover:bg-green-600 text-white rounded-full transition-all hover:scale-110 shadow-[0_10px_30px_rgba(34,197,94,0.4)] flex items-center justify-center disabled:opacity-50 active:scale-95">
                    {isAccepting ? <Loader2 className="animate-spin" size={28} /> : <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2z"/></svg>}
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default IncomingCallListener;