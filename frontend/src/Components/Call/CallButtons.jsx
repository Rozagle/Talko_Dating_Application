import { Phone, Video } from "lucide-react";
import toast from "react-hot-toast";

export const CallButtons = ({ videoClient, channel, currentUserId, authUser, navigate }) => {
  const handleStartCall = async (isVideo) => {
    if (!videoClient) return toast.error("Waiting for connection...");

    const uniqueCallId = `call_${Date.now()}`;
    const members = Object.values(channel.state.members || {})
      .filter(m => m.user.id !== currentUserId)
      .map(m => ({ user_id: String(m.user.id) }));

    if (members.length === 0) return toast.error("User not found.");

    try {
      const call = videoClient.call("default", uniqueCallId);
      
      await call.getOrCreate({
        ring: true,
        data: {
          members,
          custom: { 
            description: isVideo ? "Video Call" : "Audio Call",
            callerName: authUser?.fullname || "User",
            isVideoCall: isVideo,
            channelId: channel.id
          }
        },
      });
      
      const targetUser = Object.values(channel.state.members).find(m => m.user.id !== currentUserId)?.user;
      
      navigate(`/call/${uniqueCallId}`, { 
        state: { 
          isVideoCall: isVideo, 
          targetUser, 
          channelId: channel.id 
        } 
      });
      
    } catch (error) { 
      toast.error("Failed to start call."); 
    }
  };

  return (
    <div className="flex gap-1.5 md:gap-2 items-center">
      
      <button 
        onClick={() => handleStartCall(false)} 
        className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center bg-gray-50 hover:bg-[#1D9BF0]/10 border border-gray-100 hover:border-[#1D9BF0]/30 rounded-full transition-all text-gray-500 hover:text-[#1D9BF0] active:scale-95 shadow-sm"
        title="Voice Call"
      >
        <Phone className="w-4 h-4 md:w-[18px] md:h-[18px]" strokeWidth={2.5} />
      </button>

      <button 
        onClick={() => handleStartCall(true)} 
        className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center bg-gray-50 hover:bg-[#1D9BF0]/10 border border-gray-100 hover:border-[#1D9BF0]/30 rounded-full transition-all text-gray-500 hover:text-[#1D9BF0] active:scale-95 shadow-sm"
        title="Video Call"
      >
        <Video className="w-[18px] h-[18px] md:w-5 md:h-5" strokeWidth={2.5} />
      </button>
    </div>
  );
};