import { useQuery } from "@tanstack/react-query";
import Navbar from "../Components/layout/Navbar";
import { Search, MessageCircle, Users, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import axiosINSTANCE from "../lib/axios.js";
import { useNavigate } from "react-router-dom";
import { useChatClient } from "../Hooks/useChatClient"; 

const Friends = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [onlineStatusMap, setOnlineStatusMap] = useState({}); 
  const navigate = useNavigate();
  const { client: chatClient } = useChatClient(); 

  const { data: friends = [], isLoading: loadingFriends } = useQuery({
    queryKey: ["friends"],
    queryFn: async () => {
      const response = await axiosINSTANCE.get("/user/friends");
      return Array.isArray(response.data) ? response.data : [];
    },
  });

  useEffect(() => {
    if (!chatClient || loadingFriends || friends.length === 0) return;

    const fetchInitialPresence = async () => {
      try {
        const friendIds = friends.map((f) => String(f._id));
        
        const response = await chatClient.queryUsers({ id: { $in: friendIds } });
        
        const statusMap = {};
        response.users.forEach((user) => {
          statusMap[user.id] = user.online;
        });
        
        setOnlineStatusMap(statusMap);
      } catch (error) {
        console.error("Error fetching presence:", error);
      }
    };

    fetchInitialPresence();

    const handlePresenceChange = (event) => {
      if (event.type === 'user.presence.changed') {
        setOnlineStatusMap((prev) => ({
          ...prev,
          [event.user.id]: event.user.online,
        }));
      }
    };

    chatClient.on('user.presence.changed', handlePresenceChange);

    return () => {
      chatClient.off('user.presence.changed', handlePresenceChange);
    };
  }, [chatClient, loadingFriends, friends]); 

  const filteredFriends = friends.filter((friend) =>
    friend.fullname?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="h-screen flex flex-col bg-[#F7F9F9] overflow-hidden font-sans">
      <Navbar />
      
      <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <div className="max-w-4xl mx-auto p-4 sm:p-6 md:p-8">
          
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-black text-black flex items-center gap-3 tracking-tight">
              Connections
              <span className="bg-[#1D9BF0]/10 text-[#1D9BF0] text-sm font-bold px-3 py-1 rounded-full">
                {friends.length}
              </span>
            </h1>
            <p className="text-gray-500 text-sm mt-1 font-medium">Your matched connections are here.</p>
            
            <div className="relative mt-6 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#1D9BF0] transition-colors" size={18} />
              <input
                type="text"
                placeholder="Search connections..."
                value={searchTerm}
                maxLength={20}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-11 pr-4 py-3.5 bg-white border border-gray-200 rounded-2xl font-medium text-sm outline-none focus:border-[#1D9BF0] focus:ring-4 focus:ring-[#1D9BF0]/10 transition-all placeholder-gray-400 shadow-sm hover:shadow-md"
              />
            </div>
          </div>

          {loadingFriends ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="animate-spin text-[#1D9BF0]" size={40} strokeWidth={2.5} />
              <p className="text-gray-500 text-sm font-bold animate-pulse tracking-wide">Loading your circles...</p>
            </div>
          ) : filteredFriends.length === 0 ? (
            
            <div className="flex flex-col items-center justify-center py-16 text-center bg-white rounded-3xl p-8 shadow-sm border border-gray-200 animate-in fade-in slide-in-from-bottom-4">
              <div className="w-20 h-20 bg-[#1D9BF0]/10 rounded-full flex items-center justify-center mb-5">
                <Users size={32} className="text-[#1D9BF0]" />
              </div>
              <h3 className="text-xl font-black text-black">No connections yet</h3>
              <p className="text-gray-500 text-sm mt-2 max-w-xs mx-auto leading-relaxed font-medium">
                {searchTerm 
                  ? `No results found for "${searchTerm}". Try a different name.`
                  : "Start discovering new people to build your connection list!"}
              </p>
            </div>
            
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredFriends.map((friend) => {
                const isOnline = onlineStatusMap[friend._id] || false;

                return (
                  <div
                    key={friend._id}
                    className="group bg-white rounded-2xl p-4 flex items-center gap-4 border border-gray-200 shadow-sm hover:shadow-md hover:border-[#1D9BF0] transition-all duration-300 relative overflow-hidden animate-in fade-in zoom-in-95 cursor-default"
                  >
                    <div className="relative flex-shrink-0">
                      <img
                        src={friend.profilePicture || "https://avatar.iran.liara.run/public"}
                        alt={friend.fullname}
                        className="w-14 h-14 rounded-full object-cover bg-gray-50 ring-2 ring-transparent group-hover:ring-[#1D9BF0]/20 transition-all duration-300"
                      />
                      
                      {isOnline && (
                        <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-[2.5px] border-white rounded-full shadow-sm animate-in zoom-in"></div>
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-[15px] text-black truncate group-hover:text-[#1D9BF0] transition-colors">
                        {friend.fullname}
                      </h3>
                      <div className="flex items-center gap-1 text-xs text-gray-500 font-medium mt-0.5">
                        {isOnline ? (
                          <span className="text-green-600 font-bold">Online</span>
                        ) : (
                          <>
                           <span className="text-sm opacity-70">📍</span> 
                           <span className="truncate">{friend.location || "Nearby"}</span>
                          </>
                        )}
                      </div>
                    </div>

                    <button 
                      onClick={() => navigate(`/chat/${friend._id}`, { state: { friend } })} 
                      className="flex-shrink-0 w-10 h-10 bg-gray-50 text-gray-400 rounded-full flex items-center justify-center group-hover:bg-[#1D9BF0] group-hover:text-white hover:scale-110 hover:shadow-[0_4px_15px_rgba(29,155,240,0.3)] transition-all duration-300"
                      title={`Message ${friend.fullname}`}
                    >
                      <MessageCircle size={18} className="stroke-[2.5px]" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Friends;