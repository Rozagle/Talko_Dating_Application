import { useState, useEffect } from "react";
import { X, ChevronDown, MapPin, Ruler, Scale, Globe2, Heart, ShieldCheck, Sparkles, SlidersHorizontal } from "lucide-react";
import toast from "react-hot-toast";

import { INTEREST_CATEGORIES, RELATIONSHIP_GOALS, CORE_VALUES, ETHNICITY_OPTIONS, RELIGION_OPTIONS, EDUCATION_LEVELS, ORIENTATION_OPTIONS, MARITAL_STATUS_OPTIONS, CHILDREN_OPTIONS, PET_OPTIONS, DRINKING_OPTIONS, SMOKING_OPTIONS, ZODIAC_SIGNS } from "../../constants/profileOptions";  
import { COUNTRIES } from "../../constants/countries"; 
import { LANGUAGES } from "../../constants/language"; 


const LANGUAGE_OPTIONS = LANGUAGES.map(c => c.name); 
const COUNTRY_NAMES = COUNTRIES.map(c => c.name);
const ALL_INTERESTS = INTEREST_CATEGORIES.flatMap(cat => cat.items.map(item => item.label));
const GOAL_OPTIONS = RELATIONSHIP_GOALS.map(g => g.title);
const CORE_VALUE_OPTIONS = CORE_VALUES.map(c => c.id);

const SectionTitle = ({ icon: Icon, title }) => (
  <h3 className="text-sm font-black text-gray-900 flex items-center gap-2 mt-8 mb-4 border-b border-gray-100 pb-2">
    <Icon size={18} className="text-[#1D9BF0]" strokeWidth={2.5} /> {title}
  </h3>
);

