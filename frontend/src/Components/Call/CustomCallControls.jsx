import { useCall, useCallStateHooks } from "@stream-io/video-react-sdk";
import { Mic, MicOff, Video, VideoOff, PhoneOff } from "lucide-react";
import { useChatClient } from "../../Hooks/useChatClient";

export const CustomCallControls = ({ onLeave, callDuration, isVideoCall, channelId, isMissed }) => {
  const call = useCall();
  const { useMicrophoneState, useCameraState } = useCallStateHooks();
  const { isMute: isMicMuted } = useMicrophoneState();
  const { isMute: isCamMuted } = useCameraState();
  const { client: chatClient } = useChatClient(); 

  const handleEndCall = async () => {
    if (channelId && chatClient) {
      try {
        const channel = chatClient.channel("messaging", channelId);
        await channel.sendMessage({
          text: "Arama Kaydı", 
          custom: {
            type: "call_log",
            callType: isVideoCall ? "video" : "audio",
            status: isMissed ? "missed" : "answered",
            duration: callDuration || 0
          }
        });
      } catch (err) { console.error(err); }
    }
    await call.endCall(); 
    onLeave();
  };

  return (
    <div className="flex items-center gap-4 md:gap-6 pointer-events-auto">
      <button onClick={() => call.microphone.toggle()} className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl border ${isMicMuted ? 'bg-[#F91880] text-white border-transparent' : 'bg-white/10 hover:bg-white/20 text-white border-white/20'}`}>
        {isMicMuted ? <MicOff size={22} strokeWidth={2.5} /> : <Mic size={22} strokeWidth={2.5} />}
      </button>
      
      <button onClick={() => call.camera.toggle()} className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl border ${isCamMuted ? 'bg-[#F91880] text-white border-transparent' : 'bg-white/10 hover:bg-white/20 text-white border-white/20'}`}>
        {isCamMuted ? <VideoOff size={22} strokeWidth={2.5} /> : <Video size={22} strokeWidth={2.5} />}
      </button>
      
      <button onClick={handleEndCall} className="w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center transition-all duration-300 bg-red-500 text-white hover:bg-red-600 shadow-[0_0_20px_rgba(239,68,68,0.4)] hover:scale-110">
        <PhoneOff size={22} strokeWidth={2.5} />
      </button>
    </div>
  );
};