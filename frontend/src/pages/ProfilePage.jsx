import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosINSTANCE from "../lib/axios.js";
import toast from "react-hot-toast";
import Navbar from "../Components/layout/Navbar";
import { ProfilePhotoUpload } from "../Components/Profile/ProfilePhotoUpload";
import { ModernInput, ModernTextarea, ModernDropdown, TagDropdown } from "../Components/common/Form/ModernInputs";
import { useAuthUser } from "../Hooks/useAuthUser.jsx";
import { 
  User, MapPin, AlignLeft, Calendar, Smile, Ruler, Weight, GraduationCap, Sparkles, 
  Wine, Cigarette, Heart, Languages, Tent, Save, Loader2, Target, Anchor, PawPrint, Baby,
  Globe2, Users, HeartHandshake, BookOpen, Book, Mail, ShieldCheck, BadgeCheck, AlertCircle, 
  Check
} from "lucide-react";

import { LANGUAGES } from "../constants/language.js";
import { COUNTRIES } from "../constants/countries.js";
import { 
  GENDERS, PRONOUNS, EDUCATION_LEVELS, CHILDREN_OPTIONS, DRINKING_OPTIONS, 
  SMOKING_OPTIONS, PET_OPTIONS, RELIGION_OPTIONS, ORIENTATION_OPTIONS, 
  MARITAL_STATUS_OPTIONS, ETHNICITY_OPTIONS, CORE_VALUES, RELATIONSHIP_GOALS, 
  ZODIAC_SIGNS, INTEREST_CATEGORIES
} from "../constants/profileOptions.js";

const COUNTRY_OPTIONS = COUNTRIES.map(c => ({ id: c.name, label: c.name }));

