import { useState } from "react";
import img from "/The_Three_Bears_Signup.webp"; 
import { Link, useNavigate } from "react-router-dom"; 
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axiosINSTANCE from "../lib/axios.js"; 
import toast from "react-hot-toast"; 

const SignUpPage = () => {
  const [signUpData, setSignUpData] = useState({
    fullname: "",
    email: "",
    password: "",
  });

  const navigate = useNavigate(); 
  const queryClient = useQueryClient();

  const { mutate: signUpMutate, isPending } = useMutation({
    mutationFn: async (data) => {
      const response = await axiosINSTANCE.post("/auth/signup", data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
      navigate("/onboarding"); 
      toast.success("Account created successfully");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "An error occurred");
    }
  });

  const handleSignupSubmit = (e) => {
    e.preventDefault();
    signUpMutate(signUpData);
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

          <h2 className="text-3xl font-bold text-black mb-2">Happily ever after starts here.</h2>
          <p className="text-gray-500 mb-8 text-sm">Create your account to find your match today.</p>

          <form onSubmit={handleSignupSubmit} className="space-y-5">
            
            <div className="group relative border border-gray-300 focus-within:border-[#1D9BF0] focus-within:ring-1 focus-within:ring-[#1D9BF0] rounded px-3 pb-1.5 pt-2.5 transition-colors">
              <label className="block text-xs font-medium text-gray-500 group-focus-within:text-[#1D9BF0] transition-colors">
                Full Name
              </label>
              <input
                type="text"
                required
                value={signUpData.fullname}
                onChange={(e) => setSignUpData({ ...signUpData, fullname: e.target.value })}
                className="block w-full border-0 p-0 text-gray-900 placeholder:text-gray-400 focus:ring-0 sm:text-sm sm:leading-6 font-medium bg-transparent outline-none"
                placeholder="John Doe"
              />
            </div>

            <div className="group relative border border-gray-300 focus-within:border-[#1D9BF0] focus-within:ring-1 focus-within:ring-[#1D9BF0] rounded px-3 pb-1.5 pt-2.5 transition-colors">
              <label className="block text-xs font-medium text-gray-500 group-focus-within:text-[#1D9BF0] transition-colors">
                Email
              </label>
              <input
                type="email"
                required
                value={signUpData.email}
                onChange={(e) => setSignUpData({ ...signUpData, email: e.target.value })}
                className="block w-full border-0 p-0 text-gray-900 placeholder:text-gray-400 focus:ring-0 sm:text-sm sm:leading-6 font-medium bg-transparent outline-none"
                placeholder="hello@example.com"
              />
            </div>

            <div className="space-y-1.5">
              <div className="group relative border border-gray-300 focus-within:border-[#1D9BF0] focus-within:ring-1 focus-within:ring-[#1D9BF0] rounded px-3 pb-1.5 pt-2.5 transition-colors">
                <label className="block text-xs font-medium text-gray-500 group-focus-within:text-[#1D9BF0] transition-colors">
                  Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={signUpData.password}
                  onChange={(e) => setSignUpData({ ...signUpData, password: e.target.value })}
                  className="block w-full border-0 p-0 text-gray-900 placeholder:text-gray-400 focus:ring-0 sm:text-sm sm:leading-6 font-medium bg-transparent outline-none"
                  placeholder="••••••••"
                />
              </div>
              <p className="text-[11px] text-gray-400 pl-1 font-medium">
                * Minimum 8 characters, at least 1 uppercase letter and 1 number required.
              </p>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full py-3.5 bg-black text-white font-bold rounded-full hover:bg-gray-800 transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-base shadow-lg shadow-gray-200"
            >
              {isPending ? "Creating Account..." : "Create account"}
            </button>
          </form>

          <p className="mt-8 text-sm text-gray-500">
            Have an account already? <Link to="/login" className="text-[#1D9BF0] font-medium hover:underline">Log in</Link>
          </p>
        </div>

        <div className="hidden lg:flex w-1/2 bg-[#1D9BF0] items-center justify-center p-10 relative overflow-hidden order-2">
          
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '90px 90px' }}></div>
          
          <div className="relative z-10 w-full max-w-lg px-8 animate-float">
            <div className="bg-white/15 backdrop-blur-md p-6 rounded-[2.5rem] shadow-2xl border border-white/30 transform transition-transform hover:scale-[1.02] duration-500">
               <div className="aspect-[4/5] bg-white flex items-center justify-center overflow-hidden rounded-[2rem] relative shadow-inner">
                  <img 
                    src={img}
                    alt="Talko Friends" 
                    className="object-cover w-full h-full" 
                  />
                  
                  <div className="absolute bottom-6 left-6 bg-white/90 backdrop-blur px-4 py-2 rounded-full shadow-lg flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                    <span className="text-xs font-bold text-gray-800">500+ Online Now</span>
                  </div>
               </div>
            </div>

            <div className="text-center mt-10">
              <h3 className="text-3xl font-black text-white tracking-tight mb-2">Find your soulmate</h3>
              <p className="text-blue-100 text-lg font-medium opacity-90">Start your journey with millions of users</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default SignUpPage;