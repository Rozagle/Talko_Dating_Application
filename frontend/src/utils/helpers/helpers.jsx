/* eslint-disable react-refresh/only-export-components */
import React, { useState, useRef, useEffect } from "react";
import { Play, Pause, Mic } from "lucide-react";
import { INTEREST_CATEGORIES } from '../../constants/profileOptions';
import { LANGUAGES } from "../../constants/language";

export const Linkify = ({ text }) => {
  if (!text) return null;
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const parts = text.split(urlRegex);
  return (
    <span className="break-words w-full inline">
      {parts.map((part, i) =>
        urlRegex.test(part) ? (
          <a 
            key={i} 
            href={part} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-inherit underline font-bold hover:opacity-80 break-all inline transition-opacity" 
            onClick={(e) => e.stopPropagation()}
          >
            {part}
          </a>
        ) : (
          <span key={i} className="inline">{part}</span>
        )
      )}
    </span>
  );
};

export const downloadFile = async (urlOrAttachments, fileName) => {
  if (Array.isArray(urlOrAttachments)) {
    for (const file of urlOrAttachments) {
      const url = file.asset_url || file.image_url;
      const name = file.title || file.name || file.fallback || 'talko_file';
      if (!url) continue;
      
      try {
        const response = await fetch(url, { mode: 'cors' });
        const blob = await response.blob();
        const blobUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.setAttribute('download', name);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(blobUrl);
        
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (error) {
        window.open(url, '_blank');
      }
    }
    return;
  }

  if (!urlOrAttachments) return;
  try {
    const response = await fetch(urlOrAttachments, { mode: 'cors' });
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.setAttribute('download', fileName || 'talko_file');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);
  } catch (error) {
    window.open(urlOrAttachments, '_blank');
  }
};

export const VoicePlayer = ({ file }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef(new Audio(file.asset_url || URL.createObjectURL(file)));

  useEffect(() => {
    const audio = audioRef.current;
    const setAudioData = () => setDuration(audio.duration);
    const setAudioTime = () => setCurrentTime(audio.currentTime);

    audio.addEventListener('loadedmetadata', setAudioData);
    audio.addEventListener('timeupdate', setAudioTime);
    audio.addEventListener('ended', () => setIsPlaying(false));

    return () => {
      audio.removeEventListener('loadedmetadata', setAudioData);
      audio.removeEventListener('timeupdate', setAudioTime);
      audio.pause();
    };
  }, []);

  const formatTime = (time) => {
    if (isNaN(time)) return "0:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex items-center gap-3 p-1 min-w-[240px] select-none text-current">
      
      <button 
        onClick={(e) => { e.stopPropagation(); isPlaying ? audioRef.current.pause() : audioRef.current.play(); setIsPlaying(!isPlaying); }} 
        className="w-10 h-10 shrink-0 bg-black/10 hover:bg-black/20 rounded-full flex items-center justify-center transition-colors"
      >
        {isPlaying ? (
          <Pause size={18} className="fill-current text-current" />
        ) : (
          <Play size={18} className="fill-current text-current ml-0.5" />
        )}
      </button>

      <div className="flex-1 flex flex-col gap-1.5">
        <div className="flex items-center gap-[3px] h-6 px-1">
          {[...Array(35)].map((_, i) => {
            const isPlayed = (i / 35) < (currentTime / duration);
            return (
              <div 
                key={i} 
                className={`w-[3px] rounded-full transition-all duration-300 bg-current ${isPlayed ? 'opacity-90' : 'opacity-20'}`} 
                style={{ height: `${Math.random() * 80 + 20}%` }} 
              />
            );
          })}
        </div>
        
        <div className="text-[11px] font-bold font-mono px-1 opacity-70 tracking-wider flex items-center gap-1">
          <span>{formatTime(currentTime)}</span>
          <span className="opacity-50">/</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>
    </div>
  );
};

export const getCountryCode = (location) => {
  if (!location) return null;
  const loc = location.toLowerCase().trim();
  const countryCodes = {
    "turkey": "tr", "türkiye": "tr", "istanbul": "tr",
    "germany": "de", "almanya": "de",
    "usa": "us", "america": "us", "uk": "gb", "england": "gb",
    "france": "fr", "italy": "it", "spain": "es",
    "netherlands": "nl", "russia": "ru", "japan": "jp", "canada": "ca",
    "switzerland": "ch", "sweden": "se"
  };
  for (const [key, code] of Object.entries(countryCodes)) {
    if (loc.includes(key)) return code;
  }
  return null; 
};

export const formatDistance = (meters) => {
  if (!meters && meters !== 0) return null;
  const km = meters / 1000;
  if (km < 1) return "Less than 1 km away";
  return `${Math.round(km)} km away`;
};

export const hasData = (val) => {
  if (Array.isArray(val)) return val.length > 0;
  return val !== null && val !== undefined && val !== "";
};

export const formatLanguage = (langCode) => {
  if (!langCode) return "";
  const code = langCode.toLowerCase().trim();
  
  const foundLang = LANGUAGES.find(lang => lang.code.toLowerCase() === code);
  
  return foundLang ? foundLang.name : langCode.toUpperCase();
};

export const getInterestDetails = (interestId) => {
  for (const cat of INTEREST_CATEGORIES) {
    const found = cat.items.find(item => item.id === interestId || item.label.toLowerCase() === interestId.toLowerCase());
    if (found) return { category: cat.title, ...found };
  }
  return { category: "Other", icon: "✨", label: interestId };
};

export function formatTime(d) {
  if (!d) return "";
  const date = new Date(d);
  const now = new Date();
  if (date.toDateString() === now.toDateString())
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}