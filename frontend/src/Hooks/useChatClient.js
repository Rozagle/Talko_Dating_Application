import { useState, useEffect } from 'react';
import { StreamChat } from 'stream-chat';
import axiosINSTANCE from '../lib/axios';
import { useAuthUser } from './useAuthUser';

const API_KEY = import.meta.env.VITE_STREAM_API_KEY;

let chatClient = StreamChat.getInstance(API_KEY);
let isConnecting = false; 

export const useChatClient = () => {
    const [client, setClient] = useState(null);
    const [loading, setLoading] = useState(true);
    const { authUser, isLoading: isAuthLoading } = useAuthUser();

    useEffect(() => {
        if (isAuthLoading) return;

        const initChat = async () => {
            if (!authUser) {
                if (chatClient.userID) {
                    await chatClient.disconnectUser();
                }
                setClient(null);
                setLoading(false);
                return;
            }

            if (chatClient.userID === authUser._id) {
                setClient(chatClient);
                setLoading(false);
                return;
            }

            if (isConnecting) {
                return; 
            }
            
            isConnecting = true;

            try {
                setLoading(true);
                
                if (chatClient.userID) {
                    await chatClient.disconnectUser();
                }

                const { data } = await axiosINSTANCE.get('/chat/token');
                
                await chatClient.connectUser(
                    { id: authUser._id, name: authUser.fullname, image: authUser.profilePicture },
                    data.token
                );
                              
                setClient(chatClient);
            } catch (error) {
                console.error("Bağlantı hatası:", error);
                setClient(null);
            } finally {
                isConnecting = false; 
                setLoading(false);
            }
        };

        initChat();
    }, [authUser?._id, isAuthLoading]);

    return { client, loading };
};