import React, { useState } from 'react';
import { Pin, ChevronDown, ChevronUp, X } from 'lucide-react';
import toast from 'react-hot-toast';

export const PinnedMessagesListBar = ({ 
  pinnedMessages, 
  currentPinIndex, 
  setCurrentPinIndex, 
  onScrollToMessage, 
  chatClient 
}) => {
  const [showPinnedList, setShowPinnedList] = useState(false);

  if (pinnedMessages.length === 0) return null;

  const handleCyclePins = () => {
    const nextIndex = (currentPinIndex - 1 + pinnedMessages.length) % pinnedMessages.length;
    setCurrentPinIndex(nextIndex);
    onScrollToMessage(pinnedMessages[nextIndex].id);
  };

  return (
    <div className="relative z-[40] w-full bg-white border-b border-gray-200 shadow-sm">
      <div
        onClick={handleCyclePins}
        className="px-4 py-2 flex items-center justify-between hover:bg-gray-50 transition-colors cursor-pointer relative z-[41]"
      >
        <div className="flex items-center gap-3 flex-1 overflow-hidden">
          <div className="flex flex-col gap-[2px]">
            {pinnedMessages.map((_, i) => (
              <div
                key={i}
                className={`w-[3px] h-[10px] rounded-full transition-all duration-300 ${i === currentPinIndex ? "bg-[#1D9BF0] scale-y-110" : "bg-gray-200"}`}
              />
            ))}
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="text-[11px] font-black text-[#1D9BF0] flex items-center gap-1 uppercase tracking-widest">
              <Pin size={12} className="fill-[#1D9BF0]" /> Pinned Message
            </span>
            <span className="text-[13px] font-medium text-gray-600 truncate pr-8">
              {pinnedMessages[currentPinIndex]?.text || "📷 Media file"}
            </span>
          </div>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowPinnedList(!showPinnedList);
          }}
          className="p-2 text-gray-400 hover:text-black hover:bg-gray-100 rounded-full transition-colors ml-2"
        >
          {showPinnedList ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>
      </div>

      {showPinnedList && (
        <div className="absolute top-full left-0 w-full bg-white border-b border-gray-200 shadow-md flex flex-col max-h-[300px] overflow-y-auto animate-in slide-in-from-top-2 z-[45] rounded-b-2xl">
          <div className="p-3 bg-gray-50/80 font-bold text-gray-500 text-[11px] uppercase tracking-widest flex justify-between items-center border-b border-gray-200 sticky top-0 z-10 backdrop-blur-sm">
            <span>{pinnedMessages.length} Pinned Messages</span>
            <button
              onClick={() => setShowPinnedList(false)}
              className="hover:text-black p-1 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
          {[...pinnedMessages].reverse().map((pMsg, index) => (
            <div
              key={pMsg.id}
              onClick={() => {
                onScrollToMessage(pMsg.id);
                setCurrentPinIndex(pinnedMessages.length - 1 - index);
                setShowPinnedList(false);
              }}
              className="group flex items-center justify-between p-3 bg-white border-b border-gray-50 hover:bg-[#1D9BF0]/5 cursor-pointer transition-colors"
            >
              <div className="flex flex-col flex-1 overflow-hidden pl-3 border-l-2 border-transparent group-hover:border-[#1D9BF0] transition-all">
                <span className="text-[13px] font-bold text-black mb-0.5">
                  {pMsg.user.name || "User"}
                </span>
                <span className="text-[13px] font-medium text-gray-500 truncate">
                  {pMsg.text || "📷 Media file"}
                </span>
              </div>
              <button
                onClick={async (e) => {
                  e.stopPropagation();
                  try {
                    await chatClient.unpinMessage(pMsg);
                    if (pinnedMessages.length === 1) setShowPinnedList(false);
                    toast.success("Unpinned");
                  } catch (err) {
                    toast.error("Error");
                  }
                }}
                className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all ml-2 opacity-0 group-hover:opacity-100"
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};