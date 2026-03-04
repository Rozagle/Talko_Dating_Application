import { Link, useLocation } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosINSTANCE from "../../lib/axios.js";
import toast from "react-hot-toast";
import {
  UsersRound,
  Bell,
  LogOut,
  GalleryVerticalEnd,
  Globe2, 
} from "lucide-react";
import { useAuthUser } from "../../Hooks/useAuthUser.jsx";
import { useChatClient } from "../../Hooks/useChatClient.js";

const Navbar = () => {
  const location = useLocation();
  const queryClient = useQueryClient();
  const { authUser } = useAuthUser();
  const { client: chatClient } = useChatClient(); 

  const { mutate: logout } = useMutation({
    mutationFn: async () => await axiosINSTANCE.post("/auth/logout"),
    onSuccess: () => {
      // Önce cache'i temizle
      queryClient.setQueryData(["authUser"], null);
      queryClient.removeQueries({ queryKey: ["authUser"] });
      
      toast.success("See you later! 👋");

      window.location.href = "/login"; 
    },
    onError: () => toast.error("Logout failed"),
  });

  const handleLogoutClick = async () => {
    if (chatClient) {
      try {
        await chatClient.disconnectUser();
      } catch (error) {
        console.error("Disconnect error:", error);
      }
    }
    
    logout(); 
  };

  const avatars = [
    "🐻", "🐼", "🐻‍❄️", "🐨", "🐯", "🦁", "🐷", "🐸", "🐵", "🦊",
    "🐰", "🐔", "🐧", "🐢", "🐙", "🦄", "🐝", "🐬", "🐴", "🐺",
    "🦉", "🐗", "🐛", "🦖", "🐠", "🐳", "🦋", "🐞", "🐐", "🦥",
    "🦦", "🦨", "🦩", "🐓", "🦃", "🦢", "🦫", "🐕", "🐈",
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="h-16 bg-white/90 backdrop-blur-md border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 md:px-8 z-50 sticky top-0 w-full">
      
      <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
        <div className="w-8 h-8 text-[#F91880]">
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
        </div>
        <span className="text-xl font-black tracking-tight text-black hidden sm:block">
          Talko
        </span>
      </Link>

      <div className="flex items-center gap-1 sm:gap-2">

        <Link 
          to="/friends" 
          className={`flex items-center justify-center w-10 h-10 rounded-full transition-all group ${isActive('/friends') ? 'text-[#1D9BF0] bg-[#1D9BF0]/10' : 'text-gray-500 hover:bg-gray-100 hover:text-black'}`}
        >
          <div className="relative">
            <UsersRound size={22} className="stroke-[2.5px]" />
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-[#1D9BF0] border-2 border-white rounded-full"></span>
          </div>
        </Link>

        <Link 
          to="/explore" 
          className={`flex items-center justify-center w-10 h-10 rounded-full transition-all group ${isActive('/explore') ? 'text-[#1D9BF0] bg-[#1D9BF0]/10' : 'text-gray-500 hover:bg-gray-100 hover:text-black'}`}
        >
          <GalleryVerticalEnd size={22} className="stroke-[2.5px]" />
        </Link>

        <Link 
          to="/map" 
          className={`flex items-center justify-center w-10 h-10 rounded-full transition-all group ${isActive('/map') ? 'text-[#1D9BF0] bg-[#1D9BF0]/10' : 'text-gray-500 hover:bg-gray-100 hover:text-black'}`}
        >
          <Globe2 size={22} className="stroke-[2.5px]" />
        </Link>

        <Link 
          to="/notifications" 
          className={`flex items-center justify-center w-10 h-10 rounded-full transition-all group relative ${isActive('/notifications') ? 'text-[#1D9BF0] bg-[#1D9BF0]/10' : 'text-gray-500 hover:bg-gray-100 hover:text-black'}`}
        >
          <Bell size={22} className="stroke-[2.5px]" />
          <span className="absolute top-2 right-2.5 w-2 h-2 bg-[#F91880] rounded-full"></span>
        </Link>

        <Link 
          to="/profile" 
          className="ml-1 sm:ml-2 flex items-center gap-2 pl-1 pr-3 py-1 bg-white border border-gray-200 rounded-full hover:bg-gray-50 hover:border-gray-300 transition-all group shadow-sm"
        >
          <div className="w-7 h-7 bg-gray-100 rounded-full flex items-center justify-center text-black border border-gray-200 overflow-hidden">
            {authUser?.profilePicture ? (
              <img src={authUser.profilePicture} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-sm bg-gray-50">
                {avatars[authUser?.avatarIndex || 0]}
              </div>
            )}
          </div>
          <span className="text-xs font-bold text-gray-700 hidden md:block truncate max-w-[80px]">
            {authUser?.fullname?.split(" ")[0] || "User"}
          </span>
        </Link>

        <button 
          onClick={handleLogoutClick} 
          className="ml-1 flex items-center justify-center w-10 h-10 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all" 
          title="Log Out"
        >
          <LogOut size={20} className="stroke-[2.5px]" />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;