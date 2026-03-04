import { useEffect, useState, Fragment } from 'react';
import { StreamVideo, StreamVideoClient } from '@stream-io/video-react-sdk';
import { useAuthUser } from '../Hooks/useAuthUser';
import axiosINSTANCE from '../lib/axios';
import { Loader2 } from 'lucide-react';
import IncomingCallListener from '../Components/Call/IncomingCallListener';

const API_KEY = import.meta.env.VITE_STREAM_API_KEY;

let globalVideoClient = null;

export const StreamVideoProvider = ({ children }) => {
  const { authUser } = useAuthUser();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!authUser) {
      if (globalVideoClient) {
        globalVideoClient.disconnectUser();
        globalVideoClient = null;
      }
      setIsReady(false);
      return;
    }

    if (globalVideoClient && globalVideoClient.readOnlyStateContext?.user?.id === authUser._id) {
      setIsReady(true);
      return;
    }

    const initVideoClient = async () => {
      try {
        const { data } = await axiosINSTANCE.get("/chat/token");
        
        const client = new StreamVideoClient({
          apiKey: API_KEY,
          user: {
            id: authUser._id,
            name: authUser.fullname,
            image: authUser.profilePicture || "https://avatar.iran.liara.run/public",
          },
          token: data.token,
        });

        globalVideoClient = client;
        setIsReady(true);
      } catch (error) {
        console.error("There is an Error to Connect:", error);
      }
    };

    initVideoClient();
  }, [authUser]);

  return (
    <div id="armored-stream-wrapper" className="w-full h-full contents">
      {!isReady || !globalVideoClient ? (
        <div key="stream-loader-ui" className="h-screen bg-[#F7F9F9] flex flex-col items-center justify-center gap-6 font-sans z-50">
          <div className="relative flex items-center justify-center">
            <div className="absolute w-32 h-32 bg-[#1D9BF0]/10 rounded-full animate-ping"></div>
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center border border-gray-100 shadow-xl z-10">
              <Loader2 className="animate-spin w-10 h-10 text-[#1D9BF0]" strokeWidth={3}/>
            </div>
          </div>
          <p className="text-gray-400 font-black tracking-widest text-xs animate-pulse">Establishing Video Connection...</p>
        </div>
      ) : (
        <div key="stream-video-ui" className="w-full h-full contents">
          <StreamVideo client={globalVideoClient}>
            {children}
            <IncomingCallListener /> 
          </StreamVideo>
        </div>
      )}
    </div>
  );
};