import React from 'react';
import { hasData } from '../../utils/helpers/helpers';

export const SectionCard = ({ icon: Icon, title, children }) => {
  return (
    <div className="bg-white rounded-[24px] p-5 shadow-sm border border-gray-100 mb-4">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-9 h-9 rounded-full flex items-center justify-center bg-[#1D9BF0]/10 text-[#1D9BF0]">
          <Icon size={18} strokeWidth={2.5} />
        </div>
        <h3 className="font-black text-gray-900 text-[17px] tracking-tight">{title}</h3>
      </div>
      {children}
    </div>
  );
};

export const InfoRow = ({ icon: Icon, label, value, suffix }) => {
  const isValueEmpty = !hasData(value);
  const displayValue = isValueEmpty ? "Not specified" : (Array.isArray(value) ? value.join(", ") : value);
  
  return (
    <div className="flex items-center justify-between py-3.5 border-b border-gray-100 last:border-0 px-2 group hover:bg-gray-50 transition-colors rounded-xl">
      <div className="flex items-center gap-3 text-gray-600">
        <Icon size={20} strokeWidth={2} className="text-gray-400 group-hover:text-[#1D9BF0] transition-colors" />
        <span className="text-[14px] font-semibold text-gray-700">{label}</span>
      </div>
      <div className={`text-[14px] ${isValueEmpty ? 'text-gray-400 font-medium italic' : 'font-bold text-gray-900'} text-right max-w-[50%] truncate`}>
        {displayValue} {!isValueEmpty && suffix && <span className="text-gray-500 font-medium ml-0.5">{suffix}</span>}
      </div>
    </div>
  );
};