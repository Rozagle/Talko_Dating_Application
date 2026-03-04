import React, { useState, useRef, useEffect } from "react";
import { Trash2, Send, Mic } from "lucide-react";

export const VoiceRecorder = ({ onRecordingComplete, onCancel }) => {
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);
  const isCancelledRef = useRef(false);

  useEffect(() => {
    startRecording();
    return () => {
      clearInterval(timerRef.current);
      stopMediaTracks();
    };
  }, []);

  const stopMediaTracks = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.stream) {
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];
      isCancelledRef.current = false;

      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      mediaRecorderRef.current.onstop = () => {
        if (isCancelledRef.current) {
          audioChunksRef.current = [];
          return;
        }

        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioFile = new File([audioBlob], `voice-${Date.now()}.webm`, { type: 'audio/webm' });
        onRecordingComplete(audioFile);
        stopMediaTracks();
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      timerRef.current = setInterval(() => setRecordingDuration(prev => prev + 1), 1000);
    } catch (err) {
      console.error("Mikrofon hatası:", err);
      onCancel();
    }
  };

  const handleCancel = () => {
    isCancelledRef.current = true; 
    if (mediaRecorderRef.current) mediaRecorderRef.current.stop();
    clearInterval(timerRef.current);
    onCancel(); 
  };

  const handleFinish = () => {
    if (mediaRecorderRef.current) mediaRecorderRef.current.stop();
    clearInterval(timerRef.current);
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex items-center justify-between w-full px-2 py-2 bg-white border border-gray-200 shadow-sm rounded-full animate-in fade-in slide-in-from-bottom-2">
      <div className="flex items-center gap-3 flex-1 w-full">
        
        <button 
          type="button" 
          onClick={handleCancel} 
          className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 text-gray-500 hover:bg-red-50 hover:text-red-500 transition-colors shrink-0"
        >
          <Trash2 size={18} strokeWidth={2.5} />
        </button>

        <div className="flex items-center gap-3 bg-gray-50 rounded-full px-4 py-2 flex-1 border border-gray-100 overflow-hidden">
          
          <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.6)] shrink-0" />
          
          <span className="text-gray-900 font-black font-mono text-[15px] min-w-[42px] tracking-tight">
            {formatDuration(recordingDuration)}
          </span>
          
          <div className="flex items-center gap-[3px] h-5 flex-1 justify-center overflow-hidden px-2">
            {[...Array(25)].map((_, i) => (
              <div 
                key={i} 
                className="w-[3px] bg-[#1D9BF0] rounded-full transition-all duration-150 opacity-80"
                style={{ height: `${Math.random() * 80 + 20}%` }} 
              />
            ))}
          </div>
        </div>

        <button 
          type="button" 
          onClick={handleFinish} 
          className="w-10 h-10 flex items-center justify-center bg-[#1D9BF0] text-white rounded-full shadow-sm hover:bg-[#1A8CD8] transition-all active:scale-95 shrink-0"
        >
          <Send size={16} strokeWidth={2.5} className="ml-0.5" />
        </button>
      </div>
    </div>
  );
};