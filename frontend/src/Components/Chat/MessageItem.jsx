import { useState, useEffect, useRef } from "react";
import {
  Reply,
  Download,
  Trash2,
  CornerUpRight,
  ChevronsRight,
  ChevronDown,
  Copy,
  Star,
  Pin,
  Smile,
  Ban,
  Phone,
  Video,
  PhoneMissed,
  VideoOff,
  ArrowDownLeft,
  ArrowUpRight,
  FileText
} from "lucide-react";
import EmojiPicker from "emoji-picker-react";
import { MediaGallery } from "../Attachments/MediaGallery";
import { LinkPreview } from "./LinkPreview";
import { VoicePlayer } from "../../utils/helpers/helpers";

const getEmojiFromUnified = (unified) => {
  if (!unified) return "";
  try {
    if (/^[0-9a-fA-F\-]+$/.test(unified)) {
      return unified
        .split("-")
        .map((hex) => String.fromCodePoint(parseInt(hex, 16)))
        .join("");
    }
    return unified;
  } catch (err) {
    return unified;
  }
};

const ReactionBadge = ({ msg }) => {
  const counts = msg.reaction_counts || {};

  if (Object.keys(counts).length === 0 && msg.latest_reactions?.length > 0) {
    msg.latest_reactions.forEach((r) => {
      const type = r.type || r;
      counts[type] = (counts[type] || 0) + 1;
    });
  }

  if (Object.keys(counts).length === 0) return null;

  return (
    <div className="absolute -bottom-[12px] right-2 bg-white px-2 py-0.5 rounded-full shadow-sm border border-gray-200 flex items-center justify-center gap-1 text-[13px] z-10 animate-in zoom-in-75">
      {Object.entries(counts).map(([unifiedType, count]) => (
        <span key={unifiedType} className="flex items-center gap-1">
          <span className="leading-none drop-shadow-sm">
            {getEmojiFromUnified(unifiedType)}
          </span>
          {count > 1 && (
            <span className="text-gray-500 font-bold text-[10px] pt-[1px]">
              {count}
            </span>
          )}
        </span>
      ))}
    </div>
  );
};

const MenuItem = ({ icon: Icon, label, onClick, color = "text-gray-700" }) => (
  <button
    onClick={(e) => {
      e.stopPropagation();
      onClick && onClick();
    }}
    className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 transition-colors text-left group/item"
  >
    <Icon
      size={16}
      className={`${color} group-hover:scale-110 transition-transform`}
    />
    <span
      className={`text-[13px] font-bold ${color === "text-red-500" ? "text-red-500" : "text-gray-800"}`}
    >
      {label}
    </span>
  </button>
);

