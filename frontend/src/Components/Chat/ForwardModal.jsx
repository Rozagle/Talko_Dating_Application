import { X, CornerUpRight, Send } from "lucide-react";

export const ForwardModal = ({ isOpen, onClose, onForward, channels, currentUserId, activeChannel }) => {
  if (!isOpen) return null;

  const activeMembers = activeChannel?.state?.members || {};
  const activeOtherUserId = Object.values(activeMembers).find(
    (m) => m.user?.id !== currentUserId
  )?.user?.id;

  const uniqueChannels = [];
  const seenUserIds = new Set();

  if (channels && channels.length > 0) {
    channels.forEach((chan) => {
      const members = chan?.state?.members || {};
      const member = Object.values(members).find((m) => m.user?.id !== currentUserId);
      const otherUserId = member?.user?.id;

      if (otherUserId && otherUserId !== activeOtherUserId && !seenUserIds.has(otherUserId)) {
        seenUserIds.add(otherUserId);
        uniqueChannels.push({ chan, member });
      }
    });
  }

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[200] flex items-center justify-center p-4 font-sans animate-in fade-in duration-200">
      
      <div className="bg-white w-full max-w-[400px] rounded-3xl overflow-hidden shadow-[0_15px_50px_rgba(0,0,0,0.15)] animate-in zoom-in-95 border border-gray-200 flex flex-col max-h-[85vh]">
        
        <div className="px-5 pt-6 pb-4 border-b border-gray-100 flex justify-between items-start bg-white shrink-0">
          <div>
            <h2 className="font-black text-black text-xl tracking-tight mb-1">Forward Message</h2>
            <p className="text-[13px] font-medium text-gray-500">Select a chat to send this message.</p>
          </div>
          <button 
            onClick={onClose} 
            className="w-8 h-8 flex items-center justify-center bg-gray-50 hover:bg-gray-100 text-gray-500 hover:text-black rounded-full transition-colors active:scale-95"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        </div>
              
        <div className="overflow-y-auto p-3 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {uniqueChannels.length === 0 ? (
            
            <div className="py-12 px-6 flex flex-col items-center text-center">
               <div className="w-16 h-16 bg-[#1D9BF0]/10 rounded-full flex items-center justify-center mb-4">
                 <Send size={24} className="text-[#1D9BF0] ml-1" />
               </div>
               <h3 className="text-[16px] font-bold text-black mb-1">No other chats</h3>
               <p className="text-[13px] text-gray-500 font-medium">You don't have any other active conversations to forward this message to.</p>
            </div>

          ) : (
            
            <div className="flex flex-col gap-1.5">
              {uniqueChannels.map(({ chan, member }) => (
                <button
                  key={chan.cid}
                  onClick={() => onForward(chan)}
                  className="w-full flex items-center gap-4 p-3 hover:bg-gray-50 rounded-2xl group transition-all duration-200 active:scale-[0.98] border border-transparent hover:border-gray-200 hover:shadow-sm"
                >
                  <div className="relative shrink-0">
                    <img
                      src={member?.user?.image || "https://avatar.iran.liara.run/public"}
                      className="w-12 h-12 rounded-full object-cover bg-gray-100 border border-gray-200/50 group-hover:border-[#1D9BF0] transition-colors"
                      alt="avatar"
                    />
                    {member?.user?.online && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                    )}
                  </div>

                  <div className="text-left flex-1 min-w-0">
                    <p className="font-bold text-black truncate text-[15px] mb-0.5">
                      {chan.data?.name || member?.user?.name || "Kullanıcı"}
                    </p>
                    <p className="text-[12px] text-gray-400 font-medium truncate group-hover:text-[#1D9BF0] transition-colors">
                      Click to forward
                    </p>
                  </div>

                  <div className="w-10 h-10 rounded-full flex items-center justify-center bg-gray-50 group-hover:bg-[#1D9BF0]/10 transition-colors shrink-0">
                    <CornerUpRight size={18} className="text-gray-400 group-hover:text-[#1D9BF0] transition-colors" />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};