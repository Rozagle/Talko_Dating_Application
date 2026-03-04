import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuthUser } from "../Hooks/useAuthUser.jsx";
import { Loader2 } from "lucide-react";

export default function ProtectedLayout() {
  const location = useLocation();
  const { authUser, isLoading, isFetching } = useAuthUser();
  
  if (isLoading || (isFetching && !authUser)) {
    return (
      <div className="h-screen bg-[#F7F9F9] flex flex-col items-center justify-center gap-6 font-sans">
        <div className="relative flex items-center justify-center">
          <div className="absolute w-32 h-32 bg-[#1D9BF0]/10 rounded-full animate-ping"></div>
          
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center border border-gray-100 shadow-xl z-10">
            <Loader2 className="animate-spin w-10 h-10 text-[#1D9BF0]" strokeWidth={3}/>
          </div>
        </div>
        
        <p className="text-gray-400 font-black tracking-widest text-xs animate-pulse">
          Authenticating...
        </p>
      </div>
    );
  }

  if (!authUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const isOnboarding = authUser?.isOnboarding;

  if (!isOnboarding && location.pathname !== "/onboarding") {
    return <Navigate to="/onboarding" replace />;
  }

  if (isOnboarding && location.pathname === "/onboarding") {
    return <Navigate to="/" replace />;
  }
return <div key="protected-content" className="w-full h-full"><Outlet /></div>;
}