const FilterDrawer = ({ isOpen, onClose, onApplyFilters, currentFilters }) => {
  const [expandedFilter, setExpandedSection] = useState(null);

  const defaultFilters = {
    interestedIn: "Everyone",
    minAge: 18, maxAge: 50,
    minHeight: 150, maxHeight: 200,
    minWeight: 45, maxWeight: 100,
    isNearMe: false, 
    distanceKm: 50,  
    countries: [], nationalities: [], languages: [], ethnicity: [], goals: [], coreValues: [], 
    education: [], maritalStatus: [], children: [], pets: [], drinking: [], smoking: [], 
    orientation: [], zodiac: [], religion: [], interests: [], onlyVerified: false
  };

  const [filters, setFilters] = useState(currentFilters || defaultFilters);

  useEffect(() => {
    if (currentFilters) {
      setFilters(currentFilters);
    }
  }, [currentFilters]);

  const toggleArrayFilter = (category, value) => {
    setFilters(prev => {
      const current = prev[category] || [];
      const updated = current.includes(value) ? current.filter(item => item !== value) : [...current, value];
      return { ...prev, [category]: updated };
    });
  };

  const handleRangeChange = (category, type, value) => {
    setFilters(prev => ({ ...prev, [`${type}${category}`]: Number(value) }));
  };

  const handleClear = () => {
    setFilters(defaultFilters);
    setExpandedSection(null);
    if(onApplyFilters) onApplyFilters(defaultFilters); 
    toast.success("Filters cleared");
  };

  const handleApply = () => {
    if (onApplyFilters) {

      const apiReadyFilters = { ...filters };
      

      if (apiReadyFilters.languages && apiReadyFilters.languages.length > 0) {
        apiReadyFilters.languages = apiReadyFilters.languages.map(lang => LANGUAGE_OPTIONS[lang] || lang);
      }


      if (apiReadyFilters.interestedIn === "Men") {
        apiReadyFilters.interestedIn = "Man"; 
      } else if (apiReadyFilters.interestedIn === "Women") {
        apiReadyFilters.interestedIn = "Woman"; 
      } else if (apiReadyFilters.interestedIn === "Everyone") {
        delete apiReadyFilters.interestedIn; 
      }

      onApplyFilters(apiReadyFilters);
    }
    toast.success("Filters applied");
    onClose();
  };

  const renderRangeInput = (label, category, minLimit, maxLimit, unit) => (
    <div className="mb-5">
      <div className="flex items-center justify-between mb-2">
        <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest">{label}</label>
        <span className="text-xs font-bold text-[#1D9BF0] bg-[#1D9BF0]/10 px-2 py-1 rounded-lg">
          {filters[`min${category}`]} - {filters[`max${category}`]} {unit}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 flex items-center justify-between focus-within:border-[#1D9BF0] focus-within:bg-white transition-colors">
          <span className="text-[10px] text-gray-400 font-bold uppercase">Min</span>
          <input type="number" min={minLimit} max={filters[`max${category}`]} value={filters[`min${category}`]} onChange={(e) => handleRangeChange(category, 'min', e.target.value)} className="bg-transparent w-12 text-right font-bold text-sm outline-none text-gray-900" />
        </div>
        <div className="w-3 h-0.5 bg-gray-200 rounded-full"></div>
        <div className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 flex items-center justify-between focus-within:border-[#1D9BF0] focus-within:bg-white transition-colors">
          <span className="text-[10px] text-gray-400 font-bold uppercase">Max</span>
          <input type="number" min={filters[`min${category}`]} max={maxLimit} value={filters[`max${category}`]} onChange={(e) => handleRangeChange(category, 'max', e.target.value)} className="bg-transparent w-12 text-right font-bold text-sm outline-none text-gray-900" />
        </div>
      </div>
    </div>
  );

  const renderAccordion = (title, category, options) => {
    const isSectionOpen = expandedFilter === category;
    const selectedCount = (filters[category] || []).length;

    return (
      <div className="border-b border-gray-100 py-3 last:border-0">
        <button 
          onClick={() => setExpandedSection(isSectionOpen ? null : category)}
          className="w-full flex items-center justify-between text-left font-bold text-gray-800 hover:text-[#1D9BF0] transition-colors"
        >
          <span className="flex items-center gap-2 text-sm">
            {title}
            {selectedCount > 0 && <span className="bg-[#1D9BF0] text-white text-[10px] px-2 py-0.5 rounded-full">{selectedCount}</span>}
          </span>
          <ChevronDown size={18} strokeWidth={2.5} className={`transition-transform duration-300 ${isSectionOpen ? "rotate-180 text-[#1D9BF0]" : "text-gray-400"}`} />
        </button>
        
        <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isSectionOpen ? "max-h-[800px] mt-3 opacity-100" : "max-h-0 opacity-0"}`}>
          <div className="flex flex-wrap gap-2 pb-2">
            {options.map((option) => {
              const isSelected = (filters[category] || []).includes(option);
              return (
                <button
                  key={option}
                  onClick={() => toggleArrayFilter(category, option)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all border ${
                    isSelected ? "bg-[#1D9BF0] text-white border-[#1D9BF0] shadow-md shadow-[#1D9BF0]/20 scale-105" : "bg-white text-gray-600 border-gray-200 hover:border-[#1D9BF0] hover:bg-gray-50"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity duration-300" onClick={onClose} />
      )}

      <div className={`fixed top-0 right-0 h-full w-full sm:w-[420px] bg-[#F7F9F9] shadow-2xl z-50 transform transition-transform duration-500 ease-out flex flex-col ${isOpen ? "translate-x-0" : "translate-x-full"}`}>
        
        <div className="flex items-center justify-between p-5 sm:p-6 border-b border-gray-200 bg-white/90 backdrop-blur-md z-10 shadow-sm">
          <h2 className="text-xl font-black text-black tracking-tight flex items-center gap-2">
            <SlidersHorizontal size={20} className="text-[#1D9BF0]" strokeWidth={2.5} /> Filters
          </h2>
          <button onClick={onClose} className="p-2 bg-gray-50 text-gray-500 rounded-full hover:bg-gray-100 hover:text-black transition-colors">
            <X size={20} strokeWidth={2.5} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          
          <div>
            <label className="block text-[11px] font-black text-gray-400 uppercase tracking-widest mb-2">Interested In</label>
            <div className="flex bg-gray-100 p-1 rounded-2xl mb-6 shadow-inner">
              {["Man", "Woman", "Everyone"].map((gender) => (
                <button
                  key={gender}
                  onClick={() => setFilters({...filters, interestedIn: gender})}
                  className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all duration-300 ${filters.interestedIn === gender ? "bg-white text-[#1D9BF0] shadow-sm scale-[1.02]" : "text-gray-500 hover:text-gray-900"}`}
                >
                  {gender}
                </button>
              ))}
            </div>

            {renderRangeInput("Age Range", "Age", 18, 100, "yo")}
          </div>

          <SectionTitle icon={MapPin} title="Location & Distance" />
          
          <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-gray-200 shadow-sm mb-4">
            <div>
              <p className="text-sm font-bold text-gray-900">Show people near me</p>
              <p className="text-[10px] text-gray-500 mt-0.5">Use my current location to find matches</p>
            </div>
            <button 
              onClick={() => setFilters({...filters, isNearMe: !filters.isNearMe})}
              className={`w-12 h-6 rounded-full transition-colors duration-300 relative flex items-center ${filters.isNearMe ? "bg-[#10B981]" : "bg-gray-300"}`}
            >
              <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-300 ${filters.isNearMe ? "translate-x-6" : "translate-x-1"}`}></div>
            </button>
          </div>

          {filters.isNearMe ? (
            <div className="mb-2 px-2 animate-in fade-in slide-in-from-top-2">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-bold text-gray-600">Maximum Distance</span>
                <span className="text-xs font-black text-[#1D9BF0]">{filters.distanceKm} km</span>
              </div>
              <input 
                type="range" min="1" max="200" 
                value={filters.distanceKm} 
                onChange={(e) => setFilters({...filters, distanceKm: e.target.value})}
                className="w-full accent-[#1D9BF0] cursor-pointer"
              />
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm mb-2 animate-in fade-in">
              {renderAccordion("Specific Countries", "countries", COUNTRY_NAMES)}
              {renderAccordion("Specific Nationalities", "nationalities", COUNTRY_NAMES)}
            </div>
          )}

          <SectionTitle icon={Ruler} title="Physical Appearance" />
          {renderRangeInput("Height Range", "Height", 120, 250, "cm")}
          {renderRangeInput("Weight Range", "Weight", 40, 200, "kg")}
          
          <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm mt-4">
             {renderAccordion("Ethnicity", "ethnicity", ETHNICITY_OPTIONS)}
          </div>

          <SectionTitle icon={Globe2} title="Background & Values" />
          <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
            {renderAccordion("Languages Spoken", "languages", LANGUAGE_OPTIONS)}
            {renderAccordion("Religion & Beliefs", "religion", RELIGION_OPTIONS)}
            {renderAccordion("Core Values", "coreValues", CORE_VALUE_OPTIONS)}
            {renderAccordion("Education Level", "education", EDUCATION_LEVELS)}
          </div>

          <SectionTitle icon={Heart} title="Relationship & Lifestyle" />
          <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
            {renderAccordion("Relationship Goal", "goals", GOAL_OPTIONS)}
            {renderAccordion("Sexual Orientation", "orientation", ORIENTATION_OPTIONS)}
            {renderAccordion("Marital Status", "maritalStatus", MARITAL_STATUS_OPTIONS)}
            {renderAccordion("Children", "children", CHILDREN_OPTIONS)}
            {renderAccordion("Pets", "pets", PET_OPTIONS)}
            {renderAccordion("Drinking Habits", "drinking", DRINKING_OPTIONS)}
            {renderAccordion("Smoking Habits", "smoking", SMOKING_OPTIONS)}
          </div>

          <SectionTitle icon={Sparkles} title="Interests & More" />
          <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
            {renderAccordion("Interests & Hobbies", "interests", ALL_INTERESTS)}
            {renderAccordion("Zodiac Sign", "zodiac", ZODIAC_SIGNS)}
          </div>

          <SectionTitle icon={ShieldCheck} title="Safety & Verification" />
          <label className="flex items-center justify-between bg-white border border-gray-200 p-4 rounded-2xl shadow-sm cursor-pointer hover:border-[#1D9BF0] transition-colors pb-6 mb-10">
            <div>
              <p className="text-sm font-bold text-gray-900">Verified Profiles Only</p>
              <p className="text-[10px] text-gray-500 mt-0.5">Show only users with verified photos</p>
            </div>
            <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${filters.onlyVerified ? "bg-[#1D9BF0] border-[#1D9BF0]" : "border-gray-300"}`}>
               {filters.onlyVerified && <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4 text-white" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>}
            </div>
            <input 
              type="checkbox" 
              className="hidden"
              checked={filters.onlyVerified}
              onChange={(e) => setFilters({...filters, onlyVerified: e.target.checked})}
            />
          </label>

        </div>

        <div className="p-4 sm:p-5 border-t border-gray-200 bg-white/90 backdrop-blur-md flex gap-3 shadow-[0_-10px_30px_rgba(0,0,0,0.05)] z-20">
          <button onClick={handleClear} className="w-1/3 py-3.5 text-xs font-black text-gray-500 bg-gray-100 rounded-xl hover:bg-gray-200 hover:text-black transition-colors uppercase tracking-widest">
            Clear
          </button>
          <button onClick={handleApply} className="flex-1 py-3.5 text-xs font-black text-white bg-[#1D9BF0] rounded-xl hover:bg-[#1A8CD8] shadow-lg shadow-[#1D9BF0]/30 transition-all uppercase tracking-widest active:scale-95">
            Apply Filters
          </button>
        </div>

      </div>
    </>
  );
};

export default FilterDrawer;