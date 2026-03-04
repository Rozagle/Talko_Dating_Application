import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useStreamVideoClient } from "@stream-io/video-react-sdk";
import { useAuthUser } from "../Hooks/useAuthUser";
import { useChatClient } from "../Hooks/useChatClient";
import "photoswipe/dist/photoswipe.css";
import { MessageItem } from "../Components/Chat/MessageItem";
import { MessageInputBox } from "../Components/Chat/MessageInputBox";
import { ForwardModal } from "../Components/Chat/ForwardModal";
import { downloadFile, Linkify } from "../utils/helpers/helpers";
import { ChatHeader } from "../Components/Chat/ChatHeader";
import { PinnedMessagesListBar } from "../Components/Chat/PinnedMessagesListBar";
import { PinLimitModal } from "../Components/Chat/PinLimitModal";

const ChatPage = ({
  channel,
  currentUserId,
  onBack,
  allChannels,
  setStarredList,
}) => {
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [typingUser, setTypingUser] = useState(null);
  const [replyingTo, setReplyingTo] = useState(null);
  const [forwardModalOpen, setForwardModalOpen] = useState(false);
  const [messageToForward, setMessageToForward] = useState(null);
  const [currentPinIndex, setCurrentPinIndex] = useState(0);
  const [showPinLimitModal, setShowPinLimitModal] = useState(false);
  const [pendingPinMsg, setPendingPinMsg] = useState(null);

  const messagesEndRef = useRef(null);
  const isJumpingRef = useRef(false);
  const scrollContainerRef = useRef(null); 
  const isUserScrollingUp = useRef(false); 

  const navigate = useNavigate();
  const videoClient = useStreamVideoClient();
  const { authUser } = useAuthUser();
  const { client: chatClient } = useChatClient();

  const otherMember = Object.values(channel.state.members || {}).find(
    (m) => String(m.user?.id) !== String(currentUserId)
  );

  const [isOnline, setIsOnline] = useState(otherMember?.user?.online || false);

  useEffect(() => {
    if (!chatClient || !otherMember?.user?.id) return;
    setIsOnline(otherMember.user.online || false);

    const handlePresenceChange = (event) => {
      if (String(event.user?.id) === String(otherMember.user.id)) {
        setIsOnline(event.user.online);
      }
    };

    chatClient.on('user.presence.changed', handlePresenceChange);
    return () => chatClient.off('user.presence.changed', handlePresenceChange);
  }, [chatClient, otherMember?.user?.id]); 

  useEffect(() => {
    setMessages([...channel.state.messages]);
    channel.markRead();

    const currentTyping = Object.values(channel.state.typing || {}).filter(t => t.user?.id !== currentUserId);
    setTypingUser(currentTyping.length > 0 ? currentTyping[0].user.name : null);

    const handleEvent = (e) => {
      if (["message.new", "message.updated", "message.deleted", "reaction.new", "reaction.updated", "reaction.deleted"].includes(e.type)) {
        setMessages([...channel.state.messages]);
        channel.markRead();
      }
      if (e.type === "typing.start" && e.user.id !== currentUserId) {
        setTypingUser(e.user.name);
      } else if (e.type === "typing.stop" && e.user.id !== currentUserId) {
        setTypingUser(null);
      }
    };
    
    channel.on(handleEvent);
    return () => channel.off(handleEvent);
  }, [channel, currentUserId]);

  useEffect(() => {
    const handleJump = (e) => {
      const msgId = e.detail;
      isJumpingRef.current = true;

      let attempts = 0;
      const findAndScroll = setInterval(() => {
        const targetElement = document.getElementById(`message-${msgId}`);
        if (targetElement) {
          clearInterval(findAndScroll);
          targetElement.scrollIntoView({ behavior: "smooth", block: "center" });
          const bubble = targetElement.querySelector(".message-bubble");
          if (bubble) {
            bubble.classList.add("ring-4", "ring-[#1D9BF0]/40", "transition-all", "duration-300");
            setTimeout(() => bubble.classList.remove("ring-4", "ring-[#1D9BF0]/40"), 2000);
          }
        }
        attempts++;
        if (attempts > 30) clearInterval(findAndScroll);
      }, 100);

      setTimeout(() => { isJumpingRef.current = false; }, 3000);
    };

    window.addEventListener("jumpToMessage", handleJump);
    return () => window.removeEventListener("jumpToMessage", handleJump);
  }, []);

  useEffect(() => {
    if (isJumpingRef.current || isUserScrollingUp.current) return;
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, selectedFiles]);

  const pinnedMessages = messages
    .filter((m) => m.pinned)
    .sort((a, b) => new Date(a.pinned_at || a.created_at) - new Date(b.pinned_at || b.created_at));

  useEffect(() => {
    if (pinnedMessages.length > 0) setCurrentPinIndex(pinnedMessages.length - 1);
  }, [pinnedMessages.length]);

  const handlePinAction = async (msg) => {
    if (msg.pinned) {
      try {
        await chatClient.unpinMessage(msg);
        toast.success("Unpinned successfully");
      } catch (err) { toast.error("Failed to unpin"); }
    } else {
      if (pinnedMessages.length >= 3) {
        setPendingPinMsg(msg);
        setShowPinLimitModal(true);
      } else {
        try {
          await chatClient.pinMessage(msg);
          toast.success("Message pinned");
        } catch (err) { toast.error("Failed to pin"); }
      }
    }
  };

  const handleConfirmReplacePin = async () => {
    if (!pendingPinMsg) return;
    try {
      const oldestPin = pinnedMessages[0];
      await chatClient.unpinMessage(oldestPin);
      await chatClient.pinMessage(pendingPinMsg);
      toast.success("Pinned! Oldest pin removed");
      setShowPinLimitModal(false);
      setPendingPinMsg(null);
    } catch (err) { toast.error("Process failed"); }
  };

  const handleScrollToMessage = (msgId) => {
    const targetElement = document.getElementById(`message-${msgId}`);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: "smooth", block: "center" });
      const bubble = targetElement.querySelector(".message-bubble");
      if (bubble) {
        bubble.classList.add("ring-4", "ring-[#1D9BF0]/40", "transition-all", "duration-300");
        setTimeout(() => bubble.classList.remove("ring-4", "ring-[#1D9BF0]/40"), 2000);
      }
    }
  };

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!messageInput.trim() && selectedFiles.length === 0) return;
    setIsUploading(true);
    try {
      let attachments = [];
      for (const file of selectedFiles) {
        const fileType = file.type.split("/")[0];
        const res = fileType === "image" ? await channel.sendImage(file) : await channel.sendFile(file);
        attachments.push({ type: fileType === "image" ? "image" : "file", asset_url: res.file, title: file.name, mime_type: file.type });
      }
      await channel.sendMessage({
        text: messageInput,
        attachments,
        quoted_message_id: replyingTo?.id,
        quoted_message_text: replyingTo?.text || (replyingTo?.attachments?.length ? "Media file" : null),
        is_forwarded: false,
      });
      setMessageInput("");
      setSelectedFiles([]);
      setReplyingTo(null);
      
      isUserScrollingUp.current = false;
      setTimeout(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, 100);
      
    } catch (err) {
      toast.error("Failed to send.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F7F9F9] relative overflow-hidden font-sans">
      
      <PinLimitModal 
        isOpen={showPinLimitModal} 
        onClose={() => { setShowPinLimitModal(false); setPendingPinMsg(null); }} 
        onConfirm={handleConfirmReplacePin} 
      />

      <ForwardModal
        isOpen={forwardModalOpen}
        onClose={() => setForwardModalOpen(false)}
        onForward={async (t) => {
          await t.sendMessage({ text: messageToForward.text, attachments: messageToForward.attachments, is_forwarded: true });
          setForwardModalOpen(false);
          toast.success("Forwarded!");
        }}
        channels={allChannels}
        currentUserId={currentUserId}
        activeChannel={channel}
      />

      <ChatHeader 
        onBack={onBack}
        otherMember={otherMember}
        isOnline={isOnline}
        typingUser={typingUser}
        channel={channel}
        videoClient={videoClient}
        currentUserId={currentUserId}
        authUser={authUser}
        navigate={navigate}
      />

      <PinnedMessagesListBar 
        pinnedMessages={pinnedMessages}
        currentPinIndex={currentPinIndex}
        setCurrentPinIndex={setCurrentPinIndex}
        onScrollToMessage={handleScrollToMessage}
        chatClient={chatClient}
      />

      <div
        ref={scrollContainerRef}
        onScroll={() => {
          if (scrollContainerRef.current) {
            const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
            isUserScrollingUp.current = scrollHeight - scrollTop - clientHeight > 100;
          }
        }}
        className="flex-1 overflow-y-auto p-4 bg-[#F7F9F9] relative z-10 custom-scrollbar"
      >
        {messages.map((msg) => (
          <MessageItem
            key={msg.id}
            msg={msg}
            isMe={msg.user.id === currentUserId}
            currentUserId={currentUserId}
            onReply={() => setReplyingTo(msg)}
            onForward={() => { setMessageToForward(msg); setForwardModalOpen(true); }}
            onDelete={async () => {
              try {
                if (msg.pinned) await chatClient.unpinMessage(msg);
                await chatClient.deleteMessage(msg.id);
                setMessages((prev) => prev.map((m) => m.id === msg.id ? { ...m, type: "deleted", pinned: false } : m));
                setStarredList((prev) => prev.filter((m) => m.id !== msg.id));
                toast.success("Message deleted");
              } catch (err) { toast.error("Deletion failed"); }
            }}
            onDownload={() => downloadFile(msg.attachments)}
            Linkify={Linkify}
            onReact={async (emojiHex) => {
              try {
                const ownReactions = msg.own_reactions || [];
                const isAlreadyReacted = ownReactions.some((r) => r.type === emojiHex);
                for (const reaction of ownReactions) {
                  await channel.deleteReaction(msg.id, reaction.type);
                }
                if (!isAlreadyReacted) await channel.sendReaction(msg.id, { type: emojiHex });
              } catch (err) { console.error("Reaction error:", err); }
            }}
            onPin={() => handlePinAction(msg)}
            onStar={async () => {
              try {
                const currentStarredBy = msg.starred_by || [];
                const isStarredByMe = currentStarredBy.includes(currentUserId);
                let newStarredBy = isStarredByMe ? currentStarredBy.filter((id) => id !== currentUserId) : [...currentStarredBy, currentUserId];

                await chatClient.partialUpdateMessage(msg.id, { set: { starred_by: newStarredBy } });

                if (!isStarredByMe) {
                  const newStarredMsg = { ...msg, starred_by: newStarredBy, channelName: channel.data.name || "Chat", cid: channel.cid };
                  setStarredList((prev) => prev.find((m) => m.id === msg.id) ? prev : [...prev, newStarredMsg]);
                  toast.success("Starred! ⭐");
                } else {
                  setStarredList((prev) => prev.filter((m) => m.id !== msg.id));
                  toast.success("Star removed");
                }
              } catch (err) { toast.error("Failed to star"); }
            }}
          />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* INPUT ALANI */}
      <div className="shrink-0 bg-white border-t border-gray-200 relative z-20">
        <MessageInputBox
          messageInput={messageInput}
          setMessageInput={setMessageInput}
          selectedFiles={selectedFiles}
          setSelectedFiles={setSelectedFiles}
          handleSend={handleSend}
          isUploading={isUploading}
          channel={channel}
          replyingTo={replyingTo}
          setReplyingTo={setReplyingTo}
        />
      </div>
    </div>
  );
};

export default ChatPage;