export const MessageItem = ({
  msg,
  isMe,
  onReply,
  onForward,
  onDelete,
  onDownload,
  Linkify,
  onReact,
  onPin,
  onStar,
  currentUserId,
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const menuRef = useRef(null);
  const pickerRef = useRef(null);

  const extractedUrl = msg.text ? msg.text.match(/(https?:\/\/[^\s]+)/) : null;
  const linkUrl = extractedUrl ? extractedUrl[0] : null;
  const hasAttachments = msg.attachments && msg.attachments.length > 0;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target))
        setShowMenu(false);
      if (pickerRef.current && !pickerRef.current.contains(event.target))
        setShowEmojiPicker(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleCopy = () => {
    if (msg.text) navigator.clipboard.writeText(msg.text);
    setShowMenu(false);
  };

  const handleScrollToQuoted = (e) => {
    e.stopPropagation();
    if (msg.quoted_message_id) {
      const targetElement = document.getElementById(
        `message-${msg.quoted_message_id}`,
      );
      if (targetElement) {
        targetElement.scrollIntoView({ behavior: "smooth", block: "center" });
        const bubble = targetElement.querySelector(".message-bubble");
        if (bubble) {
          bubble.classList.add(
            "ring-4",
            "ring-[#1D9BF0]/40",
            "transition-all",
            "duration-300",
          );
          setTimeout(
            () => bubble.classList.remove("ring-4", "ring-[#1D9BF0]/40"),
            1000,
          );
        }
      }
    }
  };

  if (msg.custom?.type === "call_log") {
    const isMissed = msg.custom.status === "missed" || msg.custom.status === "rejected";
    const isVideo = msg.custom.callType === "video";
    const isIncoming = !isMe;

    const formatDuration = (secs) => {
      if (!secs) return "";
      const m = Math.floor(secs / 60);
      const s = secs % 60;
      if (m > 0) return `${m} dk. ${s > 0 ? s + " sn." : ""}`;
      return `${s} sn.`;
    };

    return (
      <div className={`flex mb-4 w-full ${isMe ? "justify-end" : "justify-start"} px-2 sm:px-4`}>
        <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl shadow-sm border border-gray-100 ${isMe ? "bg-[#F7F9F9]" : "bg-white"}`}>
          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${isMissed ? "bg-red-50" : "bg-blue-50"}`}>
            {isMissed ? (
              isVideo ? <VideoOff size={20} className="text-red-500" /> : <PhoneMissed size={20} className="text-red-500" />
            ) : isVideo ? (
              <Video size={20} className="text-[#1D9BF0]" />
            ) : (
              <Phone size={20} className="text-[#1D9BF0]" />
            )}
          </div>
          <div className="flex flex-col pr-3">
            <span className="font-bold text-[15px] text-gray-900 text-nowrap">
              {isMissed ? (isVideo ? "Cevapsız görüntülü arama" : "Cevapsız sesli arama") : (isVideo ? "Görüntülü arama" : "Sesli arama")}
            </span>
            <div className="flex items-center gap-1 mt-0.5">
              {isIncoming ? (
                <ArrowDownLeft size={14} className={isMissed ? "text-red-500" : "text-green-500"} />
              ) : (
                <ArrowUpRight size={14} className={isMissed ? "text-red-500" : "text-gray-400"} />
              )}
              <span className="text-[13px] font-medium text-gray-500">
                {isMissed ? "Geri aramak için dokunun" : formatDuration(msg.custom.duration)}
              </span>
            </div>
          </div>
          <div className="ml-2 self-end text-[11px] text-gray-400 font-bold mb-0.5">
            {new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </div>
        </div>
      </div>
    );
  }

  if (msg.type === "deleted") {
    return (
      <div className={`flex mb-4 w-full ${isMe ? "justify-end" : "justify-start"} px-2 sm:px-4 font-sans`}>
        <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-2xl border border-gray-200">
          <Ban size={14} className="text-gray-400" />
          <span className="text-[13px] font-medium text-gray-500 italic">
            This message was deleted.
          </span>
        </div>
      </div>
    );
  }

  const galleryDate = new Date(msg.created_at).toLocaleString("tr-TR", {
    day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit",
  });

  const senderName = isMe ? "Ben" : msg.sender?.name || "User";
  const senderAvatar = isMe
    ? "https://your-avatar-url.com/me.jpg"
    : msg.sender?.avatar || "https://cdn-icons-png.flaticon.com/512/149/149071.png";

  const voiceFile = msg.attachments?.find(
    (f) => f.name?.includes("voice-") || f.title?.includes("voice-") || f.mime_type?.startsWith("audio/") || f.asset_url?.endsWith(".webm"),
  );
  
  const isOnlyVoice = msg.attachments?.length === 1 && voiceFile && !msg.text && !linkUrl;

  return (
    <div
      id={`message-${msg.id}`}
      className={`flex mb-5 w-full group ${isMe ? "justify-end" : "justify-start"} px-2 sm:px-4 items-start gap-1.5 sm:gap-2 relative font-sans ${showMenu || showEmojiPicker ? "z-[100]" : "z-10"}`}
    >
      {isMe && (
        <div className="relative shrink-0 flex items-start mt-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
              setShowEmojiPicker(false);
            }}
            className="p-1.5 rounded-full bg-white shadow-sm border border-gray-200 hover:bg-gray-50 transition-all text-gray-400 hover:text-black"
          >
            <ChevronDown size={18} strokeWidth={2.5} />
          </button>

          {showMenu && (
            <div ref={menuRef} className="absolute top-9 left-0 w-[180px] bg-white py-1.5 rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.15)] z-[999] flex flex-col animate-in fade-in zoom-in-95 border border-gray-100 origin-top-left">
              <MenuItem icon={Reply} label="Reply" onClick={() => { onReply(); setShowMenu(false); }} />
              <MenuItem icon={Copy} label="Copy text" onClick={handleCopy} />
              <MenuItem icon={Smile} label="React" onClick={() => { setShowEmojiPicker(true); setShowMenu(false); }} />
              {hasAttachments && !linkUrl && (
                <MenuItem icon={Download} label="Download" onClick={() => { onDownload(); setShowMenu(false); }} />
              )}
              <MenuItem icon={CornerUpRight} label="Forward" onClick={() => { onForward(); setShowMenu(false); }} />
              <MenuItem icon={Pin} label={msg.pinned ? "Unpin" : "Pin message"} onClick={() => { onPin(); setShowMenu(false); }} />
              <MenuItem icon={Star} label={(msg.starred_by || []).includes(currentUserId) ? "Unstar" : "Star"} onClick={() => { onStar(); setShowMenu(false); }} />
              <div className="h-[1px] bg-gray-100 my-1 mx-4" />
              <MenuItem icon={Trash2} label="Delete" onClick={() => { onDelete(); setShowMenu(false); }} color="text-red-500" />
            </div>
          )}

          {showEmojiPicker && (
            <div ref={pickerRef} className="absolute top-9 left-0 z-[999] shadow-[0_8px_30px_rgba(0,0,0,0.15)] rounded-2xl overflow-hidden border border-gray-100 animate-in fade-in origin-top-left">
              <EmojiPicker onEmojiClick={(e) => { if (onReact) onReact(e.unified); setShowEmojiPicker(false); }} width={280} height={350} theme="light" />
            </div>
          )}
        </div>
      )}

      <div
        className={`message-bubble relative max-w-[80%] sm:max-w-[70%] min-w-[120px] shadow-sm transition-all flex flex-col border ${
          isMe
            ? "bg-[#1D9BF0] text-white border-[#1D9BF0] rounded-2xl rounded-tr-sm"
            : "bg-white text-gray-900 border-gray-200 rounded-2xl rounded-tl-sm"
        } ${isOnlyVoice ? "p-1.5" : "px-3 py-2.5"}`}
      >
        {isOnlyVoice ? (
          <div className="w-full max-w-full overflow-hidden min-w-0 rounded-xl">
            <VoicePlayer file={voiceFile} />
          </div>
        ) : (
          <>
            {msg.pinned && (
              <div className={`flex items-center gap-1.5 text-[10px] italic opacity-90 mb-1.5 px-1 font-bold ${isMe ? "text-white" : "text-[#1D9BF0]"}`}>
                <Pin size={12} className="fill-current" /> Pinned
              </div>
            )}

            {msg.is_forwarded && (
              <div className={`flex items-center gap-1.5 text-[10px] italic opacity-80 mb-1.5 px-1 font-bold ${isMe ? "text-blue-100" : "text-gray-400"}`}>
                <ChevronsRight size={14} /> Forwarded
              </div>
            )}

            {msg.quoted_message_text && (
              <div
                onClick={handleScrollToQuoted}
                className={`mb-2 p-2 rounded-xl border-l-4 cursor-pointer transition-colors ${
                  isMe ? "bg-white/20 border-white hover:bg-white/30" : "bg-gray-50 border-[#1D9BF0] hover:bg-gray-100"
                }`}
              >
                <div className={`font-black text-[10px] mb-1 ${isMe ? "text-white" : "text-[#1D9BF0]"}`}>Replying to</div>
                <div className={`text-[12px] truncate font-medium ${isMe ? "text-blue-50" : "text-gray-600"}`}>
                  {msg.quoted_message_text}
                </div>
              </div>
            )}

            {hasAttachments && (
              <div className="-mx-2 -mt-1 mb-1 overflow-hidden rounded-xl">
                <MediaGallery
                  attachments={msg.attachments.filter((a) => {
                    const isAudio = a.name?.includes("voice-") || a.title?.includes("voice-") || a.mime_type?.startsWith("audio/") || a.asset_url?.endsWith(".webm");
                    const isDocument = a.type === "file" && !a.mime_type?.startsWith("image/") && !a.mime_type?.startsWith("video/");
                    return !isAudio && !isDocument && linkUrl === null;
                  })}
                  senderName={senderName}
                  senderAvatar={senderAvatar}
                  timestamp={galleryDate}
                />

                {msg.attachments
                  .filter((a) => a.type === "file" && !a.mime_type?.startsWith("audio/") && !a.mime_type?.startsWith("image/") && !a.mime_type?.startsWith("video/"))
                  .map((doc, i) => {
                    const fileExt = doc.mime_type?.split('/')[1]?.toUpperCase() || doc.name?.split('.').pop()?.toUpperCase() || 'FILE';
                    
                    return (
                    <div 
                      key={i} 
                      onClick={() => window.open(doc.asset_url, "_blank")}
                      className={`mx-2 my-1.5 p-2 rounded-xl flex items-center gap-2.5 cursor-pointer transition-all shadow-sm ${
                        isMe 
                          ? "bg-white/20 hover:bg-white/30 text-white" 
                          : "bg-gray-50 hover:bg-gray-100 border border-gray-100 text-gray-800"
                      }`}
                    >
                      <div className="bg-white p-2 rounded-lg shrink-0 flex items-center justify-center shadow-sm">
                        <FileText size={18} className={isMe ? "text-[#1D9BF0]" : "text-gray-500"} strokeWidth={2.5} />
                      </div>
                      <div className="flex flex-col min-w-0 pr-2">
                        <span className={`text-[13px] font-bold truncate leading-tight mb-0.5 ${isMe ? "text-white" : "text-gray-900"}`}>
                          {doc.title || doc.name || "Document"}
                        </span>
                        <span className={`text-[10px] font-black uppercase tracking-wider opacity-90 ${isMe ? "text-blue-100" : "text-gray-400"}`}>
                          {doc.file_size ? `${(doc.file_size / 1024).toFixed(1)} KB` : "FILE"} • {fileExt}
                        </span>
                      </div>
                    </div>
                  )})}

                {msg.attachments
                  .filter((a) => a.name?.includes("voice-") || a.title?.includes("voice-") || a.mime_type?.startsWith("audio/") || a.asset_url?.endsWith(".webm"))
                  .map((af, i) => <VoicePlayer key={i} file={af} />)}
              </div>
            )}

            {msg.text && (
              <div className="flex flex-col gap-1 min-w-0 w-full px-1">
                {linkUrl && (
                  <div className="mb-2 w-full max-w-[400px] overflow-hidden rounded-xl border border-gray-100">
                    <LinkPreview url={linkUrl} />
                  </div>
                )}

                <div
                  className={`text-[15px] font-medium leading-[22px] whitespace-pre-wrap ${isMe ? "text-white" : "text-gray-800"}`}
                  style={{ overflowWrap: "anywhere", wordBreak: "break-word", display: "block", maxWidth: linkUrl ? "400px" : "100%" }}
                >
                  <Linkify text={msg.text} />
                </div>
              </div>
            )}
          </>
        )}

        {!isOnlyVoice && (
          <div className="flex justify-end items-end gap-1.5 px-1 pt-1 min-h-[15px] mt-0.5">
            {(msg.starred_by || []).includes(currentUserId) && (
              <Star size={12} className="text-[#F91880] fill-[#F91880] mb-[2px]" />
            )}
            <span className={`text-[10px] font-bold tracking-wide ${isMe ? "text-blue-100" : "text-gray-400"}`}>
              {new Date(msg.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
        )}

        <ReactionBadge msg={msg} />
      </div>

      {!isMe && (
        <div className="relative shrink-0 flex items-start mt-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowMenu(!showMenu);
              setShowEmojiPicker(false);
            }}
            className="p-1.5 rounded-full bg-white shadow-sm border border-gray-200 hover:bg-gray-50 transition-all text-gray-400 hover:text-black"
          >
            <ChevronDown size={18} strokeWidth={2.5} />
          </button>

          {showMenu && (
            <div ref={menuRef} className="absolute top-9 right-0 w-[180px] bg-white py-1.5 rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.15)] z-[999] flex flex-col animate-in fade-in zoom-in-95 border border-gray-100 origin-top-right">
              <MenuItem icon={Reply} label="Reply" onClick={() => { onReply(); setShowMenu(false); }} />
              <MenuItem icon={Copy} label="Copy text" onClick={handleCopy} />
              <MenuItem icon={Smile} label="React" onClick={() => { setShowEmojiPicker(true); setShowMenu(false); }} />
              {hasAttachments && !linkUrl && (
                <MenuItem icon={Download} label="Download" onClick={() => { onDownload(); setShowMenu(false); }} />
              )}
              <MenuItem icon={CornerUpRight} label="Forward" onClick={() => { onForward(); setShowMenu(false); }} />
              <MenuItem icon={Pin} label={msg.pinned ? "Unpin" : "Pin message"} onClick={() => { onPin(); setShowMenu(false); }} />
              <MenuItem icon={Star} label={(msg.starred_by || []).includes(currentUserId) ? "Unstar" : "Star"} onClick={() => { onStar(); setShowMenu(false); }} />
            </div>
          )}

          {showEmojiPicker && (
            <div ref={pickerRef} className="absolute top-9 right-0 z-[999] shadow-[0_8px_30px_rgba(0,0,0,0.15)] rounded-2xl overflow-hidden border border-gray-100 animate-in fade-in origin-top-right">
              <EmojiPicker onEmojiClick={(e) => { if (onReact) onReact(e.unified); setShowEmojiPicker(false); }} width={280} height={350} theme="light" />
            </div>
          )}
        </div>
      )}
    </div>
  );
};