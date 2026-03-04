import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Plus, Search, Check, X } from 'lucide-react';

const renderLabel = (text) => {
  if (typeof text === 'string' && text.includes('*')) {
    const parts = text.split('*');
    return <>{parts[0]}<span className="text-red-500">*</span>{parts[1]}</>;
  }
  return text;
};

export const ModernInput = ({ label, icon: Icon, type = "text", name, value, onChange, placeholder, suffix, disabled = false }) => (
  <div className={`relative w-full flex flex-col bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 shadow-sm transition-all focus-within:border-[#1D9BF0] focus-within:ring-1 focus-within:ring-[#1D9BF0] hover:border-gray-300 ${disabled ? 'opacity-60 bg-gray-50 cursor-not-allowed' : ''}`}>
    <label className="text-[12px] font-bold text-gray-500 mb-0.5 flex items-center gap-1.5">
      {renderLabel(label)}
    </label>
    <div className="flex items-center gap-2.5">
      {Icon && <Icon size={18} className="text-gray-400 shrink-0" strokeWidth={2.5} />}
      <input 
        type={type} name={name} value={value || ""} onChange={onChange} placeholder={placeholder} disabled={disabled}
        className="w-full bg-transparent border-none p-0 text-[15px] font-bold text-gray-900 placeholder-gray-300 focus:outline-none focus:ring-0"
      />
      {suffix && <span className="text-gray-400 text-[13px] font-bold ml-2 shrink-0">{suffix}</span>}
    </div>
  </div>
);

export const ModernTextarea = ({ label, icon: Icon, name, value, onChange, placeholder }) => (
  <div className="relative w-full flex flex-col bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 shadow-sm transition-all focus-within:border-[#1D9BF0] focus-within:ring-1 focus-within:ring-[#1D9BF0] hover:border-gray-300">
    <label className="text-[12px] font-bold text-gray-500 mb-1 flex items-center gap-1.5">
      {renderLabel(label)}
    </label>
    <div className="flex items-start gap-2.5">
      {Icon && <Icon size={18} className="text-gray-400 shrink-0 mt-0.5" strokeWidth={2.5} />}
      <textarea 
        name={name} value={value || ""} onChange={onChange} placeholder={placeholder} rows="2"
        className="w-full bg-transparent border-none p-0 text-[15px] font-bold text-gray-900 placeholder-gray-300 focus:outline-none focus:ring-0 resize-none"
      />
    </div>
  </div>
);

