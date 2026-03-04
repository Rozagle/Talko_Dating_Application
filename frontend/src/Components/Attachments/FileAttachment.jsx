import { FileText, Music } from "lucide-react";

export const FileAttachment = ({ file }) => {
  const isAudio = file.mime_type?.startsWith("audio/");
  
  return (
    <div className="flex items-center gap-3 p-3 bg-black/5 rounded-xl border border-black/5 backdrop-blur-sm mt-1">
      
      <div className="p-2 bg-white rounded-lg shadow-sm shrink-0">
        {isAudio ? (
          <Music size={20} className="text-[#1D9BF0]" />
        ) : (
          <FileText size={20} className="text-[#1D9BF0]" />
        )}
      </div>
      
      <div className="flex flex-col overflow-hidden text-current">
        <span className="truncate font-bold text-[13px] w-full max-w-[180px] opacity-90">
          {file.title || "Document"}
        </span>
        <span className="text-[10px] font-bold opacity-60 mt-0.5 uppercase tracking-wider">
          {isAudio ? "Audio File" : "Document"}
        </span>
      </div>

    </div>
  );
};