const ProfilePage = () => {
  const queryClient = useQueryClient();
  const { authUser, isLoading: isAuthLoading } = useAuthUser();

  const [formData, setFormData] = useState({
    fullname: "", email: "", bio: "", age: "", gender: "", pronouns: "", location: "", 
    height: "", weight: "", zodiac: "", education: "", children: "", 
    drinking: "", smoking: "", relationshipGoal: "", coreValue: "",
    religion: "", orientation: "", maritalStatus: "", 
    nationality: "", ethnicity: "", profilePicture: "", 
    pets: [], interests: [], language: [], learningLanguages: []
  });

  const [syncedUserId, setSyncedUserId] = useState(null);

  useEffect(() => {
    if (authUser && authUser._id !== syncedUserId) {
      setFormData({
        ...authUser,
        fullname: authUser.fullname || "", 
        email: authUser.email || "", 
        bio: authUser.bio || "",
        age: authUser.age || "", 
        profilePicture: authUser.profilePicture || "", 
        relationshipGoal: Array.isArray(authUser.relationshipGoal) ? (authUser.relationshipGoal[0] || "") : (authUser.relationshipGoal || ""),
        nationality: Array.isArray(authUser.nationality) ? (authUser.nationality[0] || "") : (authUser.nationality || ""),
        ethnicity: Array.isArray(authUser.ethnicity) ? (authUser.ethnicity[0] || "") : (authUser.ethnicity || ""),
        pets: Array.isArray(authUser.pets) ? authUser.pets : [],
        interests: Array.isArray(authUser.interests) ? authUser.interests : (authUser.interests ? authUser.interests.split(",") : []),
        language: Array.isArray(authUser.language) ? authUser.language : (authUser.language ? authUser.language.split(",") : []),
        learningLanguages: Array.isArray(authUser.learningLanguages) ? authUser.learningLanguages : [],
      });
      setSyncedUserId(authUser._id); 
    }
  }, [authUser, syncedUserId]);

  const hasCustomPhoto = formData.profilePicture && !formData.profilePicture.includes("avatar.iran.liara.run");

  const handleChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  const toggleSelection = (field, item) => setFormData(prev => prev[field].includes(item) ? { ...prev, [field]: prev[field].filter(i => i !== item) } : { ...prev, [field]: [...prev[field], item] });
  const addTag = (field, tag) => { if (!formData[field].includes(tag)) setFormData(prev => ({ ...prev, [field]: [...prev[field], tag] })); };
  const removeTag = (field, tag) => { setFormData(prev => ({ ...prev, [field]: prev[field].filter(t => t !== tag) })); };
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

  const { mutate: updateProfile, isPending } = useMutation({
    mutationFn: async (updateData) => {
      let finalProfilePicture = updateData.profilePicture;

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
        if (cloudData.secure_url) finalProfilePicture = cloudData.secure_url;
      }

      const payload = { ...updateData, profilePicture: finalProfilePicture };
      const excludedFields = ['friends', 'passedUsers', 'createdAt', 'updatedAt', '__v', '_id'];
      excludedFields.forEach(field => delete payload[field]);

      const stringToArrayFields = ['relationshipGoal', 'coreValue', 'nationality', 'ethnicity'];
      stringToArrayFields.forEach(field => {
        if (typeof payload[field] === 'string' && payload[field].trim() !== '') {
          payload[field] = [payload[field]]; 
        } else if (payload[field] === '') {
          payload[field] = []; 
        }
      });

      const numberFields = ['age', 'height', 'weight'];
      numberFields.forEach(field => {
        if (payload[field] === "" || payload[field] === null || isNaN(payload[field])) {
          delete payload[field]; 
        } else {
          payload[field] = Number(payload[field]);
        }
      });

      if (payload.location && payload.location !== authUser?.location && !payload.latitude) {
        try {
          const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(payload.location)}`);
          const data = await response.json();
          if (data && data.length > 0) {
            payload.latitude = parseFloat(data[0].lat);
            payload.longitude = parseFloat(data[0].lon);
          }
        } catch (error) { console.error("Geocoding hatası:", error); }
      }

      const res = await axiosINSTANCE.put("/user/profile", payload); 
      return res.data;
    },
    onSuccess: () => {
      toast.success("Profile updated");
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
    },
    onError: (error) => {
      console.error("Backend Error Detail:", error.response?.data);
      const errorMsg = error.response?.data?.errors 
        ? error.response.data.errors.map(e => e.message).join(', ') 
        : "Validation failed.";
      toast.error(errorMsg);
    }
  });

  if (isAuthLoading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-[#F7F9F9] font-sans">
        <div className="relative flex items-center justify-center w-32 h-32">
          <div className="absolute inset-0 bg-[#1D9BF0]/10 rounded-full animate-ping" style={{ animationDuration: '2s' }}></div>
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center border border-gray-100 shadow-xl z-10">
            <Loader2 className="animate-spin w-10 h-10 text-[#1D9BF0]" strokeWidth={3}/>
          </div>
        </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F9F9] font-sans pb-32">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 pt-28 md:pt-36">
        
        <div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-4">
          <div>
            <h1 className="text-4xl font-black text-black tracking-tight mb-2">Settings</h1>
            <p className="text-gray-500 font-medium text-lg">Manage your profile details & preferences.</p>
          </div>
          <button onClick={() => updateProfile(formData)} disabled={isPending} className="hidden md:flex bg-[#1D9BF0] text-white px-8 py-3.5 rounded-full font-bold uppercase tracking-widest text-[13px] items-center gap-2 hover:bg-[#1A8CD8] transition-all shadow-[0_10px_20px_rgba(29,155,240,0.3)] active:scale-95 disabled:opacity-50">
            {isPending ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />} Save Changes
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <div className="lg:col-span-4 space-y-6">
            
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-200">
               <ProfilePhotoUpload 
                 currentPhoto={formData.profilePicture} 
                 userName={formData.fullname} 
                 onPhotoChange={(base64) => setFormData(prev => ({...prev, profilePicture: base64}))} 
               />
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-200 relative overflow-hidden">
              <h3 className="font-black text-black flex items-center gap-2 text-lg mb-5 relative z-10">
                <ShieldCheck className="text-[#1D9BF0]" size={20} strokeWidth={2.5} /> Verification
              </h3>
              
              {hasCustomPhoto ? (
                <div className="flex items-center justify-between bg-[#1D9BF0]/5 border border-[#1D9BF0]/20 p-5 rounded-2xl relative overflow-hidden group">
                  <div className="relative z-10">
                    <h4 className="font-black text-black text-[15px] flex items-center gap-1.5">Verified <BadgeCheck size={18} className="text-[#1D9BF0] fill-[#1D9BF0]/20" /></h4>
                    <p className="text-[12px] text-gray-500 font-bold mt-1 leading-snug max-w-[160px]">Your photo is verified. You have a trusted profile badge.</p>
                  </div>
                  <div className="w-8 h-8 bg-[#1D9BF0] rounded-full flex items-center justify-center shadow-md scale-110 relative z-10">
                    <Check size={18} strokeWidth={4} className="text-white animate-in zoom-in spin-in-90 duration-500" />
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between bg-gray-50 border border-gray-200 p-5 rounded-2xl relative overflow-hidden">
                  <div>
                    <h4 className="font-bold text-gray-700 text-[15px] flex items-center gap-1.5">Get Verified <AlertCircle size={16} className="text-gray-400" /></h4>
                    <p className="text-[12px] text-gray-500 font-medium mt-1 leading-snug max-w-[160px]">Upload your own photo to get the blue verified badge.</p>
                  </div>
                  <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-400">
                    <ShieldCheck size={20} />
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-200 space-y-5">
              <h3 className="font-black text-black flex items-center gap-2 text-lg"><User className="text-[#1D9BF0]" size={20} strokeWidth={2.5} /> Basics</h3>
              <ModernInput label="Full Name" icon={User} name="fullname" value={formData.fullname} onChange={handleChange} placeholder="John Doe" />
              <ModernInput label="Email Address" icon={Mail} name="email" value={formData.email} onChange={handleChange} placeholder="hello@example.com" disabled={true} /> 
              <ModernInput label="Age" icon={Calendar} name="age" type="number" value={formData.age} onChange={handleChange} placeholder="25" />
              <ModernInput label="Height" icon={Ruler} name="height" type="number" value={formData.height} onChange={handleChange} suffix="cm" />
              <ModernInput label="Weight" icon={Weight} name="weight" type="number" value={formData.weight} onChange={handleChange} suffix="kg" />
              <ModernDropdown label="Education" icon={GraduationCap} name="education" value={formData.education} onChange={handleChange} options={EDUCATION_LEVELS} />
            </div>
          </div>

          <div className="lg:col-span-8 space-y-6">
            
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-200">
              <h3 className="font-black text-black flex items-center gap-2 text-lg mb-6"><AlignLeft className="text-[#1D9BF0]" size={20} strokeWidth={2.5} /> About Me</h3>
              <ModernTextarea label="Bio" name="bio" value={formData.bio} onChange={handleChange} placeholder="Write something about yourself..." />
            </div>
            
             <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-200">
               <h3 className="font-black text-black flex items-center gap-2 text-lg mb-6"><Sparkles className="text-[#1D9BF0]" size={20} strokeWidth={2.5} /> Identity & Values</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ModernDropdown label="Gender" icon={Smile} name="gender" value={formData.gender} onChange={handleChange} options={GENDERS} />
                <ModernDropdown label="Pronouns" icon={Anchor} name="pronouns" value={formData.pronouns} onChange={handleChange} options={PRONOUNS} />
                <ModernDropdown label="Orientation" icon={HeartHandshake} name="orientation" value={formData.orientation} onChange={handleChange} options={ORIENTATION_OPTIONS} placeholder="Sexual Orientation" />
                <ModernDropdown label="Marital Status" icon={Users} name="maritalStatus" value={formData.maritalStatus} onChange={handleChange} options={MARITAL_STATUS_OPTIONS} />
                <ModernDropdown label="Zodiac Sign" icon={Sparkles} name="zodiac" value={formData.zodiac} onChange={handleChange} options={ZODIAC_SIGNS} />
                <ModernDropdown label="Core Value" icon={Heart} name="coreValue" value={formData.coreValue} onChange={handleChange} options={CORE_VALUES} placeholder="What matters most?" />
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-200">
               <h3 className="font-black text-black flex items-center gap-2 text-lg mb-6"><Globe2 className="text-[#1D9BF0]" size={20} strokeWidth={2.5} /> Background & Languages</h3>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <ModernDropdown label="Location" icon={MapPin} name="location" value={formData.location} onChange={handleChange} options={COUNTRY_OPTIONS} placeholder="e.g. Turkey" />
                  <ModernDropdown label="Religion" icon={Book} name="religion" value={formData.religion} onChange={handleChange} options={RELIGION_OPTIONS} placeholder="Beliefs" />
                  <ModernDropdown label="Nationality" icon={Globe2} name="nationality" value={formData.nationality} onChange={handleChange} options={COUNTRY_OPTIONS} placeholder="e.g. Turkish" />
                  <ModernDropdown label="Ethnicity" icon={Users} name="ethnicity" value={formData.ethnicity} onChange={handleChange} options={ETHNICITY_OPTIONS} placeholder="e.g. Hispanic" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  <TagDropdown label="Native Languages" icon={Languages} tags={formData.language} onAddTag={(t) => addTag('language', t)} onRemoveTag={(t) => removeTag('language', t)} options={LANGUAGES} displayKey="name" valueKey="code" />
                  <TagDropdown label="Learning Languages" icon={BookOpen} tags={formData.learningLanguages} onAddTag={(t) => addTag('learningLanguages', t)} onRemoveTag={(t) => removeTag('learningLanguages', t)} options={LANGUAGES} displayKey="name" valueKey="code" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-200">
               <h3 className="font-black text-black flex items-center gap-2 text-lg mb-6"><Heart className="text-[#1D9BF0]" size={20} strokeWidth={2.5} /> Lifestyle</h3>
              <div className="flex flex-col gap-6">
                <ModernDropdown label="Do you drink?" icon={Wine} name="drinking" value={formData.drinking} onChange={handleChange} options={DRINKING_OPTIONS} placeholder="Select an option..." />
                <ModernDropdown label="Do you smoke?" icon={Cigarette} name="smoking" value={formData.smoking} onChange={handleChange} options={SMOKING_OPTIONS} placeholder="Select an option..." />
                <ModernDropdown label="Do you have or want children?" icon={Baby} name="children" value={formData.children} onChange={handleChange} options={CHILDREN_OPTIONS} placeholder="Select an option..." />
                <ModernDropdown label="What are you looking for?" icon={Target} name="relationshipGoal" value={formData.relationshipGoal} onChange={handleChange} options={RELATIONSHIP_GOALS} placeholder="Select an option..." />
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-200 z-0">
               <h3 className="font-black text-black flex items-center gap-2 text-lg mb-6"><Tent className="text-[#1D9BF0]" size={20} strokeWidth={2.5} /> Hobbies & Pets</h3>
              <div className="space-y-8">
                <div>
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-3 block ml-1 flex items-center gap-2"><PawPrint size={14} /> Pets</label>
                  <div className="flex flex-wrap gap-2">
                    {PET_OPTIONS.map((pet) => (
                        <button key={pet} type="button" onClick={() => handlePetSelection(pet)} className={`px-4 py-2 rounded-xl text-[13px] font-bold border transition-all duration-300 ${formData.pets.includes(pet) ? "bg-black text-white border-black shadow-md scale-105" : "bg-white text-gray-600 border-gray-200 hover:border-[#1D9BF0] hover:text-[#1D9BF0]"}`}>
                          {pet}
                        </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest mb-3 block ml-1 flex items-center gap-2"><Tent size={14} /> Interests</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {INTEREST_CATEGORIES.map((cat) => (
                      <div key={cat.title} className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                        <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">{cat.title}</h4>
                        <div className="flex flex-wrap gap-2">
                          {cat.items.map((item) => (
                              <button key={item.id} type="button" onClick={() => toggleSelection('interests', item.id)} className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-[13px] font-bold border transition-all duration-300 ${formData.interests.includes(item.id) ? "bg-[#1D9BF0] text-white border-[#1D9BF0] shadow-md" : "bg-white text-gray-600 border-gray-200 hover:border-[#1D9BF0] hover:text-[#1D9BF0]"}`}>
                                <span>{item.icon}</span><span>{item.label}</span>
                              </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MOBİLE*/}
      <div className="md:hidden fixed bottom-6 left-0 w-full px-4 z-50">
        <button onClick={() => updateProfile(formData)} disabled={isPending} className="w-full bg-[#1D9BF0] text-white font-bold uppercase tracking-widest py-4 rounded-full shadow-[0_10px_20px_rgba(29,155,240,0.3)] flex items-center justify-center gap-2 active:scale-95 transition-transform disabled:opacity-50">
          {isPending ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />} Save Profile
        </button>
      </div>
    </div>
  );
};

export default ProfilePage;