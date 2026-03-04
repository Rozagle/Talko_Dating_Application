import React, { useCallback } from 'react';
import { Gallery } from 'react-photoswipe-gallery';
import { MediaItem } from './MediaItem';
import { FileAttachment } from './FileAttachment';
import 'photoswipe/dist/photoswipe.css'; 

export const MediaGallery = ({ attachments, senderName, senderAvatar, timestamp }) => {
  if (!attachments || attachments.length === 0) return null;

  const media = attachments.filter(f => 
  (f.asset_url || f.image_url) && 
  (f.type === 'image' || f.mime_type?.startsWith('image/') || f.mime_type?.startsWith('video/'))
);

  const others = attachments.filter(f => !media.includes(f));
  const mediaCount = media.length;
  const displayLimit = 4;
  const extraCount = mediaCount - displayLimit;

  let containerClasses = "w-full max-w-[320px] flex flex-col gap-1"; 
  if (mediaCount >= 4) {
    containerClasses = "w-full max-w-[320px] aspect-square grid grid-cols-2 gap-[2px]";
  }

  const handleInit = useCallback((pswp) => {

    pswp.on('beforeChange', () => {
      const videos = document.querySelectorAll('.pswp__video-container video');
      videos.forEach(v => {
        v.pause();
        v.currentTime = 0;
      });
    });

    pswp.on('contentActivate', ({ content }) => {
      if (content.data && content.data.html) {
        const videoEl = content.element.querySelector('video');
        if (videoEl) {
          videoEl.play().catch(err => console.log("Otomatik oynatma engellendi:", err));
        }
      }
    });

    pswp.on('uiRegister', () => {
      pswp.ui.registerElement({
        name: 'custom-header',
        className: 'pswp__custom-header',
        order: 0,
        isButton: false,
        appendTo: 'bar',
        html: `
            <img src="${senderAvatar || 'https://avatar.iran.liara.run/public'}" style="width: 30px; height: 30px; border-radius: 50%; object-fit: cover;" />
            <div style="display: flex; flex-direction: column; margin-left: 10px; line-height: 1.2;">
              <span style="font-weight: 700; font-size: 14px; color: white;">${senderName}</span>
              <span style="font-size: 11px; color: #ccc;">${timestamp}</span>
            </div>
        `
      });
    });
  }, [senderName, senderAvatar, timestamp]);

  return (
    <div className="flex flex-col w-full">
      {mediaCount > 0 && (
        <Gallery options={{ bgOpacity: 0.98, padding: { top: 60, bottom: 60, left: 0, right: 0 } }} onInit={handleInit}>
          <div className={`overflow-hidden rounded-2xl mt-1 border border-gray-200/60 shadow-sm ${containerClasses}`}>
            {media.map((file, index) => {
              const isVisible = mediaCount < 4 ? true : index < displayLimit;
              const isInGrid = mediaCount >= 4;
              
              const uniqueKey = `${file.id || 'file'}-${index}`;

              return (
                <div 
                  key={uniqueKey} 
                  className={`${isInGrid ? 'relative w-full h-full' : 'w-full h-auto'} bg-[#1a1a1a] group overflow-hidden ${!isVisible ? 'hidden' : ''}`}
                >
                  <MediaItem file={file} isInGrid={isInGrid} />
                  
                  {isInGrid && index === 3 && extraCount > 0 && (
                    <div className="absolute inset-0 bg-black/50 hover:bg-black/60 transition-colors flex items-center justify-center text-white font-bold text-2xl z-10 pointer-events-none backdrop-blur-[2px]">
                      +{extraCount + 1}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Gallery>
      )}

      {others.length > 0 && (
        <div className="flex flex-col gap-1 mt-1">
          {others.map((file, i) => <FileAttachment key={i} file={file} />)}
        </div>
      )}
    </div>
  );
};