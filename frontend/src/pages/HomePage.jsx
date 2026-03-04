import { useState, useEffect, useMemo } from "react";
import Navbar from "../Components/layout/Navbar.jsx";
import Sidebar from "../Components/layout/Sidebar.jsx";
import ChatPage from "./ChatPage.jsx";
import { useLocation } from "react-router-dom";
import { useAuthUser } from "../Hooks/useAuthUser.jsx";
import { useChatClient } from "../Hooks/useChatClient";
import { Loader2, MessageCircle, AlertCircle, Sparkles } from "lucide-react"; 

const HomePage = () => {
  const { authUser } = useAuthUser();
  const { client, loading: clientLoading } = useChatClient();
  const location = useLocation();

  const [channels, setChannels] = useState([]);
  const [selectedChannel, setSelectedChannel] = useState(null);
  const [isChannelsLoading, setIsChannelsLoading] = useState(true);
  const [starredList, setStarredList] = useState([]);

  useEffect(() => {
    if (clientLoading || !client?.userID || !authUser) return;

    const fetchChannels = async () => {
      const filter = { type: 'messaging', members: { $in: [authUser._id] } };
      const sort = { last_message_at: -1 }; 
      
      try {
        const existingChannels = await client.queryChannels(filter, sort, { watch: true, state: true, presence: true });
        setChannels(existingChannels);
      } catch (err) {
        console.error("Kanal yükleme hatası:", err);
      } finally {
        setIsChannelsLoading(false);
      }
    };
    fetchChannels();
  }, [client, authUser, clientLoading]); 

  useEffect(() => {
    if (clientLoading || !client?.userID || !authUser) return;

    const fetchStarredMessages = async () => {
      try {
        const response = await client.search(
          { type: 'messaging', members: { $in: [authUser._id] } }, 
          { starred_by: { $contains: authUser._id } }, 
          { limit: 30 } 
        );

        const formattedStars = response.results.map((res) => ({
          ...res.message,
          channelName: res.channel?.name || 'Chat',
          cid: res.message?.cid || res.channel?.cid
        }));

        setStarredList(formattedStars);
      } catch (error) {
        if (error.message?.includes("no searchable channels")) return;
        console.error("Yıldızlı mesaj hatası:", error);
      }
    };

    fetchStarredMessages();
  }, [client, authUser, clientLoading]);

  useEffect(() => {
    const startDirectChat = async () => {
      if (clientLoading || !client?.userID || !location.state?.friend || isChannelsLoading) return;
      const friend = location.state.friend;
      try {
        const existingChannel = channels.find(c => 
          c.state?.members && Object.values(c.state.members).some(m => m.user?.id === friend._id)
        );

        if (existingChannel) {
          await existingChannel.markRead();
          setSelectedChannel(existingChannel);
        } else {
          const members = [authUser._id, friend._id].sort();
          const uniqueChannelId = members.join("-"); 

          const newChannel = client.channel("messaging", uniqueChannelId, {
            members: members,
          });

          await newChannel.watch({ presence: true });
          setChannels(prev => [newChannel, ...prev.filter(c => c.cid !== newChannel.cid)]);
          setSelectedChannel(newChannel);
        }
        window.history.replaceState({}, document.title);
      } catch (err) {
        console.error("Sohbet başlatma hatası:", err);
      }
    };

    startDirectChat();
  }, [client?.userID, location.state?.friend, isChannelsLoading, channels.length]); 

  useEffect(() => {
    if (!client?.userID) return;

    const handleEvents = (event) => {
      if (
        event.type === 'message.new' || 
        event.type === 'notification.message_new' ||
        event.type === 'typing.start' || 
        event.type === 'typing.stop'
      ) {
        const updatedChannels = Object.values(client.activeChannels).sort((a, b) => {
          const aDate = a.state.last_message_at || a.data.created_at;
          const bDate = b.state.last_message_at || b.data.created_at;
          return new Date(bDate) - new Date(aDate);
        });
        setChannels(updatedChannels);
      }
    };

    client.on(handleEvents);
    return () => client.off(handleEvents);
  }, [client]);

  const formattedChats = useMemo(() => {
    return channels.reduce((acc, channel) => {
      if (!channel?.state) return acc;

      const otherMember = Object.values(channel.state.members || {}).find(m => m.user?.id !== authUser._id);
      if (!otherMember) return acc;

      const messages = channel.state.messages || [];
      const lastMsg = messages.length > 0 ? messages[messages.length - 1] : channel.state.last_message;
      const typingUsers = Object.values(channel.state.typing || {}).filter(t => t.user?.id !== authUser._id);
      const safeUnread = (typeof channel.countUnread === 'function') ? channel.countUnread() : 0;

      acc.push({
        id: channel.cid,
        friendId: otherMember.user.id,
        channelInstance: channel,
        name: otherMember.user.fullname || otherMember.user.name || "User",
        lastMessage: lastMsg?.text || (lastMsg?.attachments?.length ? "📷 Media file" : "No messages"),
        timestamp: lastMsg?.created_at || channel.state.last_message_at || channel.created_at,
        avatarUrl: otherMember.user.image || otherMember.user.profilePicture,
        unreadCount: safeUnread,
        isTyping: typingUsers.length > 0
      });

      return acc;
    }, []);
  }, [channels, authUser._id]);

  if (clientLoading || isChannelsLoading) {
    return (
      <div key="home-loader" className="h-screen bg-[#F7F9F9] flex flex-col items-center justify-center gap-6 font-sans">
        <div className="relative flex items-center justify-center">
          <div className="absolute w-32 h-32 bg-[#1D9BF0]/10 rounded-full animate-ping"></div>
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center border border-gray-100 shadow-xl z-10">
            <Loader2 className="animate-spin w-10 h-10 text-[#1D9BF0]" strokeWidth={3}/>
          </div>
        </div>
        <p className="text-gray-400 font-black tracking-widest text-xs animate-pulse">
          Syncing Conversations
        </p>
      </div>
    );
  }

  if (!client || !authUser) {
    return (
      <div key="home-error" className="h-screen flex items-center justify-center bg-[#F7F9F9] p-4">
        <div className="text-center p-10 bg-white rounded-[2.5rem] border border-gray-100 shadow-2xl max-w-sm w-full">
          <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
             <AlertCircle size={32} />
          </div>
          <h2 className="text-xl font-black text-black mb-2">Connection Lost</h2>
          <p className="text-sm text-gray-500 mb-8">We couldn't connect to Talko servers.</p>
          <button onClick={() => window.location.reload()} className="w-full py-3 bg-[#1D9BF0] text-white font-bold rounded-xl shadow-lg shadow-blue-200">
            Reconnect
          </button>
        </div>
      </div>
    );
  }

  return (
    <div key="home-content" className="h-screen flex flex-col overflow-hidden bg-white font-sans">
      <Navbar />
      <div className="flex flex-1 overflow-hidden relative">
        <div className={`w-full md:w-[350px] lg:w-[380px] border-r border-gray-100 flex flex-col z-10 bg-white transition-all duration-300 ${selectedChannel ? "hidden md:flex" : "flex"}`}>
          <Sidebar
            chats={formattedChats}
            selectedChat={selectedChannel ? { id: selectedChannel.cid } : null}
            setSelectedChat={(formatted) => {
              const chan = formatted.channelInstance;
              if (chan) chan.markRead();
              setSelectedChannel(chan);
            }}
            starredList={starredList}
            setStarredList={setStarredList}
            chatClient={client}
            allChannels={channels}
          />
        </div>
        <main className={`flex-1 flex flex-col relative bg-[#F7F9F9] transition-all duration-300 ${!selectedChannel ? "hidden md:flex" : "flex"}`}>
          {selectedChannel ? (
            <ChatPage
              key={`chat-view-${selectedChannel.cid}`} 
              channel={selectedChannel}
              currentUserId={authUser._id}
              onBack={() => setSelectedChannel(null)}
              allChannels={channels}
              setStarredList={setStarredList}
            />
          ) : (
            <div key="empty-inbox-state" className="flex-1 flex flex-col items-center justify-center bg-white p-10 text-center">  {/* 🌟 BURAYA EKLENDİ */}
              <div className="w-20 h-20 bg-[#1D9BF0]/5 rounded-3xl flex items-center justify-center mb-8 rotate-12">
                <MessageCircle size={40} className="text-[#1D9BF0] -rotate-12" />
              </div>
              <h2 className="text-2xl font-black text-black tracking-tight mb-2">Your Inbox</h2>
              <p className="text-gray-500 text-sm max-w-[280px] font-medium leading-relaxed">
                Select a conversation or start exploring to meet new people near you.
              </p>
              <div className="mt-10 flex items-center gap-2 text-[#1D9BF0] font-bold text-xs uppercase tracking-widest animate-bounce">
                <Sparkles size={14} /> Start Something New
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default HomePage;