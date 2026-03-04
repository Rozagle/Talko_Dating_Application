import { useMemo } from "react";
import { useCallStateHooks, ParticipantView } from "@stream-io/video-react-sdk";
import { MicOff } from "lucide-react";

export const CustomVideoGrid = () => {
  const { useParticipants } = useCallStateHooks();
  const participants = useParticipants();

  const uniqueParticipants = useMemo(() => {
    const seen = new Set();
    return participants.filter(p => {
      if (seen.has(p.userId)) return false;
      seen.add(p.userId);
      return true;
    });
  }, [participants]);

  const participantCount = uniqueParticipants.length;

  return (
    <div className="w-full h-full flex flex-col lg:flex-row items-center justify-center gap-2 lg:gap-4 p-0 lg:p-8">
      {uniqueParticipants.map((participant) => (
        <div 
          key={participant.sessionId} 
          className={`relative overflow-hidden shadow-2xl bg-gray-900 transition-all duration-700 ease-out border-b lg:border border-white/10
            ${participantCount === 1 
                ? 'w-full h-full rounded-none lg:rounded-[2.5rem]' 
                : 'w-full h-1/2 lg:w-[48%] lg:h-auto lg:aspect-video rounded-none lg:rounded-[2.5rem]' 
            }
          `}
        >
          <ParticipantView 
            participant={participant} 
            trackType="videoTrack" 
            className="w-full h-full object-cover" 
            ParticipantViewUI={() => {
              const isMicOff = !participant.publishedTracks?.includes('audio') && !participant.publishedTracks?.includes(1);
              return (
                <div className="absolute bottom-4 left-4 lg:bottom-6 lg:left-6 bg-black/60 backdrop-blur-md px-3 py-1.5 lg:px-4 lg:py-2 rounded-xl border border-white/10 flex items-center gap-2 z-[50] shadow-lg">
                  <span className="text-white font-bold text-xs lg:text-sm tracking-wide truncate max-w-[150px]">
                    {participant.name} {participant.isLocalParticipant && "(You)"}
                  </span>
                  {isMicOff && (
                    <div className="bg-red-500/80 p-1 rounded-full flex items-center justify-center">
                      <MicOff size={12} className="text-white" strokeWidth={3} />
                    </div>
                  )}
                </div>
              );
            }}
          />
        </div>
      ))}
    </div>
  );
};