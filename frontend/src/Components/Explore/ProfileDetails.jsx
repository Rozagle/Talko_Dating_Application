import React from 'react';
import { Info, Smile, User, Calendar, Ruler, Weight, GraduationCap, Sparkles, Anchor, Dna, HeartHandshake, Globe2, MapPinned, Globe, Users, Scroll, Languages, Heart, Wine, Cigarette, Baby, PawPrint, Tent, Star, Target } from "lucide-react";
import { SectionCard, InfoRow, hasData, formatLanguage, getInterestDetails } from './ExploreHelpers';
import { INTEREST_CATEGORIES } from '../../constants/profileOptions';

export const ProfileDetails = ({ currentProfile, authUser }) => {

  const getAvatarFallback = (name) => `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'User')}&background=random&color=fff&size=128`;

  return (
    <div className="p-5 space-y-2 bg-[#F7F9F9]">
      
      <div className="bg-white rounded-[24px] p-5 border border-gray-100 shadow-sm flex items-center gap-4 mb-4">
        <div className="w-12 h-12 bg-[#1D9BF0]/10 rounded-full flex items-center justify-center text-[#1D9BF0] shrink-0">
          <Target size={24} strokeWidth={2.5} />
        </div>
        <div>
          <p className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-0.5">Looking for</p>
          <p className={`text-[17px] leading-tight ${hasData(currentProfile.relationshipGoal) ? 'text-black font-black capitalize' : 'text-gray-400 font-medium italic'}`}>
              {hasData(currentProfile.relationshipGoal) ? (Array.isArray(currentProfile.relationshipGoal) ? currentProfile.relationshipGoal[0] : currentProfile.relationshipGoal) : "Not specified"}
          </p>
        </div>
      </div>

      <SectionCard icon={Info} title="About Me">
        <p className={`text-[15px] leading-relaxed bg-gray-50 rounded-2xl p-4 border border-gray-100 italic ${hasData(currentProfile.bio) ? 'text-gray-700 font-medium' : 'text-gray-400'}`}>
          {hasData(currentProfile.bio) ? `"${currentProfile.bio}"` : "No bio provided."}
        </p>
      </SectionCard>

      <SectionCard icon={Smile} title="Basics">
        <div className="px-1 flex flex-col">
          <InfoRow label="Full Name" icon={User} value={currentProfile.fullname} />
          <InfoRow label="Age" icon={Calendar} value={currentProfile.age} />
          <InfoRow label="Gender" icon={Smile} value={currentProfile.gender} />
          <InfoRow label="Height" icon={Ruler} value={currentProfile.height} suffix="cm" />
          <InfoRow label="Weight" icon={Weight} value={currentProfile.weight} suffix="kg" />
          <InfoRow label="Star sign" icon={Sparkles} value={currentProfile.zodiac} />
          <InfoRow label="Education" icon={GraduationCap} value={currentProfile.education} />
        </div>
      </SectionCard>

      <SectionCard icon={Sparkles} title="Identity & Values">
        <div className="px-1 flex flex-col">
          <InfoRow label="Pronouns" icon={Anchor} value={currentProfile.pronouns} />
          <InfoRow label="Orientation" icon={Dna} value={currentProfile.orientation} />
          <InfoRow label="Marital status" icon={HeartHandshake} value={currentProfile.maritalStatus} />
        </div>
      </SectionCard>

      <SectionCard icon={Globe2} title="Background">
        <div className="px-1 flex flex-col">
          <InfoRow label="Location" icon={MapPinned} value={currentProfile.location} />
          <InfoRow label="Nationality" icon={Globe} value={currentProfile.nationality} />
          <InfoRow label="Ethnicity" icon={Users} value={currentProfile.ethnicity} />
          <InfoRow label="Religion" icon={Scroll} value={currentProfile.religion} />
        </div>
      </SectionCard>

      <SectionCard icon={Languages} title="Languages">
        <div className="space-y-4 px-1">
          <div>
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5 mb-2">Native Languages</span>
            <div className="flex flex-wrap gap-2">
              {hasData(currentProfile.language) ? currentProfile.language.map((lang, idx) => (
                <span key={idx} className="px-4 py-2 bg-[#1D9BF0]/10 text-[#1D9BF0] rounded-xl text-[13px] font-bold border border-[#1D9BF0]/20 shadow-sm">{formatLanguage(lang)}</span>
              )) : <span className="text-gray-400 italic text-[13px]">Not specified</span>}
            </div>
          </div>
          <div className="pt-2 border-t border-gray-100">
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5 mb-2 mt-2">Learning Languages</span>
            <div className="flex flex-wrap gap-2">
              {hasData(currentProfile.learningLanguages) ? currentProfile.learningLanguages.map((lang, idx) => (
                <span key={idx} className="px-4 py-2 bg-white text-gray-600 rounded-xl text-[13px] font-bold border border-gray-200 shadow-sm">{formatLanguage(lang)}</span>
              )) : <span className="text-gray-400 italic text-[13px]">Not specified</span>}
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard icon={Heart} title="Lifestyle">
        <div className="px-1 flex flex-col">
            <InfoRow label="Drinking" icon={Wine} value={currentProfile.drinking} />
            <InfoRow label="Smoking" icon={Cigarette} value={currentProfile.smoking} />
            <InfoRow label="Kids" icon={Baby} value={currentProfile.children} />
        </div>
      </SectionCard>

      <SectionCard icon={PawPrint} title="Pets">
        <div className="flex flex-wrap gap-2">
          {hasData(currentProfile.pets) ? currentProfile.pets.map((pet, idx) => (
            <span key={idx} className="inline-flex items-center gap-2 px-4 py-2 bg-gray-50 text-gray-700 rounded-xl text-[13px] font-bold border border-gray-200 shadow-sm">
               {pet}
            </span>
          )) : <span className="text-gray-400 italic text-[13px] px-1">Not specified</span>}
        </div>
      </SectionCard>

      <SectionCard icon={Tent} title="Interests">
        {hasData(currentProfile.interests) ? (
          <div className="space-y-6">
            {INTEREST_CATEGORIES.map((category) => {
              const categoryInterests = currentProfile.interests.filter(interest => {
                const details = getInterestDetails(interest);
                return details.category === category.title;
              });
              
              if (!categoryInterests || categoryInterests.length === 0) return null;
              
              return (
                <div key={category.title} className="space-y-3">
                  <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest pl-1">
                    {category.title}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {categoryInterests.map((interest, idx) => {
                      const details = getInterestDetails(interest);
                      const isCommon = authUser?.interests?.includes(interest);
                      return (
                        <div 
                          key={idx}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-bold border transition-all shadow-sm
                            ${isCommon ? "bg-[#F91880]/10 text-[#F91880] border-[#F91880]/20" : "bg-white text-gray-700 border-gray-200"}`}
                        >
                          <span className="text-[15px]">{details.icon}</span>
                          <span>{details.label}</span>
                          {isCommon && <Star size={12} className="fill-[#F91880] text-[#F91880] ml-1" />}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : <span className="text-gray-400 italic text-[13px] px-1">Not specified</span>}
      </SectionCard>

      <SectionCard icon={Star} title="Core Values">
          <div className="flex flex-wrap gap-2">
            {hasData(currentProfile.coreValue) ? (
              Array.isArray(currentProfile.coreValue) 
              ? currentProfile.coreValue.map((val, i) => (
                  <span key={i} className="px-4 py-2 bg-gray-50 text-gray-800 border border-gray-200 rounded-xl text-[13px] font-bold shadow-sm">
                    ✨ {val}
                  </span>
                ))
              : (
                  <span className="px-4 py-2 bg-gray-50 text-gray-800 border border-gray-200 rounded-xl text-[13px] font-bold shadow-sm">
                    ✨ {currentProfile.coreValue}
                  </span>
                )
            ) : <span className="text-gray-400 italic text-[13px] px-1">Not specified</span>}
          </div>
      </SectionCard>
      
      <div className="h-6 w-full"></div>

    </div>
  );
};