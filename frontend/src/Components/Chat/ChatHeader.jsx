import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { CallButtons } from '../Call/CallButtons';

export const ChatHeader = ({ 
  onBack, 
  otherMember, 
  isOnline, 
  typingUser, 
  channel, 
  videoClient, 
  currentUserId, 
  authUser, 
  navigate 
}) => {
  return (
    <header className="h-[76px] bg-white/90 backdrop-blur-md border-b border-gray-200 flex items-center justify-between px-4 z-[20] shrink-0 shadow-sm">
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="md:hidden p-2 text-gray-500 hover:text-black hover:bg-gray-50 rounded-full transition-colors"
        >
          <ArrowLeft size={22} />
        </button>
        
        <div className="relative">
          <img
            src={otherMember?.user?.image || "https://ui-avatars.com/api/?name=User&background=random"}
            className="w-11 h-11 rounded-full object-cover border border-gray-200 bg-gray-50"
            alt="Avatar"
          />
          {isOnline && (
            <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-[2.5px] border-white rounded-full shadow-sm animate-in zoom-in"></div>
          )}
        </div>

        <div className="flex flex-col">
          <h3 className="font-bold text-black text-[16px] leading-none mb-1">
            {channel.data.name || otherMember?.user?.name}
          </h3>
          {typingUser ? (
            <span className="text-[12px] text-[#F91880] font-bold animate-pulse">
              typing...
            </span>
          ) : (
            <span className={`text-[12px] font-medium ${isOnline ? "text-green-600" : "text-gray-500"}`}>
              {isOnline ? "Online" : "Offline"}
            </span>
          )}
        </div>
      </div>

      <CallButtons
        videoClient={videoClient}
        channel={channel}
        currentUserId={currentUserId}
        authUser={authUser}
        navigate={navigate}
      />
    </header>
  );
};