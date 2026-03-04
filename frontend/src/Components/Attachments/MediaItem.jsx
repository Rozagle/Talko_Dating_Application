import React, { useState } from "react";
import { Play } from "lucide-react";
import { Item } from "react-photoswipe-gallery";

export const MediaItem = ({ file, isInGrid }) => {
  const isVideo = file.mime_type?.startsWith("video/");
  const [dimensions, setDimensions] = useState({ width: 1280, height: 720 });

  const videoHtml = isVideo ? `
    <div class="pswp__video-container" style="width:100%; height:100%; display:flex; align-items:center; justify-content:center; background:#000;">
      <video 
        src="${file.asset_url}" 
        controls 
        playsinline
        style="max-width:100%; max-height:100%; border:none; outline:none;"
      ></video>
    </div>
  ` : null;

  return (
    <Item
      original={isVideo ? undefined : (file.asset_url || file.image_url)}
      thumbnail={file.image_url || file.asset_url}
      width={dimensions.width}
      height={dimensions.height}
      html={videoHtml}
    >
      {({ ref, open }) => (
        <div 
          ref={ref} 
          onClick={open}
          className="w-full h-full relative cursor-pointer group overflow-hidden"
        >
          {isVideo ? (
            <div className="w-full h-full relative bg-gray-50">
              <video 
                src={file.asset_url} 
                className={`w-full pointer-events-none ${isInGrid ? 'h-full object-cover' : 'h-auto max-h-[400px] object-contain'} opacity-95 group-hover:scale-105 transition-transform duration-500`} 
                preload="metadata" 
                muted 
              />
              
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/5 group-hover:bg-black/10 transition-colors duration-300">
                <div className="w-14 h-14 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-[0_4px_15px_rgba(0,0,0,0.15)] group-hover:scale-110 group-hover:bg-white transition-all duration-300">
                  <Play className="text-[#1D9BF0] fill-[#1D9BF0] ml-1" size={24} />
                </div>
              </div>
            </div>
          ) : (
            <div className="w-full h-full relative bg-gray-50">
              <img 
                src={file.image_url || file.asset_url}
                className={`w-full pointer-events-none ${isInGrid ? 'h-full object-cover' : 'h-auto max-h-[500px] object-contain'} group-hover:scale-105 transition-transform duration-500`} 
                alt="media"
                onLoad={(e) => {
                  setDimensions({
                    width: e.target.naturalWidth,
                    height: e.target.naturalHeight
                  });
                }}
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300 pointer-events-none" />
            </div>
          )}
        </div>
      )}
    </Item>
  );
};