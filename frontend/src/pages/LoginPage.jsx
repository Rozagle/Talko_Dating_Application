import { useState } from "react";
import img from "/Cubs.webp"; 
import { Link, useNavigate } from "react-router-dom"; 
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosINSTANCE from "../lib/axios.js"; 
import toast from "react-hot-toast"; 

const LoginPage = () => {
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const navigate = useNavigate(); 
  const queryClient = useQueryClient();

  const { mutate: loginMutate, isPending } = useMutation({
    mutationFn: async (data) => {
      const response = await axiosINSTANCE.post("/auth/login", data);
      return response.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["authUser"] });
      toast.success("Welcome back!");
      // Hafif bir gecikme ile geçiş animasyonuna izin ver
      setTimeout(() => {
        navigate("/", { replace: true });
      }, 150);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Invalid credentials.");
    }
  });

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    loginMutate(loginData);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#F7F9F9]">
      
      <div className="flex flex-col lg:flex-row w-full max-w-5xl bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200">
        
        <div className="w-full lg:w-1/2 p-8 sm:p-12 lg:p-16 flex flex-col justify-center order-1">
          
           <div className="flex items-center gap-2 mb-10">
            <div className="w-8 h-8 text-[#F91880]">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-black">Talko</h1>
          </div>

          <h2 className="text-3xl font-bold text-black mb-8">Welcome Back!</h2>

          <form onSubmit={handleLoginSubmit} className="space-y-6">

            <div className="group relative border border-gray-300 focus-within:border-[#1D9BF0] focus-within:ring-1 focus-within:ring-[#1D9BF0] rounded px-3 pb-1.5 pt-2.5 transition-colors">
              <label className="block text-xs font-medium text-gray-500 group-focus-within:text-[#1D9BF0] transition-colors">
                Email / Username
              </label>
              <input
                type="email"
                required
                value={loginData.email}
                onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                className="block w-full border-0 p-0 text-gray-900 placeholder:text-gray-400 focus:ring-0 sm:text-sm sm:leading-6 font-medium bg-transparent outline-none"
                placeholder="hello@example.com"
              />
            </div>

            <div className="group relative border border-gray-300 focus-within:border-[#1D9BF0] focus-within:ring-1 focus-within:ring-[#1D9BF0] rounded px-3 pb-1.5 pt-2.5 transition-colors">
              <label className="block text-xs font-medium text-gray-500 group-focus-within:text-[#1D9BF0] transition-colors">
                Password
              </label>
              <input
                type="password"
                required
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                className="block w-full border-0 p-0 text-gray-900 placeholder:text-gray-400 focus:ring-0 sm:text-sm sm:leading-6 font-medium bg-transparent outline-none"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3.5 bg-[#0F1419] text-white font-bold rounded-full hover:bg-black transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-base shadow-md"
            >
              {isPending ? "Logging in..." : "Log in"}
            </button>
            
             <div className="text-center mt-4">
                <button type="button" className="text-sm font-semibold text-gray-700 hover:text-black hover:underline border border-gray-300 rounded-full px-4 py-1.5 transition-colors">
                    Forgot password?
                </button>
            </div>

          </form>

          <p className="mt-10 text-sm text-gray-500">
            Don't have an account? <Link to="/signup" className="text-[#1D9BF0] font-medium hover:underline">Sign up</Link>
          </p>
        </div>

        <div className="hidden lg:flex w-1/2 bg-[#0F1419] items-center justify-center p-12 relative overflow-hidden order-2">
           <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-bl from-[#1D9BF0]/20 to-transparent"></div>
          
          <div className="relative z-10 w-full max-w-md text-center">
            <div className="bg-white/5 backdrop-blur-md p-4 rounded-3xl shadow-2xl mx-auto w-3/4 mb-8 border border-white/10 rotate-1 hover:rotate-0 transition-transform duration-500">
               <div className="aspect-square bg-gray-800 flex items-center justify-center overflow-hidden rounded-2xl relative">
                  <img 
                    src={img}
                    alt="Talko Login" 
                    className="object-contain w-full h-full p-2 opacity-90" 
                  />
               </div>
            </div>

            <h3 className="text-3xl font-bold tracking-tight text-white mb-4">Connect instantly.</h3>
            <p className="text-gray-400 font-medium text-lg">
              Everything you need to find your next date is right here.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LoginPage;