import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosINSTANCE from "../lib/axios.js";
import toast from "react-hot-toast";

import { 
  MapPin, AlignLeft, Calendar, Smile, Anchor, Sparkles, Ruler, 
  Languages, BookOpen, Heart, GraduationCap, Baby, Wine, Cigarette, 
  PawPrint, Tent, Target
} from "lucide-react";

import bearImg from "/Grizzly_Bear_Standing.webp";

import { ModernInput, ModernTextarea, ModernDropdown, TagDropdown } from "../Components/common/Form/ModernInputs";
import { LANGUAGES } from "../constants/language.js";
import { COUNTRIES } from "../constants/countries.js";
import { 
  GENDERS, PRONOUNS, EDUCATION_LEVELS, CHILDREN_OPTIONS, DRINKING_OPTIONS, 
  SMOKING_OPTIONS, PET_OPTIONS, CORE_VALUES, RELATIONSHIP_GOALS, 
  ZODIAC_SIGNS, INTEREST_CATEGORIES
} from "../constants/profileOptions.js";

const COUNTRY_OPTIONS = COUNTRIES.map(c => ({ id: c.name, label: c.name }));

const OnboardingPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1);

  const [formData, setFormData] = useState(() => ({
    bio: "", age: "", gender: "", pronouns: "", location: "",
    language: [], learningLanguages: [], height: "", zodiac: "", 
    education: "", relationshipGoal: "", children: "", drinking: "", smoking: "", pets: [], 
    coreValue: "", interests: [],
    profilePicture: `https://avatar.iran.liara.run/public/${Math.floor(Math.random() * 100) + 1}`,
  }));

  const [pupilPos, setPupilPos] = useState({ x: 0, y: 0 });
  const eyesContainerRef = useRef(null);

  const refreshAvatar = () => {
    setFormData((prev) => ({
      ...prev,
      profilePicture: `https://avatar.iran.liara.run/public/${Math.floor(Math.random() * 100) + 1}`,
    }));
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const nextStep = () => setStep(prev => prev + 1);
  const prevStep = () => setStep(prev => prev - 1);

  const toggleInterest = (interest) => {
    setFormData((prev) => {
      const currentInterests = Array.isArray(prev.interests) ? prev.interests : [];
      if (currentInterests.includes(interest)) {
        return { ...prev, interests: currentInterests.filter((i) => i !== interest) };
      } else {
        if (currentInterests.length >= 20) {
          toast.error("You can select up to 20 interests! 🎯");
          return prev;
        }
        return { ...prev, interests: [...currentInterests, interest] };
      }
    });
  };

  const addTag = (field, tag) => { if (!formData[field].includes(tag)) setFormData(prev => ({ ...prev, [field]: [...prev[field], tag] })); };
  const removeTag = (field, tag) => { setFormData(prev => ({ ...prev, [field]: prev[field].filter(t => t !== tag) })); };
  const toggleSelection = (field, item) => setFormData(prev => prev[field].includes(item) ? { ...prev, [field]: prev[field].filter(i => i !== item) } : { ...prev, [field]: [...prev[field], item] });


  const { mutate: UpdateUser, isPending } = useMutation({
    mutationFn: async (data) => {
      let finalProfilePicture = data.profilePicture;

      if (finalProfilePicture && finalProfilePicture.startsWith('data:image')) {
        const { data: sigData } = await axiosINSTANCE.get("/user/signature");

        const cloudForm = new FormData();
        cloudForm.append("file", finalProfilePicture);
        cloudForm.append("api_key", sigData.apiKey);
        cloudForm.append("timestamp", sigData.timestamp);
        cloudForm.append("signature", sigData.signature);
        cloudForm.append("folder", "profile_pictures");

        const cloudinaryRes = await fetch(`https://api.cloudinary.com/v1_1/${sigData.cloudName}/image/upload`, {
          method: "POST", body: cloudForm,
        });

        const cloudData = await cloudinaryRes.json();
        if (cloudData.secure_url) {
          finalProfilePicture = cloudData.secure_url; 
        }
      }

      const payload = { ...data, profilePicture: finalProfilePicture };

      if (payload.age) payload.age = Number(payload.age);
      if (payload.height) payload.height = Number(payload.height);

      const response = await axiosINSTANCE.post("/auth/onboarding", payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
      toast.success("Profile completed! Welcome aboard.");
      navigate("/");
    },
    onError: (error) => {
      const errorMsg = error.response?.data?.errors 
        ? error.response.data.errors.map(e => e.message).join(', ') 
        : "Something went wrong. Please check your info.";
      toast.error(errorMsg);
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (step === 4) {
      let finalData = { ...formData };
      if (!finalData.latitude || !finalData.longitude) {
        if (!finalData.location || finalData.location === "Auto-Detected 📍") {
          toast.error("Please ensure your location is set properly.");
          return; 
        }
        const toastId = toast.loading("Finding location...");
        try {
          const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(finalData.location)}`);
          const data = await response.json();

          if (data && data.length > 0) {
            finalData.latitude = parseFloat(data[0].lat);
            finalData.longitude = parseFloat(data[0].lon);
            toast.success("Location found", { id: toastId });
          } else {
            toast.error("Coordinates not found", { id: toastId });
          }
        } catch (error) {
          toast.dismiss(toastId);
        }
      }
      UpdateUser(finalData);
    } else {
      nextStep();
    }
  };
  
  useEffect(() => {
    let rafId;
    const handleMouseMove = (e) => {
      if (!eyesContainerRef.current) return;
      const rect = eyesContainerRef.current.getBoundingClientRect();
      const eyesX = rect.left + rect.width / 2;
      const eyesY = rect.top + rect.height / 2;
      const angle = Math.atan2(e.clientY - eyesY, e.clientX - eyesX);
      const distance = Math.min(8, Math.hypot(e.clientX - eyesX, e.clientY - eyesY) / 10);
      const x = Math.cos(angle) * distance;
      const y = Math.sin(angle) * distance;
      rafId = requestAnimationFrame(() => {
        setPupilPos({ x, y });
      });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Your browser doesn't support geolocation.");
      return;
    }
    toast.loading("Securing your location...", { id: "location-toast" });

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const exactLat = position.coords.latitude;
        const exactLng = position.coords.longitude;
        try {
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${exactLat}&lon=${exactLng}&format=json&zoom=10`);
          const data = await response.json();
          const safeLat = parseFloat(data.lat);
          const safeLng = parseFloat(data.lon);
          const locationName = data.address?.city || data.address?.town || data.address?.state || "Auto-Detected 📍";

          setFormData(prev => ({ 
            ...prev, latitude: safeLat, longitude: safeLng, location: locationName 
          }));
          toast.success(`Location set safely to: ${locationName}`, { id: "location-toast" });
        } catch (error) {
          setFormData(prev => ({ 
            ...prev, 
            latitude: parseFloat((exactLat + (Math.random() - 0.5) * 0.05).toFixed(4)), 
            longitude: parseFloat((exactLng + (Math.random() - 0.5) * 0.05).toFixed(4)),
            location: "Auto-Detected 📍" 
          }));
          toast.success("Location found successfully! 📍", { id: "location-toast" });
        }
      },
      () => toast.error("Please allow location access.", { id: "location-toast" }),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handlePetSelection = (pet) => {
    setFormData((prev) => {
      const currentPets = Array.isArray(prev.pets) ? prev.pets : [];
      const exclusiveOptions = ["Don't have any", "Allergic", "Plan to get one"];
      
      if (currentPets.includes(pet)) {
        return { ...prev, pets: currentPets.filter((p) => p !== pet) };
      } else {
        if (exclusiveOptions.includes(pet)) {
          return { ...prev, pets: [pet] }; 
        } else {
          const filteredPets = currentPets.filter((p) => !exclusiveOptions.includes(p));
          return { ...prev, pets: [...filteredPets, pet] };
        }
      }
    });
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-[#F7F9F9] overflow-hidden">     
      <div className="flex flex-col lg:flex-row w-full max-w-5xl bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200 h-[90vh] max-h-[750px]">
        
        <div className={`p-6 sm:p-8 lg:p-10 flex flex-col h-full transition-all duration-500 ease-in-out ${step === 4 ? 'w-full' : 'w-full lg:w-8/12'}`}>        
          
          <div className="flex items-center gap-2 mb-4 flex-shrink-0">
            <div className="w-6 h-6 text-[#F91880]">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-black">Talko</h1>
          </div>

          <div className="flex items-center justify-between mb-4 flex-shrink-0">
            <h2 className="text-xl font-bold tracking-tight text-black">
              {step === 1 && "Basic Info"}
              {step === 2 && "Your Goals"}
              {step === 3 && "Lifestyle"}
              {step === 4 && "Deep Connection"}
            </h2>
            
            <div className="flex items-center gap-2">
              {step === 1 && (
                <button type="button" onClick={handleGetLocation} className="flex items-center gap-1 px-3 py-1.5 bg-[#1D9BF0] text-white text-[10px] font-bold rounded-full hover:bg-[#1A8CD8] transition-all shadow-sm active:scale-95">
                  <MapPin size={12} />
                  <span className="hidden sm:inline">Auto-Detect</span>
                </button>
              )}
              <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-1.5 rounded-full whitespace-nowrap">
                Step {step} of 4
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">            
            <div className="flex-1 overflow-y-auto overflow-x-hidden pr-2 space-y-3 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              
              {step === 1 && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-4 pb-2">
                  <div className="flex flex-col items-center mb-2">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border border-gray-200 p-1 relative group shadow-sm">
                      <img src={formData.profilePicture} alt="Avatar" className="w-full h-full rounded-full bg-gray-50 object-cover" />
                      <button onClick={refreshAvatar} type="button" className="absolute bottom-0 right-0 bg-black text-white p-1 sm:p-1.5 rounded-full shadow-lg hover:bg-gray-800 transition-colors">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                      </button>
                    </div>
                  </div>

                  <ModernTextarea label="Bio *" icon={AlignLeft} name="bio" value={formData.bio} onChange={handleChange} placeholder="Tell us a bit about yourself..." />
                  
                  <div className="grid grid-cols-2 gap-3">
                    <ModernInput label="Age *" icon={Calendar} name="age" type="number" value={formData.age} onChange={handleChange} placeholder="25" />
                    <ModernDropdown label="Gender *" icon={Smile} name="gender" value={formData.gender} onChange={handleChange} options={GENDERS} placeholder="Select" />
                    <ModernDropdown label="Pronouns" icon={Anchor} name="pronouns" value={formData.pronouns} onChange={handleChange} options={PRONOUNS} placeholder="Select" />
                    <ModernDropdown label="Zodiac" icon={Sparkles} name="zodiac" value={formData.zodiac} onChange={handleChange} options={ZODIAC_SIGNS} placeholder="Select" />
                    <ModernDropdown label="Location *" icon={MapPin} name="location" value={formData.location} onChange={handleChange} options={COUNTRY_OPTIONS} placeholder="Country" />
                    <ModernInput label="Height *" icon={Ruler} name="height" type="number" value={formData.height} onChange={handleChange} placeholder="175" suffix="cm" />
                  </div>
                  
                  <div className="space-y-3">
                    <TagDropdown label="Native languages *" icon={Languages} tags={formData.language} onAddTag={(t) => addTag('language', t)} onRemoveTag={(t) => removeTag('language', t)} options={LANGUAGES} displayKey="name" valueKey="code" />
                    <TagDropdown label="Other languages" icon={BookOpen} tags={formData.learningLanguages} onAddTag={(t) => addTag('learningLanguages', t)} onRemoveTag={(t) => removeTag('learningLanguages', t)} options={LANGUAGES} displayKey="name" valueKey="code" />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-6 pb-2">
                  <div>
                    <label className="text-[12px] font-bold text-gray-500 mb-3 flex items-center gap-1.5"><Target size={14} className="text-gray-400" /> Relationship goal *</label>
                    <div className="space-y-2">
                      {RELATIONSHIP_GOALS.map((goal) => {
                        const isSelected = formData.relationshipGoal === goal.id;
                        return (
                          <button key={goal.id} type="button" onClick={() => handleChange({ target: { name: "relationshipGoal", value: goal.id } })} className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all duration-200 text-left ${isSelected ? "border-[#1D9BF0] bg-[#1D9BF0]/5 shadow-sm" : "border-gray-200 bg-white hover:border-gray-400"}`}>
                            <div className="flex items-center gap-3">
                              <span className="text-xl">{goal.icon}</span>
                              <div>
                                <h4 className={`text-xs font-bold ${isSelected ? "text-[#1D9BF0]" : "text-gray-800"}`}>{goal.title}</h4>
                                <p className="text-[10px] text-gray-500 font-medium mt-0.5">{goal.desc}</p>
                              </div>
                            </div>
                            <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${isSelected ? "border-[#1D9BF0]" : "border-gray-300"}`}>
                              {isSelected && <div className="w-2 h-2 bg-[#1D9BF0] rounded-full" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="text-[12px] font-bold text-gray-500 mb-3 flex items-center gap-1.5"><GraduationCap size={14} className="text-gray-400" /> Education level *</label>
                    <div className="flex flex-wrap gap-2">
                      {EDUCATION_LEVELS.map((item) => (
                        <button key={item} type="button" onClick={() => handleChange({ target: { name: "education", value: item } })} className={`px-4 py-2 rounded-xl text-[13px] font-bold border transition-all duration-300 ${formData.education === item ? "bg-black text-white border-black shadow-sm" : "bg-white text-gray-600 border-gray-200 hover:border-[#1D9BF0] hover:text-[#1D9BF0]"}`}>
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-500 space-y-6 pb-2">
                  <ModernDropdown label="Children" icon={Baby} name="children" value={formData.children} onChange={handleChange} options={CHILDREN_OPTIONS} placeholder="Select an option" />
                  <ModernDropdown label="Drinking" icon={Wine} name="drinking" value={formData.drinking} onChange={handleChange} options={DRINKING_OPTIONS} placeholder="Select an option" />
                  <ModernDropdown label="Smoking" icon={Cigarette} name="smoking" value={formData.smoking} onChange={handleChange} options={SMOKING_OPTIONS} placeholder="Select an option" />
                  
                  <div>
                    <label className="text-[12px] font-bold text-gray-500 mb-3 flex items-center gap-1.5">
                       <PawPrint size={14} className="text-gray-400" /> Pets (Multi-select)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {PET_OPTIONS.map((pet) => (
                          <button key={pet} type="button" onClick={() => handlePetSelection(pet)} className={`px-4 py-2 rounded-xl text-[13px] font-bold border transition-all duration-300 ${formData.pets.includes(pet) ? "bg-black text-white border-black shadow-sm" : "bg-white text-gray-600 border-gray-200 hover:border-[#1D9BF0] hover:text-[#1D9BF0]"}`}>
                            {pet}
                          </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-500 w-full space-y-6 pb-2">
                  
                  <ModernDropdown label="Most important thing? *" icon={Heart} name="coreValue" value={formData.coreValue} onChange={handleChange} options={CORE_VALUES} placeholder="Core Value" />

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3 border-b border-gray-100 pb-2">
                      <label className="text-[12px] font-bold text-gray-500 flex items-center gap-1.5">
                        <Tent size={14} className="text-gray-400" /> Interests *
                      </label>
                      <div className={`px-3 py-1 rounded-full text-[10px] font-bold transition-colors duration-300 ${formData.interests.length === 20 ? "bg-red-500 text-white" : "bg-[#1D9BF0]/10 text-[#1D9BF0]"}`}>
                        {formData.interests.length} / 20
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {INTEREST_CATEGORIES.map((category) => (
                        <div key={category.title} className="bg-gray-50 p-3 rounded-xl border border-gray-100 shadow-sm h-fit">
                          <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 border-b border-gray-100 pb-1">{category.title}</h4>
                          <div className="flex flex-wrap gap-1.5">
                            {category.items.map((item) => {
                              const isSelected = formData.interests.includes(item.id);
                              return (
                                <button 
                                  key={item.id} type="button" onClick={() => toggleInterest(item.id)} 
                                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[12px] font-bold transition-all duration-300 border ${isSelected ? "bg-[#1D9BF0] text-white border-[#1D9BF0] shadow-sm" : "bg-white text-gray-600 border-gray-200 hover:border-gray-400 hover:text-black"}`}
                                >
                                  <span>{item.icon}</span><span>{item.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}                    
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex gap-2 mt-2 pt-3 border-t border-gray-100 flex-shrink-0">
              {step > 1 && (
                <button type="button" onClick={prevStep} className="w-1/4 py-3 bg-white border border-gray-300 text-gray-700 font-bold rounded-xl hover:bg-gray-50 transition-all text-xs shadow-sm">
                  Back
                </button>
              )}
              <button type="submit" disabled={isPending} className="flex-1 py-3 bg-black text-white font-bold rounded-xl hover:bg-gray-800 transition-all shadow-md active:scale-[0.98] disabled:opacity-50 text-xs">
                {step === 4 ? (isPending ? "Saving..." : "Complete Profile") : "Next Step"}
              </button>
            </div>
          </form>
        </div>

       {/* SAĞ TARAF (GÖRSEL ALANI) */}
        {step !== 4 && (
        <div className="hidden lg:flex lg:w-2/3 bg-[#1D9BF0] items-center justify-center relative overflow-hidden p-6">
          <div className="absolute top-8 right-10 text-black opacity-5 text-9xl font-black italic select-none pointer-events-none">
            TALKO
          </div>

          <div className="relative max-w-[450px] w-full lg:w-[68%] flex items-end justify-center z-10 top-10">
            <img
              src={bearImg}
              alt="Friendly Bear"
              className="w-full h-auto object-contain pointer-events-none"
            />
            <div
              ref={eyesContainerRef}
              className="absolute top-[12%] left-[43%] w-[10%] h-[10%] z-10 pointer-events-none"
            />
            <div
              ref={eyesContainerRef}
              className="absolute z-20 top-[9.5%] left-[35%] transform -translate-x-1/2 -rotate-[30deg] w-[8%] aspect-square bg-white rounded-full flex items-center justify-center overflow-hidden shadow-sm border border-gray-200"
            >
              <div
                className="w-[40%] aspect-square bg-black rounded-full transition-transform duration-75 ease-out"
                style={{
                  transform: `translate(${pupilPos.x}px, ${pupilPos.y}px)`,
                }}
              />
            </div>
            <div
              ref={eyesContainerRef}
              className="absolute z-20 top-[12%] left-[46%] transform -translate-x-1/2 -rotate-[15deg] w-[8.5%] aspect-square bg-white rounded-full flex items-center justify-center overflow-hidden shadow-sm border border-gray-200"
            >
              <div
                className="w-[40%] aspect-square bg-black rounded-full transition-transform duration-75 ease-out"
                style={{
                  transform: `translate(${pupilPos.x}px, ${pupilPos.y}px)`,
                }}
              />
            </div>

            <div className="absolute top-[3%] -right-[25%] bg-white px-4 py-3 rounded-2xl rounded-bl-none shadow-xl transform -rotate-6 z-30 animate-bounce max-w-[185px]">
              <p className="text-xs xl:text-sm font-black text-black italic whitespace-nowrap">
                "Let's break the ice! 🧊"
              </p>
            </div>
          </div>
        </div>
        )}
      </div>
    </div>
  );
};

export default OnboardingPage;