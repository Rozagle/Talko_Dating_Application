import { useState, useRef, useEffect } from "react";
import {
  Paperclip,
  Smile,
  Send,
  X,
  FileText,
  Music,
  Play,
  Link as LinkIcon,
  Mic,
  Reply,
  Loader2
} from "lucide-react";
import EmojiPicker from "emoji-picker-react";
import { VoiceRecorder } from "./VoiceRecorder"; 

export const MessageInputBox = ({
  messageInput,
  setMessageInput,
  selectedFiles,
  setSelectedFiles,
  handleSend,
  isUploading,
  channel,
  replyingTo,
  setReplyingTo,
}) => {
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [dismissedLink, setDismissedLink] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const fileInputRef = useRef(null);

  const urlRegex = /(https?:\/\/[^\s]+)/;
  const match = messageInput.match(urlRegex);
  const detectedUrl = match ? match[0] : null;

  useEffect(() => {
    if (!detectedUrl) setDismissedLink(null);
  }, [detectedUrl]);

  const handleInputChange = (e) => {
    setMessageInput(e.target.value);
    if (channel) channel.keystroke();
  };

  const removeFile = (indexToRemove) => {
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files);
    if (newFiles.length > 0) {
      setSelectedFiles(prev => [...prev, ...newFiles]);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleVoiceUpload = (audioFile) => {
    setSelectedFiles(prev => [...prev, audioFile]);
    setIsRecording(false);
  };

  return (
    <div className="p-3 bg-white border-t border-gray-200 relative z-40 p-2 sm:p-3">
      
      {replyingTo && (
        <div className="mb-2 p-2 bg-gray-50 border-l-[3px] border-[#1D9BF0] rounded-r-lg flex justify-between items-center max-w-4xl mx-auto">
          <div className="flex gap-2 overflow-hidden">
             <Reply size={16} className="text-[#1D9BF0] mt-0.5 shrink-0" />
             <div className="min-w-0">
                <p className="text-[10px] font-black text-[#1D9BF0] uppercase tracking-widest">Replying To</p>
                <p className="text-[13px] text-gray-700 truncate font-medium">
                  {replyingTo.text || "Media file"}
                </p>
             </div>
          </div>
          <button onClick={() => setReplyingTo(null)} className="p-1 hover:bg-gray-200 rounded-full text-gray-400 shrink-0">
            <X size={16} strokeWidth={2.5} />
          </button>
        </div>
      )}

      {detectedUrl && dismissedLink !== detectedUrl && (
        <div className="mb-2 p-2 bg-gray-900 rounded-xl flex items-center justify-between mx-auto max-w-4xl animate-in fade-in slide-in-from-bottom-2">
          <div className="flex items-center gap-2 text-gray-300 overflow-hidden min-w-0">
            <div className="p-1.5 bg-white/10 rounded-lg shrink-0">
              <LinkIcon size={14} className="text-white" />
            </div>
            <span className="text-[13px] font-medium truncate text-white">
              {new URL(detectedUrl).hostname.replace("www.", "")}
            </span>
          </div>
          <button type="button" onClick={() => setDismissedLink(detectedUrl)} className="text-gray-400 hover:text-white p-1 shrink-0">
            <X size={16} strokeWidth={2.5} />
          </button>
        </div>
      )}

      {selectedFiles.length > 0 && (      
        <div className="flex flex-nowrap gap-2 mb-2 overflow-x-auto w-full pb-1 scroll-smooth max-w-4xl mx-auto [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-gray-300 hover:[&::-webkit-scrollbar-thumb]:bg-gray-400 [&::-webkit-scrollbar-thumb]:rounded-full">
          {selectedFiles.map((file, i) => {
            const isImage = file.type.startsWith("image/");
            const isVideo = file.type.startsWith("video/");
            const isAudio = file.type.startsWith("audio/");

            return (
              
              <div key={i} className="relative shrink-0 w-[60px] h-[60px] sm:w-[72px] sm:h-[72px] rounded-xl overflow-hidden bg-gray-50 border border-gray-200 flex flex-col items-center justify-center group">
                {isImage && <img src={URL.createObjectURL(file)} className="w-full h-full object-cover" alt="preview" />}
                {isVideo && 
                <div className="w-full h-full relative bg-black">
                  <video src={URL.createObjectURL(file)} className="w-full h-full object-cover opacity-60" />
                  <Play size={16} className="absolute inset-0 m-auto text-white fill-white" />
                </div>}
                {isAudio && (
                  <>
                    <Music size={20} className="text-[#1D9BF0] mb-1" />
                    <span className="text-[8px] font-bold text-gray-500 truncate w-full px-1 text-center">{file.name}</span>
                  </>
                )}
                {!isImage && !isVideo && !isAudio && <FileText size={20} className="text-gray-400" />}
                
                <button type="button" onClick={() => removeFile(i)} className="absolute top-0.5 right-0.5 bg-white text-red-500 shadow-sm rounded-full p-0.5 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                  <X size={12} strokeWidth={3} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex items-end gap-2 max-w-4xl mx-auto w-full">
        
        {!isRecording && (
          <>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" multiple />
            <button onClick={() => fileInputRef.current?.click()} className="p-2 sm:p-2.5 text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors shrink-0 mb-0.5">
              <Paperclip size={20} className="sm:w-[22px] sm:h-[22px]" strokeWidth={2} />
            </button>
          </>
        )}

        <form
          onSubmit={(e) => {
            handleSend(e);
            setShowEmojiPicker(false);
          }}
          className="flex-1 flex gap-2 relative items-center min-w-0"
        >
          <div className={`flex-1 relative flex items-center bg-gray-100 border border-transparent focus-within:bg-white focus-within:border-[#1D9BF0] focus-within:ring-2 focus-within:ring-[#1D9BF0]/20 rounded-full h-[42px] sm:h-[50px] transition-all duration-200 overflow-hidden min-w-0 ${isRecording ? 'bg-transparent border-none' : ''}`}>
            
            {isRecording ? (
              <VoiceRecorder 
                onRecordingComplete={handleVoiceUpload} 
                onCancel={() => setIsRecording(false)} 
              />
            ) : (
              <>
                <input
                  type="text"
                  value={messageInput}
                  onChange={handleInputChange}
                  placeholder={isUploading ? "Sending..." : "Type a message..."}
                  disabled={isUploading}
                  className="w-full bg-transparent pl-4 pr-10 sm:pl-5 sm:pr-12 h-full focus:outline-none text-[14px] sm:text-[15px] text-gray-900 placeholder:text-gray-500"
                />
                <button
                  type="button"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="absolute right-2 sm:right-3 text-gray-400 hover:text-[#F91880] transition-colors"
                >
                  <Smile size={20} className="sm:w-[24px] sm:h-[24px]" strokeWidth={2} />
                </button>
              </>
            )}
          </div>

          {!isRecording && (
            <button
              type={messageInput.trim() || selectedFiles.length > 0 ? "submit" : "button"}
              onClick={() => {
                if (!messageInput.trim() && selectedFiles.length === 0) {
                  setIsRecording(true);
                }
              }}
              disabled={isUploading}
              className={`shrink-0 w-[42px] h-[42px] sm:w-[50px] sm:h-[50px] rounded-full flex items-center justify-center transition-all duration-200 active:scale-95 ${
                messageInput.trim() || selectedFiles.length > 0
                  ? "bg-[#1D9BF0] text-white hover:bg-[#1A8CD8] shadow-sm"
                  : "bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-gray-700"
              }`}
            >
              {isUploading ? (
                <Loader2 className="animate-spin text-white" size={18} />
              ) : messageInput.trim() || selectedFiles.length > 0 ? (
                <Send size={18} className="sm:w-[20px] sm:h-[20px] ml-0.5" strokeWidth={2.5} />
              ) : (
                <Mic size={20} className="sm:w-[22px] sm:h-[22px]" strokeWidth={2} />
              )}
            </button>
          )}
        </form>
      </div>

      {showEmojiPicker && (
        <div className="absolute bottom-[70px] sm:bottom-[80px] right-0 sm:right-4 z-[100] shadow-xl rounded-3xl overflow-hidden border border-gray-100 animate-in fade-in slide-in-from-bottom-5 mx-2 sm:mx-0">
          <EmojiPicker
            onEmojiClick={(e) => setMessageInput((prev) => prev + e.emoji)}
            width={typeof window !== "undefined" && window.innerWidth < 450 ? window.innerWidth - 20 : 350}
            height={400}
            theme="light"
            lazyLoadEmojis={true}
          />
        </div>
      )}
    </div>
  );
};