import { useQuery } from "@tanstack/react-query";
import axiosINSTANCE from "../lib/axios.js";
import Navbar from "../Components/layout/Navbar";
import MapExplore from "../Components/Explore/MapExplore";
import { Loader2 } from "lucide-react";
import { useMemo } from "react";
import ExploreToggle from "../Components/Explore/ExploreToggle";

const MapPage = () => {

  const { data: recommendedUsers = [], isLoading } = useQuery({
    queryKey: ["exploreUsers"],
    queryFn: async () => {
      const response = await axiosINSTANCE.get("/user");
      return response.data;
    }
  });

  const safeUsers = useMemo(() => {
    return recommendedUsers.map(user => {
      let lat = user.latitude || user.geoCoords?.coordinates?.[1];
      let lng = user.longitude || user.geoCoords?.coordinates?.[0];

      if (lat === undefined || lng === undefined || isNaN(lat) || isNaN(lng)) {
        const fallbackSeedLat = parseInt(user._id?.slice(-3) || "123", 16) / 4095;
        const fallbackSeedLng = parseInt(user._id?.slice(-6, -3) || "456", 16) / 4095;
        
        lat = 38.0 + (fallbackSeedLat * 10); 
        lng = 28.0 + (fallbackSeedLng * 15); 
      }

      return {
        ...user,
        latitude: Number(lat),
        longitude: Number(lng)
      };
    });
  }, [recommendedUsers]);

  return (
    <div className="h-screen flex flex-col bg-[#F7F9F9] overflow-hidden font-sans">
      <Navbar />

      <ExploreToggle variant="map" activeTab="map" />

      <div className="flex-1 relative w-full h-full">
        {isLoading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#F7F9F9] z-10 gap-5">
            <div className="relative flex items-center justify-center w-32 h-32">
              <div className="absolute inset-0 bg-[#1D9BF0]/10 rounded-full animate-ping" style={{ animationDuration: '2s' }}></div>
              <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center border border-gray-100 shadow-xl z-10">
                <Loader2 className="animate-spin w-10 h-10 text-[#1D9BF0]" strokeWidth={3}/>
              </div>
            </div>
            <p className="text-gray-400 font-black tracking-widest text-xs animate-pulse mt-4">
              Mapping Users...
            </p>
          </div>
        ) : (
          <MapExplore 
            users={safeUsers} 
            currentUserCoords={null} 
          />
        )}
      </div>
    </div>
  );
};

export default MapPage;