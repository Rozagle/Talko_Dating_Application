import { Link } from "react-router-dom";
import { GalleryVerticalEnd, Globe2, SlidersHorizontal } from "lucide-react";

const ExploreToggle = ({ activeTab, onFilterClick, variant = "cards" }) => {
  const toggleButtons = (
    <div className="flex items-center bg-white/90 backdrop-blur-md p-1 md:p-1.5 rounded-full shadow-[0_8px_30px_rgba(0,0,0,0.1)] border border-gray-100 transition-all duration-300">
      <Link
        to="/explore"
        className={`flex items-center gap-1.5 md:gap-2 px-4 py-2 md:px-6 md:py-2.5 rounded-full text-[11px] md:text-[12px] font-bold transition-all ${
          activeTab === "cards"
            ? "bg-[#1D9BF0] text-white shadow-md cursor-default"
            : "text-gray-500 hover:text-black hover:bg-gray-50"
        }`}
      >
        <GalleryVerticalEnd size={14} strokeWidth={2.5} className="w-3.5 h-3.5 md:w-[14px] md:h-[14px]" /> 
        CARDS
      </Link>
      
      <Link
        to="/map"
        className={`flex items-center gap-1.5 md:gap-2 px-4 py-2 md:px-6 md:py-2.5 rounded-full text-[11px] md:text-[12px] font-bold transition-all ${
          activeTab === "map"
            ? "bg-[#1D9BF0] text-white shadow-[0_4px_15px_rgba(29,155,240,0.3)] cursor-default"
            : "text-gray-500 hover:text-black hover:bg-gray-50"
        }`}
      >
        <Globe2 size={14} strokeWidth={2.5} className="w-3.5 h-3.5 md:w-[14px] md:h-[14px]" /> 
        MAP
      </Link>
    </div>
  );


  if (variant === "map") {
    return (
      <div className="absolute top-20 md:top-22 mb-8 left-1/2 -translate-x-1/2 z-[400] w-max px-4">
        {toggleButtons}
      </div>
    );
  }


  return (
    <div className="w-full max-w-[350px] md:max-w-[420px] flex items-center justify-between mb-4 px-4 md:px-2 z-10 shrink-0 mx-auto transition-all duration-300">
      <div className="w-9 md:w-10 shrink-0"></div> 
      
      <div className="shrink-0 mx-2">
        {toggleButtons}
      </div>

      {onFilterClick ? (
        <button
          onClick={onFilterClick}
          className="w-9 h-9 md:w-10 md:h-10 bg-white rounded-full flex items-center justify-center text-[#1D9BF0] shadow-sm border border-gray-100 hover:bg-[#1D9BF0]/10 active:scale-95 transition-all shrink-0"
          aria-label="Filter options"
        >
          <SlidersHorizontal className="w-4 h-4 md:w-[18px] md:h-[18px]" strokeWidth={2.5} />
        </button>
      ) : (
        <div className="w-9 md:w-10 shrink-0"></div>
      )}
    </div>
  );
};

export default ExploreToggle;