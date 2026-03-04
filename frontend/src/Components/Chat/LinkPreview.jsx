import React, { useState, useEffect } from 'react';
import { Play } from 'lucide-react';

export const LinkPreview = ({ url }) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const getDomain = (url) => {
    try {
      const hostname = new URL(url).hostname;
      return hostname.replace('www.', '').toUpperCase();
    } catch (e) {
      return '';
    }
  };

  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      if (!url) return;
      setLoading(true);
      setError(false);

      try {
        const encodedUrl = encodeURIComponent(url);
        const response = await fetch(`https://api.microlink.io/?url=${encodedUrl}&palette=true&video=true`);
        const json = await response.json();

        if (json.status === 'success' && isMounted) {
          setData(json.data);
        } else {
          setError(true);
        }
      } catch (err) {
        if (isMounted) setError(true);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchData();
    return () => { isMounted = false; };
  }, [url]);

  if (loading) {
    return (
      <div className="w-full max-w-[320px] bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-sm animate-pulse select-none mb-1">
        <div className="h-[180px] bg-gray-100 w-full" />
        <div className="p-3 space-y-2.5 bg-white">
          <div className="h-4 bg-gray-200 rounded-md w-3/4" />
          <div className="h-3 bg-gray-100 rounded-md w-full" />
          <div className="h-3 bg-gray-100 rounded-md w-1/2" />
        </div>
      </div>
    );
  }

  if (error || !data) return null;

  const { title, description, image, logo } = data;
  const domain = getDomain(url);
  const isVideoPlatform = domain.includes('YOUTUBE') || domain.includes('INSTAGRAM') || domain.includes('TIKTOK');

  return (
    <div className="w-full max-w-[400px] group select-none mb-1">
      <a 
        href={url} 
        target="_blank" 
        rel="noopener noreferrer"
        className="block bg-white rounded-2xl overflow-hidden border border-gray-200 hover:border-[#1D9BF0] hover:shadow-md transition-all duration-300 shadow-sm"
        onClick={(e) => e.stopPropagation()}
      >
        {image && image.url && (
          <div className="relative w-full h-[180px] sm:h-[200px] bg-gray-50 overflow-hidden border-b border-gray-100">
            <img 
              src={image.url} 
              alt={title} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
            />
            {isVideoPlatform && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/20 transition-colors">
                <div className="w-12 h-12 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center shadow-[0_4px_15px_rgba(0,0,0,0.2)] group-hover:scale-110 group-hover:bg-white transition-all duration-300">
                  <Play size={20} className="fill-[#1D9BF0] text-[#1D9BF0] ml-1" />
                </div>
              </div>
            )}
          </div>
        )}

        <div className="p-3.5 flex flex-col bg-white">
          
          {title && (
            <h3 className="text-black font-bold text-[14px] leading-[20px] mb-1.5 whitespace-normal break-words line-clamp-2 group-hover:text-[#1D9BF0] transition-colors">
              {title}
            </h3>
          )}
          
          {description && (
            <p className="text-gray-500 text-[12px] font-medium leading-[18px] mb-3 whitespace-normal break-words line-clamp-2">
              {description}
            </p>
          )}

          <div className="flex items-center gap-2 mt-auto pt-2 border-t border-gray-100">
            {logo && logo.url ? (
              <img src={logo.url} alt="" className="w-4 h-4 rounded-[4px] object-contain bg-white shadow-sm border border-gray-100" />
            ) : (
              <div className="w-4 h-4 rounded-[4px] bg-gray-100 flex items-center justify-center text-[9px] font-bold text-gray-400">#</div>
            )}
            <span className="text-gray-400 text-[10px] font-bold tracking-widest uppercase">
              {domain}
            </span>
          </div>
          
        </div>
      </a>
    </div>
  );
};