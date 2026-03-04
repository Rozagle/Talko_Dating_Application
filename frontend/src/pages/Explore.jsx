import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import axiosINSTANCE from "../lib/axios.js";
import toast from "react-hot-toast";
import Navbar from "../Components/layout/Navbar";
import FilterDrawer from "../Components/Explore/FilterDrawer";
import ExploreToggle from "../Components/Explore/ExploreToggle";
import { SectionCard, InfoRow } from "../Components/common/ProfileCardUI";
import { useAuthUser } from "../Hooks/useAuthUser.jsx";
import { getCountryCode, formatDistance, hasData, formatLanguage, getInterestDetails } from "../utils/helpers/helpers";
import { INTEREST_CATEGORIES } from "../constants/profileOptions";

import { 
  X, Heart, MapPin, Sparkles, Info, BadgeCheck,
  Tent, Star, Target, Languages, Navigation, User, 
  Ruler, Weight, GraduationCap, HeartHandshake, 
  Cigarette, Wine, PawPrint, Baby, Scroll, Calendar, 
  Dna, Anchor, Users, Globe, MapPinned, Smile, Globe2
} from "lucide-react";

const Explore = () => {
  const queryClient = useQueryClient();
  const location = useLocation(); 
  const { authUser } = useAuthUser();
  
  const [queue, setQueue] = useState([]);
  const [slideDirection, setSlideDirection] = useState(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [minLoadingDone, setMinLoadingDone] = useState(false);
  const [floatingHearts, setFloatingHearts] = useState([]);
  const [activeFilters, setActiveFilters] = useState(null);
  const [page, setPage] = useState(1); 

  useEffect(() => {
    const timer = setTimeout(() => setMinLoadingDone(true), 3000); 
    return () => clearTimeout(timer);
  }, []);

  const { data: recommendedUsers, isLoading } = useQuery({
    queryKey: ["exploreUsers", activeFilters, page],
    queryFn: async () => {
      const response = await axiosINSTANCE.get("/user", {
         params: { ...activeFilters, page: page, limit: 500 }
      });
      return response.data;
    },
  });

  useEffect(() => {
    if (recommendedUsers && recommendedUsers.length > 0) {
      if (location.state?.targetUserId) {
        const targetId = location.state.targetUserId;
        const targetUser = recommendedUsers.find(u => u._id === targetId);
        const others = recommendedUsers.filter(u => u._id !== targetId);
        if (targetUser) setQueue([targetUser, ...others]);
        else setQueue(recommendedUsers);
      } else {
        setQueue(recommendedUsers);
      }
    }
  }, [recommendedUsers, location.state]);

  const { mutate: sendRequestMutate } = useMutation({
    mutationFn: async (recipientId) => await axiosINSTANCE.post(`/user/friend-requests/${recipientId}`, { id: recipientId }),
    onSuccess: () => {
      toast.success("Request Sent! 💙");
      queryClient.invalidateQueries({ queryKey: ["outgoingRequests"] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to send request");
    }
  });

  const triggerHeartExplosion = () => {
    const newHearts = [];
    for (let i = 0; i < 10; i++) {
      newHearts.push({
        id: Date.now() + i,
        tx: Math.random() * 200 - 100, 
        r: Math.random() * 90 - 45,
        duration: Math.random() * 0.8 + 1.2 
      });
    }
    setFloatingHearts(prev => [...prev, ...newHearts]);
    setTimeout(() => {
      setFloatingHearts(prev => prev.filter(h => !newHearts.find(nh => nh.id === h.id)));
    }, 2000);
  };

  const handleRefresh = () => {
    setMinLoadingDone(false);
    queryClient.invalidateQueries({ queryKey: ["exploreUsers"] });
    setTimeout(() => { setMinLoadingDone(true); }, 2000);
  };

  const handleAction = (actionType) => {
    if (queue.length === 0 || slideDirection) return;
    const currentProfile = queue[0];
    
    setSlideDirection(actionType === "reject" ? "left" : "right");
    
    if (actionType === "like") {
      sendRequestMutate(currentProfile._id);
      triggerHeartExplosion();
    } else if (actionType === "reject") {
      axiosINSTANCE.post(`/user/pass/${currentProfile._id}`).catch(console.error);
    }  
    
    setTimeout(() => {
      setQueue((prevQueue) => prevQueue.slice(1));
      setSlideDirection(null);
    }, 400); 
  };

  const currentProfile = queue[0];
  const countryCode = getCountryCode(currentProfile?.location);
  const distanceText = formatDistance(currentProfile?.distance);
  const showLoadingScreen = isLoading || !minLoadingDone;
  const isProfileVerified = currentProfile?.isVerified || (currentProfile?.profilePicture && !currentProfile?.profilePicture.includes("avatar.iran.liara.run"));

  return (
    <div className="fixed inset-0 w-full h-full flex flex-col bg-[#f0f2f5] font-sans overflow-hidden z-0">
      <Navbar />

      <div className="flex-1 w-full flex flex-col items-center relative py-3 px-2 md:py-6 overflow-hidden">
        
        <ExploreToggle variant="cards" activeTab="cards" onFilterClick={() => setIsFilterOpen(true)} />

        {showLoadingScreen ? (
          <div className="flex-1 flex flex-col items-center justify-center z-10 animate-in fade-in zoom-in-95 duration-500">
            <div className="relative flex items-center justify-center w-40 h-40">
              <div className="absolute inset-0 bg-[#FD267A]/20 rounded-full animate-ping" style={{ animationDuration: '2s' }}></div>
              <div className="absolute inset-4 bg-[#FF6036]/20 rounded-full animate-ping" style={{ animationDuration: '2.5s', animationDelay: '0.5s' }}></div>
              <div className="relative w-20 h-20 bg-gradient-to-tr from-[#FD267A] to-[#FF6036] rounded-full flex items-center justify-center shadow-[0_10px_35px_rgba(253,38,122,0.4)]">
                 <Heart size={36} className="text-white fill-white scale-110 animate-pulse" />
              </div>
            </div>
            <h3 className="mt-8 text-2xl font-black text-gray-900 tracking-tight">Finding Matches</h3>
            <p className="text-gray-500 text-sm font-medium mt-1 animate-pulse">Discovering people nearby...</p>
          </div>
        ) : queue.length === 0 ? (
          
          <div className="flex-1 flex flex-col items-center justify-center text-center max-w-xs animate-in fade-in zoom-in-95 duration-500">
            <div className="w-20 h-20 bg-white shadow-md border border-gray-50 rounded-full flex items-center justify-center mb-6">
              <Sparkles size={36} className="text-[#1D9BF0]" />
            </div>
            <h2 className="text-2xl font-black text-gray-900 mb-2 tracking-tight">That's everyone!</h2>
            <p className="text-gray-500 text-sm font-medium mb-8">You've seen all profiles in your area.</p>
            <button onClick={handleRefresh} className="px-8 py-3.5 bg-black text-white font-bold rounded-xl hover:bg-gray-800 transition-all text-[13px] tracking-wide shadow-sm active:scale-95">
              REFRESH PROFILES
            </button>
          </div>         
        ) : (
          
          <div className="relative flex-1 w-full max-w-[420px] perspective-1000 z-10 mb-24 md:mb-28">
            <div 
              className={`absolute inset-0 bg-[#F7F9F9] rounded-[32px] shadow-xl border border-gray-200 flex flex-col transform-gpu transition-all duration-[400ms]
                ${slideDirection === 'left' ? '-translate-x-[150%] rotate-[-15deg] opacity-0 scale-90' : ''}
                ${slideDirection === 'right' ? 'translate-x-[150%] rotate-[15deg] opacity-0 scale-90' : ''}
              `}
              style={{ overflow: "hidden" }} 
            >
              <div className="flex-1 overflow-y-auto overflow-x-hidden [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] relative pb-32 bg-white">
                
                <div className="relative w-full h-[55vh] min-h-[380px] bg-gray-100 rounded-b-[3rem] overflow-hidden shadow-sm shrink-0">
                  <img src={currentProfile.profilePicture || "https://avatar.iran.liara.run/public"} className="w-full h-full object-cover" alt={currentProfile.fullname} />
                  <div className="absolute bottom-0 left-0 w-full h-56 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none"></div>
                  
                  <div className="absolute bottom-6 left-6 right-6 text-white">
                    <div className="flex items-center gap-3 mb-2">
                        {countryCode && (
                          <img src={`https://flagcdn.com/w40/${countryCode}.png`} className="w-8 h-8 rounded-full border-2 border-white/80 shadow-md object-cover" />
                        )}
                        <div className="flex items-center drop-shadow-md">
                          <h2 className="text-[32px] font-black tracking-tight leading-none text-white">
                            {currentProfile.fullname?.split(' ')[0]}
                          </h2>
                          {currentProfile.age && (
                            <span className="text-[28px] font-medium opacity-90 leading-none ml-2 text-white">
                              {currentProfile.age}
                            </span>
                          )}
                          {isProfileVerified && (
                             <BadgeCheck size={28} className="text-[#1D9BF0] fill-[#1D9BF0] stroke-white shadow-sm rounded-full drop-shadow-md ml-2" />
                          )}
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-white/90 font-medium text-[15px] drop-shadow-md">
                      <MapPin size={16} /> {hasData(currentProfile.location) ? currentProfile.location : "Global"}
                      {distanceText && (
                        <> <span className="opacity-50 mx-1">•</span> <Navigation size={14} className="opacity-80" /> <span>{distanceText}</span> </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-5 space-y-2 bg-[#F7F9F9] h-full">
                  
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
              </div>
            </div>
            
            {queue.length > 1 && (
              <div className="absolute inset-0 bg-gray-200 rounded-[32px] shadow-2xl border border-gray-200 overflow-hidden scale-[0.96] translate-y-4 -z-10 transition-all duration-500">
                <img src={queue[1].profilePicture || "https://avatar.iran.liara.run/public"} className="w-full h-full object-cover blur-sm opacity-50" />
                <div className="absolute inset-0 bg-white/60 mix-blend-overlay"></div>
              </div>
            )}
            
            {queue.length > 2 && (
              <div className="absolute inset-0 bg-gray-100 rounded-[32px] shadow-md border border-gray-200 overflow-hidden scale-[0.92] translate-y-8 -z-20 transition-all duration-500">
              </div>
            )}
            
          </div>
        )}
      </div>

      {queue.length > 0 && !showLoadingScreen && (
        <div className="absolute bottom-6 w-full max-w-[420px] left-1/2 -translate-x-1/2 px-8 z-30 flex items-center justify-center gap-8 pointer-events-none">
          
          <button onClick={() => handleAction("reject")} className="pointer-events-auto w-[64px] h-[64px] bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-400 shadow-lg hover:text-red-500 hover:scale-110 hover:border-red-100 active:scale-95 transition-all z-10">
            <X size={32} strokeWidth={2.5} />
          </button>
          
          <div className="relative pointer-events-auto">
            <button onClick={() => handleAction("like")} className="w-[76px] h-[76px] bg-[#FD267A] border-4 border-white rounded-full flex items-center justify-center text-white shadow-[0_15px_30px_rgba(29,155,240,0.4)] hover:shadow-[0_20px_40px_rgba(29,155,240,0.5)] hover:scale-110 active:scale-95 transition-all z-10 relative overflow-hidden">
              <Heart size={36} strokeWidth={3} className="fill-white relative z-10" />
            </button>

            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-[100] overflow-visible flex items-center justify-center">
              {floatingHearts.map((heart) => (
                <Heart 
                  key={heart.id} 
                  size={36} 
                  className="absolute floating-heart-burst text-[#FD267A] fill-[#FD267A] drop-shadow-md"
                  style={{ '--tx': `${heart.tx}px`, '--r': `${heart.r}deg`, '--duration': `${heart.duration}s` }} 
                />
              ))}
            </div>
          </div>

        </div>
      )}

      <FilterDrawer 
        isOpen={isFilterOpen} 
        onClose={() => setIsFilterOpen(false)} 
        currentFilters={activeFilters}
        onApplyFilters={(newFilters) => {
          setActiveFilters(newFilters); 
          setPage(1);                   
          handleRefresh();              
        }}
      />
    </div>
  );
};

export default Explore;