import { Search, MoreVertical, Star, Settings } from "lucide-react"; 
import { useState, useRef, useEffect } from "react";
import { StarredMessages } from "../Chat/StarredMessages"; 
import { formatTime} from "../../utils/helpers/helpers";

const Sidebar = ({
  chats,
  selectedChat,
  setSelectedChat,
  allChannels,
  chatClient,
  starredList,
  setStarredList
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [showMainMenu, setShowMainMenu] = useState(false);
  const [view, setView] = useState("chats"); 
  const menuRef = useRef(null);
  const [onlineStatusMap, setOnlineStatusMap] = useState({});

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMainMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!chatClient) return;

    const initialMap = {};
    if (allChannels && allChannels.length > 0) {
      allChannels.forEach(c => {
        const otherMember = Object.values(c.state.members).find(m => m.user?.id !== chatClient.userID);
        if (otherMember?.user) {
          initialMap[otherMember.user.id] = !!otherMember.user.online;
        }
      });
      setOnlineStatusMap(initialMap);
    }

    const handleEvent = (event) => {
      if (event.type === 'user.presence.changed') {
        console.log("🟢 Event Geldi:", event.user.id, "Online Durumu:", event.user.online);
        
        setOnlineStatusMap((prev) => ({
          ...prev,
          [event.user.id]: event.user.online
        }));
      }
    };

    chatClient.on('user.presence.changed', handleEvent);

    return () => {
      chatClient.off('user.presence.changed', handleEvent);
    };
  }, [chatClient, allChannels]); 

  const getOtherUserId = (channelId) => {
    const channel = allChannels.find(c => c.id === channelId || c.cid === channelId);
    if (!channel) return null;
    const otherMember = Object.values(channel.state.members).find(m => m.user?.id !== chatClient?.userID);
    return otherMember?.user?.id;
  };

  const displayChats = chats
    .filter((chat) => {
      const name = chat.name?.toLowerCase() || "";
      const msg = chat.lastMessage?.toLowerCase() || "";
      const q = searchQuery.toLowerCase();
      return name.includes(q) || msg.includes(q);
    })
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  return (
    <aside className="w-full h-full bg-[#F7F9F9] border-r border-gray-200 flex flex-col overflow-hidden relative font-sans">
      
      {view === 'starred' && (
        <div className="absolute inset-0 z-[100] bg-[#F7F9F9] animate-in slide-in-from-left duration-300">
          <StarredMessages 
            starredList={starredList}
            onBack={() => setView('chats')}
            chatClient={chatClient}
            setStarredList={setStarredList}
            onItemClick={(msg) => {
              const targetChannel = allChannels.find(c => c.cid === msg.cid);
              if (targetChannel) {
                setSelectedChat({ channelInstance: targetChannel });
              }
            }}
          />
        </div>
      )}

      <div className="px-4 sm:px-6 pt-6 pb-4">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-2xl font-black text-black tracking-tight">Messages</h2>
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setShowMainMenu(!showMainMenu)}
              className={`p-2 rounded-full transition-all active:scale-95 ${showMainMenu ? "bg-white shadow-sm border border-gray-200 text-black" : "text-gray-500 hover:bg-white hover:shadow-sm hover:border-gray-200 hover:text-black border border-transparent"}`}
            >
              <MoreVertical size={20} />
            </button>
            {showMainMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.08)] z-[60] overflow-hidden py-1.5 animate-in fade-in zoom-in-95">
                <button
                  onClick={() => {
                    setView("starred");
                    setShowMainMenu(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 hover:text-[#1D9BF0] transition-colors text-left font-bold text-sm"
                >
                  <Star size={18} className="text-[#1D9BF0] fill-[#1D9BF0]/20" /> Starred Messages
                </button>
                <button className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 hover:text-black transition-colors text-left font-bold text-sm">
                  <Settings size={18} className="text-gray-500" /> Settings
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="group relative border border-gray-300 focus-within:border-[#1D9BF0] focus-within:ring-1 focus-within:ring-[#1D9BF0] rounded-xl px-3 py-2 transition-colors flex items-center bg-white shadow-sm hover:shadow-md">
          <Search className="text-gray-400 group-focus-within:text-[#1D9BF0] transition-colors mr-2 shrink-0" size={18} />
          <input
            type="text"
            placeholder="Search partners..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full border-0 p-0 text-gray-900 focus:ring-0 sm:text-sm sm:leading-6 font-medium bg-transparent outline-none placeholder:text-gray-400"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 sm:px-4 pb-4 space-y-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {displayChats.map((chat) => {
          const isSelected = selectedChat?.id === chat.id;
          const hasUnread = chat.unreadCount > 0;          
          const otherUserId = getOtherUserId(chat.id);
          
          let isOnline = false;
          if (otherUserId && onlineStatusMap[otherUserId] !== undefined) {
             isOnline = onlineStatusMap[otherUserId];
          }

          return (
            <div
              key={chat.id}
              onClick={() => setSelectedChat(chat)}
              className={`relative flex items-center gap-3.5 p-3 rounded-2xl cursor-pointer transition-all duration-300
                ${isSelected ? "bg-white border border-gray-200 shadow-sm" : "bg-transparent border border-transparent hover:bg-white/60 hover:shadow-sm"}`}
            >
              <div className="relative shrink-0">
                <div className={`w-12 h-12 rounded-full overflow-hidden bg-gray-100 border transition-colors ${isSelected ? 'border-[#1D9BF0]' : 'border-gray-200'}`}>
                  <img
                    src={chat.avatarUrl || "https://avatar.iran.liara.run/public"}
                    className="w-full h-full object-cover"
                    alt={`${chat.name} avatar`}
                  />
                </div>
                
                {isOnline && (
                  <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-[2.5px] border-white rounded-full shadow-sm z-10 animate-in zoom-in duration-300"></div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center mb-0.5">
                  <h3 className={`font-bold truncate text-[15px] ${isSelected ? "text-black" : "text-gray-800"}`}>
                    {chat.name}
                  </h3>
                  <span className={`text-[11px] font-bold ${hasUnread && !isSelected ? "text-[#1D9BF0]" : "text-gray-400"}`}>
                    {formatTime(chat.timestamp)}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  {chat.isTyping ? (
                    <p className="text-[13px] font-bold text-[#F91880] animate-pulse">typing...</p>
                  ) : (
                    <p className={`text-[13px] truncate ${hasUnread && !isSelected ? "font-bold text-black" : "text-gray-500 font-medium"}`}>
                      {chat.lastMessage || "No messages yet"}
                    </p>
                  )}
                  {hasUnread && !isSelected && (
                    <div className="bg-[#1D9BF0] text-white min-w-[20px] h-5 px-1.5 rounded-full flex items-center justify-center text-[10px] font-bold ml-2 shadow-sm">
                      {chat.unreadCount}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
};


export default Sidebar;