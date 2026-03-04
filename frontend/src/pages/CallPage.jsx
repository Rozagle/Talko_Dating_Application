import { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { StreamCall, useStreamVideoClient, useCallStateHooks, CallingState, useCall } from "@stream-io/video-react-sdk";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";

import { useAuthUser } from "../Hooks/useAuthUser";
import { useChatClient } from "../Hooks/useChatClient"; 
import { CallDuration } from "../Components/Call/CallDuration";
import { CustomVideoGrid } from "../Components/Call/CustomVideoGrid";
import { CustomCallControls } from "../Components/Call/CustomCallControls";

const StreamThemeOverrides = () => (
  <style>{`
    .str-video__participant-details { display: none !important; }
    .str-video__menu-container { display: none !important; }
  `}</style>
);

export default function CallPage() {
  const { callId } = useParams();
  const { state } = useLocation(); 
  const navigate = useNavigate();
  const client = useStreamVideoClient();
  const { authUser } = useAuthUser();
  const [call, setCall] = useState(null);

  const initialIsVideoCall = state?.isVideoCall ?? true; 

  useEffect(() => {
    if (!client || !callId || !authUser || call) return;

    const joinCall = async () => {
      const callInstance = client.call("default", callId);
      try {
        await callInstance.join({ create: true });
        if (initialIsVideoCall) {
            await callInstance.camera.enable().catch(() => {});
            await callInstance.microphone.enable().catch(() => {});
        } else {
            await callInstance.camera.disable();
            await callInstance.microphone.enable().catch(() => {});
        }
        setCall(callInstance);
        
        const handleCallEnded = () => { navigate('/'); };
        callInstance.on('call.ended', handleCallEnded);
        callInstance.on('call.rejected', handleCallEnded); 
        
        return () => {
            callInstance.off('call.ended', handleCallEnded);
            callInstance.off('call.rejected', handleCallEnded);
            callInstance.leave().catch(() => {}); 
        };
      } catch (error) {
        toast.error("Connection failed.");
        navigate('/');
      }
    };
    joinCall();
  }, [client, callId, authUser]); 

  if (!call) return (
    <div className="h-screen bg-[#F7F9F9] flex flex-col items-center justify-center gap-6 font-sans overflow-hidden">
      <div className="relative flex items-center justify-center">
        <div className="absolute w-32 h-32 bg-[#1D9BF0]/10 rounded-full animate-ping"></div>
        <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center border border-gray-100 shadow-xl z-10">
          <Loader2 className="animate-spin w-10 h-10 text-[#1D9BF0]" strokeWidth={3}/>
        </div>
      </div>
      <p className="text-gray-400 font-black tracking-widest uppercase text-xs animate-pulse">Establishing Secure Connection...</p>
    </div>
  );

  return (
    <StreamCall call={call}>
        <StreamThemeOverrides />
        <CallUI 
            passedTargetUser={state?.targetUser} 
            currentUserId={authUser?._id} 
            navigate={navigate} 
            channelId={state?.channelId} 
        />
    </StreamCall>
  );
}

const CallUI = ({ passedTargetUser, currentUserId, navigate, channelId }) => {
  const { useCallCallingState, useParticipants, useCameraState } = useCallStateHooks();
  const callingState = useCallCallingState();
  const participants = useParticipants(); 
  const { isMute: isCameraMute } = useCameraState(); 
  
  const call = useCall(); 
  const { client: chatClient } = useChatClient(); 
  
  const hasVideo = !isCameraMute || participants.some(p => p.hasVideo); 
  const [hasConnectedOnce, setHasConnectedOnce] = useState(false);
  const [callDurationInSeconds, setCallDurationInSeconds] = useState(0);

  const isJoined = callingState === CallingState.JOINED;
  const isWaitingForAnswer = participants.length < 2;

  useEffect(() => {
    if (isJoined && participants.length >= 2) setHasConnectedOnce(true);
  }, [isJoined, participants.length]);

  useEffect(() => {
    if (isJoined && !hasConnectedOnce && isWaitingForAnswer) {
      const timeout = setTimeout(async () => {
        if (channelId && chatClient) {
          try {
            const channel = chatClient.channel("messaging", channelId);
            await channel.sendMessage({
              text: "Arama Kaydı", 
              custom: { type: "call_log", callType: hasVideo ? "video" : "audio", status: "missed", duration: 0 }
            });
          } catch (err) { console.error(err); }
        }
        if (call) await call.endCall().catch(() => {});
        navigate('/');
      }, 60000); 
      return () => clearTimeout(timeout);
    }
  }, [isJoined, hasConnectedOnce, isWaitingForAnswer, navigate, call, channelId, chatClient, hasVideo]);

  useEffect(() => {
    if (isJoined && hasConnectedOnce && isWaitingForAnswer) {
      const timeout = setTimeout(() => { navigate('/'); }, 3000); 
      return () => clearTimeout(timeout);
    }
  }, [isWaitingForAnswer, hasConnectedOnce, isJoined, navigate]);

  const targetUserDisplay = useMemo(() => {
    if (passedTargetUser) return passedTargetUser;
    const other = participants.find(p => p.userId !== currentUserId);
    return other ? { name: other.name, image: other.image } : { name: "User", image: null };
  }, [passedTargetUser, participants, currentUserId]);

  const showVideoGrid = isJoined && hasVideo && !isWaitingForAnswer;
  
  const getAvatarFallback = (name) => `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'User')}&background=random&color=fff&size=128`;

  return (
    <div className="h-screen w-full bg-[#F7F9F9] flex flex-col relative overflow-hidden font-sans">
      
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full pointer-events-none opacity-40">
        <div className="absolute w-[500px] h-[500px] bg-[#1D9BF0]/20 blur-[120px] rounded-full -top-40 -left-40"></div>
        <div className="absolute w-[500px] h-[500px] bg-[#F91880]/10 blur-[120px] rounded-full -bottom-40 -right-40"></div>
      </div>

      {showVideoGrid && (
        <div className="absolute inset-0 z-0 flex flex-col items-center justify-center bg-black pb-[120px] lg:pb-0">
            <CustomVideoGrid />
        </div>
      )}

      {(!showVideoGrid) && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center">
            <div className="relative z-20 flex flex-col items-center animate-in fade-in slide-in-from-bottom-8 duration-700">
               <div className={`w-44 h-44 md:w-56 md:h-56 rounded-full p-2 relative transition-all duration-700 bg-white shadow-2xl 
                   ${isWaitingForAnswer ? "ring-4 ring-[#1D9BF0]/20 animate-pulse" : "ring-4 ring-[#1D9BF0]/10"}`}
               >
                   <img 
                       src={targetUserDisplay.image || getAvatarFallback(targetUserDisplay.name)} 
                       className="w-full h-full rounded-full object-cover bg-gray-50 border border-gray-100"
                       alt="Avatar"
                       onError={(e) => { e.target.src = getAvatarFallback(targetUserDisplay.name) }}
                   />
               </div>
               
               <h2 className="text-3xl md:text-5xl font-black mt-10 tracking-tight text-black">
                 {targetUserDisplay.name}
               </h2>
               
               <div className="mt-8 px-10 py-3.5 rounded-3xl shadow-xl border border-white bg-white/80 backdrop-blur-md">
                 {isWaitingForAnswer ? (
                     <p className="font-bold text-sm tracking-[0.3em] uppercase text-[#1D9BF0] animate-pulse">
                       Ringing...
                     </p>
                 ) : (
                     <CallDuration onDurationUpdate={setCallDurationInSeconds} />
                 )}
               </div>
            </div>
          </div>
      )}

      <div className="absolute bottom-10 left-0 right-0 z-50 flex justify-center px-4">
          <div className="bg-black/80 backdrop-blur-2xl border border-white/10 px-6 py-4 md:px-8 md:py-5 rounded-[3rem] shadow-[0_30px_60px_-12px_rgba(0,0,0,0.5)] pointer-events-auto">
             <CustomCallControls 
                onLeave={() => navigate('/')} 
                callDuration={callDurationInSeconds}
                isVideoCall={hasVideo}
                channelId={channelId}
                isMissed={!hasConnectedOnce}
             />
          </div>
      </div>
      
    </div>
  );
};