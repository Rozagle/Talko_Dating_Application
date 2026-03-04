import { ArrowLeft, Star, Trash2, ChevronRight, MessageSquare, Inbox } from 'lucide-react';
import toast from 'react-hot-toast';

export const StarredMessages = ({ starredList, onBack, chatClient, setStarredList, onItemClick, onLoadMore, hasMore }) => {
  
  const removeStar = async (e, msg) => {
    e.stopPropagation(); 
    try {
      const currentUserId = chatClient.userID;
      const currentStarredBy = msg.starred_by || [];
      const newStarredBy = currentStarredBy.filter(id => id !== currentUserId);

      await chatClient.partialUpdateMessage(msg.id, { set: { starred_by: newStarredBy } });
      setStarredList(prev => prev.filter(m => m.id !== msg.id));
      
      toast.success("Star removed");
    } catch (err) {
      toast.error("Failed to remove star");
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F7F9F9] font-sans border-r border-gray-200">
      
      <div className="bg-white/90 backdrop-blur-md border-b border-gray-200 px-4 pt-5 pb-3 shrink-0 flex flex-col gap-3">
        <button 
          onClick={onBack} 
          className="w-8 h-8 flex items-center justify-center bg-gray-50 border border-gray-200 rounded-full text-gray-500 hover:bg-gray-100 hover:text-black transition-all active:scale-95"
        >
          <ArrowLeft size={18} strokeWidth={2.5} />
        </button>
        <div>
          <h2 className="text-xl font-black text-black tracking-tight flex items-center gap-2">
            Starred 
            <span className="w-5 h-5 bg-[#1D9BF0]/10 text-[#1D9BF0] rounded-full flex items-center justify-center text-[10px] font-black">
              {starredList.length}
            </span>
          </h2>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] p-3">
        {starredList.length === 0 ? (
          <div className="h-full flex flex-col justify-center items-center p-6 text-center">
            <div className="w-16 h-16 bg-[#1D9BF0]/10 rounded-full flex items-center justify-center mb-4">
               <Inbox size={28} strokeWidth={2} className="text-[#1D9BF0]" />
            </div>
            <h3 className="text-lg font-bold text-black mb-1">No starred messages</h3>
            <p className="text-xs font-medium text-gray-500 max-w-[220px]">
              Messages you star in your chats will appear here.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {starredList.map((msg) => (
              <div 
                key={msg.id} 
                onClick={() => { onItemClick(msg); onBack(); 
                setTimeout(() => {
                   window.dispatchEvent(new CustomEvent('jumpToMessage', { detail: msg.id }));
                  }, 300);}}
                className="group relative bg-white border border-gray-200 p-3 rounded-xl shadow-sm cursor-pointer hover:shadow-md hover:border-[#1D9BF0] transition-all duration-300"
              >
                <div className="flex justify-between items-center mb-2"> 
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gray-50 rounded-full flex items-center justify-center shrink-0 border border-gray-100">
                      <MessageSquare size={14} className="text-gray-400" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider leading-none">{msg.channelName}</span>
                      <span className="text-[13px] font-bold text-gray-900 leading-tight">{msg.user?.name || "Kullanıcı"}</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-gray-400">
                    {new Date(msg.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
                
            
                <div className="text-[13px] font-medium text-gray-700 leading-snug break-words pl-[40px] pr-5 mb-2 line-clamp-2">
                  {msg.text || (msg.attachments?.length ? "📷 Media file" : "Empty message")}
                </div>

            
                <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                  <div className="flex items-center gap-1 text-[#F91880]">
                     <Star size={14} fill="currentColor" />
                     <span className="text-[10px] font-bold uppercase tracking-wider">Starred</span>
                  </div>
                  <button 
                    onClick={(e) => removeStar(e, msg)} 
                    className="flex items-center justify-center w-7 h-7 rounded-full text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                    title="Remove Star"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div className="absolute top-1/2 -translate-y-1/2 right-2 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-300">
                   <ChevronRight size={16} className="text-gray-300" />
                </div>
              </div>
            ))}

            {hasMore && (
              <button 
                onClick={onLoadMore}
                className="w-full mt-2 py-2.5 bg-[#1D9BF0]/10 text-[#1D9BF0] font-bold text-xs rounded-xl hover:bg-[#1D9BF0]/20 transition-colors"
              >
                Load More
              </button>
            )}

          </div>
        )}
      </div>
    </div>
  );
};