export const ModernDropdown = ({ label, icon: Icon, name, value, onChange, options = [], placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const getLabel = (opt) => typeof opt === 'object' ? opt.label || opt.title || opt.id : opt;
  const getValue = (opt) => typeof opt === 'object' ? opt.id : opt;

  const selectedOption = options?.find(opt => getValue(opt) === value);
  const displayValue = selectedOption ? getLabel(selectedOption) : value;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={`w-full relative ${isOpen ? 'z-[100]' : 'z-10'}`} ref={dropdownRef}>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex flex-col bg-white border ${isOpen ? 'border-[#1D9BF0] ring-1 ring-[#1D9BF0]' : 'border-gray-200 hover:border-gray-300'} rounded-xl px-3.5 py-2.5 shadow-sm transition-all cursor-pointer`}
      >
        <label className="text-[12px] font-bold text-gray-500 mb-0.5 cursor-pointer flex items-center gap-1.5">
          {renderLabel(label)}
        </label>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 overflow-hidden">
             {Icon && <Icon size={18} className={`shrink-0 transition-colors ${isOpen ? 'text-[#1D9BF0]' : 'text-gray-400'}`} strokeWidth={2.5} />}
             <span className={`truncate text-[15px] font-bold ${!value ? "text-gray-400 font-medium" : "text-gray-900"}`}>
               {displayValue || placeholder || "Select..."}
             </span>
          </div>
          <ChevronDown size={16} className={`text-gray-500 shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180 text-[#1D9BF0]' : ''}`} />
        </div>
      </div>
      
      {isOpen && (
        <ul className="absolute left-0 top-full mt-2 bg-white rounded-xl w-full border border-gray-100 shadow-[0_15px_40px_-10px_rgba(0,0,0,0.15)] max-h-60 overflow-y-auto block p-1.5 animate-in fade-in zoom-in-95 z-[100] custom-scrollbar">
          {options?.map((opt, idx) => {
            const optVal = getValue(opt);
            const isSelected = value === optVal;
            return (
              <li key={idx} onClick={() => { onChange({ target: { name: name, value: optVal } }); setIsOpen(false); }}>
                <a className={`py-2.5 px-3 rounded-lg text-[14px] font-bold transition-all mb-0.5 flex items-center justify-between cursor-pointer ${isSelected ? "bg-[#1D9BF0]/10 text-[#1D9BF0]" : "text-gray-700 hover:bg-gray-50"}`}>
                  {getLabel(opt)}
                  {isSelected && <Check size={16} strokeWidth={3} />}
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export const TagDropdown = ({ label, icon: Icon, tags = [], onAddTag, onRemoveTag, options = [], displayKey = "name", valueKey = "code" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) { setIsOpen(false); setSearch(""); }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredOptions = options?.filter(opt => opt[displayKey]?.toLowerCase().includes(search.toLowerCase())) || [];
  const safeTags = Array.isArray(tags) ? tags : [];

  return (
    <div className={`w-full relative ${isOpen ? 'z-[100]' : 'z-10'}`} ref={dropdownRef}>
      <div className={`w-full flex flex-col bg-white border ${isOpen ? 'border-[#1D9BF0] ring-1 ring-[#1D9BF0]' : 'border-gray-200 hover:border-gray-300'} rounded-xl px-3.5 py-2.5 shadow-sm transition-all min-h-[66px]`}>
        <div className="flex justify-between items-start mb-1 w-full">
           <label className="text-[12px] font-bold text-gray-500 cursor-pointer mt-0.5 flex items-center gap-1.5">
             {Icon && typeof Icon !== 'string' && !Array.isArray(Icon) && <Icon size={14} className="text-gray-400" strokeWidth={2.5} />}             {renderLabel(label)}
           </label>
           <button type="button" onClick={() => setIsOpen(!isOpen)} className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${isOpen ? 'bg-[#1D9BF0] text-white rotate-45' : 'bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-[#1D9BF0]'}`}>
             <Plus size={14} strokeWidth={2.5} />
           </button>
        </div>
        
        <div className="flex flex-wrap gap-1.5 mt-0.5 items-center">
          {safeTags.map((tagVal, idx) => {
            const matchedOpt = options?.find(o => o[valueKey] === tagVal);
            return (
              <span key={idx} className="bg-gray-100 text-gray-800 px-2.5 py-1 rounded-lg text-[13px] font-bold flex items-center gap-1.5 border border-gray-200">
                {matchedOpt ? matchedOpt[displayKey] : tagVal}
                <button type="button" onClick={() => onRemoveTag(tagVal)} className="hover:text-red-500 hover:bg-red-50 rounded-full p-0.5 transition-colors"><X size={12} strokeWidth={3} /></button>
              </span>
            );
          })}
        </div>
      </div>

      {isOpen && (
        <div className="absolute left-0 top-full mt-2 z-[100] w-full bg-white border border-gray-100 shadow-[0_15px_40px_-10px_rgba(0,0,0,0.15)] rounded-xl overflow-hidden animate-in fade-in zoom-in-95">
          <div className="p-3 border-b border-gray-100 bg-gray-50/50 flex items-center gap-2">
             <Search size={16} className="text-gray-400" />
             <input type="text" placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="bg-transparent border-none outline-none w-full text-[14px] font-bold text-gray-900 placeholder-gray-400" autoFocus />
          </div>
          <ul className="max-h-60 overflow-y-auto p-1.5 custom-scrollbar">
            {filteredOptions.length > 0 ? filteredOptions.map((opt, i) => {
              const isSelected = safeTags.includes(opt[valueKey]);
              return (
                <li key={i} onClick={() => isSelected ? onRemoveTag(opt[valueKey]) : onAddTag(opt[valueKey])}>
                  <a className={`py-2.5 px-3 rounded-lg text-[14px] font-bold transition-all mb-0.5 flex items-center justify-between cursor-pointer ${isSelected ? "bg-[#1D9BF0]/10 text-[#1D9BF0]" : "text-gray-700 hover:bg-gray-50"}`}>
                    {opt[displayKey]} {isSelected && <Check size={16} strokeWidth={3} />}
                  </a>
                </li>
              );
            }) : (
              <li className="p-4 text-center text-[13px] font-medium text-gray-400">No results found.</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};