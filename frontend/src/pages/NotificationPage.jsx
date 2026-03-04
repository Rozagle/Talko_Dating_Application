import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axiosINSTANCE from '../lib/axios.js';
import toast from 'react-hot-toast';
import Navbar from '../Components/layout/Navbar';
import { 
  UserCheck, UserX, Bell, Clock, Send, Inbox, User, Loader2, 
  Search, ChevronLeft, ChevronRight 
} from 'lucide-react';

const NotificationPage = () => {
  const queryClient = useQueryClient();

  const [sentSearchQuery, setSentSearchQuery] = useState('');
  const [sentCurrentPage, setSentCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 8; 

  const { data: incomingData, isLoading: loadingIncoming } = useQuery({
    queryKey: ['incomingRequests'],
    queryFn: async () => {
      const response = await axiosINSTANCE.get('/user/friend-requests/incoming');
      return response.data;
    },
  });

  const incomingRequests = Array.isArray(incomingData) ? incomingData : [];

  const { data: outgoingRequests = [], isLoading: loadingOutgoing } = useQuery({
    queryKey: ['outgoingRequests'],
    queryFn: async () => {
      const response = await axiosINSTANCE.get('/user/friend-requests/outgoing');
      return response.data;
    },
  });

  const { mutate: acceptRequest } = useMutation({
    mutationFn: async (requesterId) => {
      return await axiosINSTANCE.put(`/user/friend-requests/${requesterId}/accept`, { id: requesterId });
    },
    onSuccess: () => {
      toast.success('Request accepted');
      queryClient.invalidateQueries({ queryKey: ['incomingRequests'] });
      queryClient.invalidateQueries({ queryKey: ['friends'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });

  const { mutate: rejectRequest } = useMutation({
    mutationFn: async (requesterId) => {
      return await axiosINSTANCE.put(`/user/friend-requests/${requesterId}/reject`, { id: requesterId });
    },
    onSuccess: () => {
      toast.success('Request rejected');
      queryClient.invalidateQueries({ queryKey: ['incomingRequests'] });
      queryClient.invalidateQueries({ queryKey: ['users'] });
      queryClient.invalidateQueries({ queryKey: ['outgoingRequests'] }); 
    },
  });

  
  useEffect(() => {
    setSentCurrentPage(1);
  }, [sentSearchQuery]);

  const filteredOutgoing = outgoingRequests.filter(req => 
    req.recipient?.fullname?.toLowerCase().includes(sentSearchQuery.toLowerCase())
  );

  const totalPages = Math.ceil(filteredOutgoing.length / ITEMS_PER_PAGE);
  const paginatedOutgoing = filteredOutgoing.slice(
    (sentCurrentPage - 1) * ITEMS_PER_PAGE,
    sentCurrentPage * ITEMS_PER_PAGE
  );

  return (
    <div className="h-screen bg-[#F7F9F9] flex flex-col overflow-hidden font-sans">
      <Navbar />
      
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <div className="max-w-3xl mx-auto">
          
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-black text-black flex items-center gap-2 tracking-tight">
              <Bell className="text-[#F91880] fill-[#F91880]/10" size={28} />
              Notifications
            </h1>
            <p className="text-gray-500 text-sm mt-1 ml-9 font-medium">Manage your connection requests.</p>
          </div>

          <section className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Inbox size={20} className="text-[#1D9BF0]" /> Received Requests
              </h2>
              {incomingRequests.length > 0 && (
                <span className="bg-[#1D9BF0]/10 text-[#1D9BF0] text-xs font-bold px-3 py-1 rounded-full">
                  {incomingRequests.length} New
                </span>
              )}
            </div>

            <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden transition-all">
              {loadingIncoming ? (
                <div className="p-10 text-center flex flex-col items-center justify-center gap-3">
                  <div className="flex flex-col items-center justify-center h-40">
                    <div className="flex flex-row gap-1.5 mb-2">
                      <div className="w-2 h-2 bg-[#1D9BF0] rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                      <div className="w-2 h-2 bg-[#1D9BF0] rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                      <div className="w-2 h-2 bg-[#1D9BF0] rounded-full animate-bounce"></div>
                    </div>
                    <span className="text-gray-400 text-sm font-medium animate-pulse">
                      Checking requests...
                    </span>
                  </div>
                </div>
              ) : incomingRequests.length === 0 ? (
                <div className="p-12 text-center flex flex-col items-center justify-center animate-in fade-in zoom-in-95">
                  <div className="w-16 h-16 bg-[#1D9BF0]/5 rounded-full flex items-center justify-center mb-4">
                    <Inbox size={28} className="text-[#1D9BF0]" />
                  </div>
                  <p className="text-gray-500 font-bold text-sm">You don't have any pending requests.</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {incomingRequests.map((request) => (
                    <div
                      key={request._id}
                      className="group p-4 sm:p-5 flex items-center justify-between hover:bg-gray-50/80 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <img
                          src={request.requester?.profilePicture || 'https://avatar.iran.liara.run/public'}
                          className="w-14 h-14 rounded-full object-cover bg-gray-50 ring-2 ring-transparent group-hover:ring-[#1D9BF0]/20 transition-all duration-300"
                          alt="Profile"
                        />
                        <div>
                          <p className="font-bold text-[15px] text-black group-hover:text-[#1D9BF0] transition-colors">
                            {request.requester?.fullname}
                          </p>
                          <p className="text-xs font-medium text-gray-500 mt-0.5 flex items-center gap-1">
                            <span className="opacity-70">📍</span> {request.requester?.location || "Unknown"}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => acceptRequest(request.requester?._id)}
                          className="w-10 h-10 bg-[#1D9BF0]/10 text-[#1D9BF0] rounded-full flex items-center justify-center hover:bg-[#1D9BF0] hover:text-white transition-all duration-300 hover:scale-110 hover:shadow-md"
                          title="Accept Request"
                        >
                          <UserCheck size={18} strokeWidth={2.5} />
                        </button>
                        <button
                          onClick={() => rejectRequest(request.requester?._id)}
                          className="w-10 h-10 bg-red-50 text-red-500 rounded-full flex items-center justify-center hover:bg-red-500 hover:text-white transition-all duration-300 hover:scale-110 hover:shadow-md"
                          title="Decline Request"
                        >
                          <UserX size={18} strokeWidth={2.5} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="mb-12">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Send size={18} className="text-gray-400" /> Sent Requests
              </h2>
              
              {(outgoingRequests.length > 0 || sentSearchQuery) && (
                <div className="relative group w-full sm:w-[250px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#1D9BF0] transition-colors" size={16} />
                  <input
                    type="text"
                    placeholder="Search users..."
                    value={sentSearchQuery}
                    onChange={(e) => setSentSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-gray-200 rounded-xl font-medium text-sm outline-none focus:border-[#1D9BF0] focus:ring-4 focus:ring-[#1D9BF0]/10 transition-all placeholder-gray-400 shadow-sm"
                  />
                </div>
              )}
            </div>          
            
            {loadingOutgoing ? (
              <div className="p-8 flex justify-center">
                <Loader2 className="animate-spin text-gray-400" size={24} />
              </div>
            ) : outgoingRequests.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-3xl p-10 flex flex-col items-center justify-center text-center shadow-sm animate-in fade-in slide-in-from-bottom-2">
                 <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-3">
                    <Send size={24} className="text-gray-400" />
                  </div>
                <p className="text-gray-500 font-bold text-sm">You haven't sent any requests yet.</p>
              </div>
            ) : filteredOutgoing.length === 0 ? (
              <div className="bg-white border border-gray-200 rounded-3xl p-8 flex flex-col items-center justify-center text-center shadow-sm animate-in fade-in">
                <p className="text-gray-500 font-bold text-sm">No results found for "{sentSearchQuery}"</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4">
                  {paginatedOutgoing.map((req) => (
                    <div
                      key={req._id}
                      className="group bg-white border border-gray-200 p-4 rounded-2xl flex items-center justify-between shadow-sm hover:shadow-md hover:border-[#1D9BF0]/50 transition-all duration-300"
                    >
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <img
                            src={req.recipient?.profilePicture || 'https://avatar.iran.liara.run/public'}
                            className="w-12 h-12 rounded-full object-cover border border-gray-100 bg-gray-50"
                            alt="Profile"
                          />
                          <div className="absolute -bottom-0.5 -right-0.5 bg-[#1D9BF0] text-white p-0.5 rounded-full ring-2 ring-white">
                            <Clock size={10} strokeWidth={3} />
                          </div>
                        </div>
                        
                        <div className="min-w-0">
                          <p className="font-bold text-black text-[14px] truncate group-hover:text-[#1D9BF0] transition-colors">
                            {req.recipient?.fullname}
                          </p>
                          <p className="text-xs text-[#1D9BF0] font-bold mt-0.5 flex items-center gap-1">
                             <User size={12} /> Pending
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-4 mt-2 pb-10">
                    <button
                      onClick={() => setSentCurrentPage(p => Math.max(1, p - 1))}
                      disabled={sentCurrentPage === 1}
                      className="flex items-center justify-center w-10 h-10 bg-white border border-gray-200 text-gray-600 rounded-full hover:bg-gray-50 hover:text-black disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm active:scale-95"
                    >
                      <ChevronLeft size={18} strokeWidth={2.5} />
                    </button>
                    
                    <span className="text-sm font-bold text-gray-500 min-w-[80px] text-center">
                      {sentCurrentPage} / {totalPages}
                    </span>

                    <button
                      onClick={() => setSentCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={sentCurrentPage === totalPages}
                      className="flex items-center justify-center w-10 h-10 bg-white border border-gray-200 text-gray-600 rounded-full hover:bg-gray-50 hover:text-black disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm active:scale-95"
                    >
                      <ChevronRight size={18} strokeWidth={2.5} />
                    </button>
                  </div>
                )}
              </>
            )}
          </section>

        </div>
      </div>
    </div>
  );
};

export default NotificationPage;