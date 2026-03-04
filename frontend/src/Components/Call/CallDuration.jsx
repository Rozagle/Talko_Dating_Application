import { useEffect, useState } from "react";
import { useCallStateHooks } from "@stream-io/video-react-sdk";

export const CallDuration = ({ onDurationUpdate }) => {
  const { useCallSession } = useCallStateHooks();
  const session = useCallSession();
  const [duration, setDuration] = useState("00:00");

  useEffect(() => {
    if (!session?.started_at && !session?.live_started_at) return;
    const startTime = new Date(session.live_started_at || session.started_at);
    
    const updateTimer = () => {
      const now = new Date();
      const diffInSeconds = Math.floor((now - startTime) / 1000);
      if (diffInSeconds >= 0) {
        if (onDurationUpdate) onDurationUpdate(diffInSeconds); 
        const m = Math.floor(diffInSeconds / 60).toString().padStart(2, '0');
        const s = (diffInSeconds % 60).toString().padStart(2, '0');
        setDuration(`${m}:${s}`);
      }
    };
    
    updateTimer(); 
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [session, onDurationUpdate]);

  return (
    <span className="font-mono text-xl font-bold tracking-widest text-[#1D9BF0]">
      {duration}
    </span>
  );
};