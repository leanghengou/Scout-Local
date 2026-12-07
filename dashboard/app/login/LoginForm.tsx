"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {  supabaseClientData } from "@/lib/supabase/client";
import { useRouter } from 'next/navigation';


type Mode = "signin" | "signup";

export default function LoginForm() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");

  // UI only: no Supabase or API call yet.
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const supabase = supabaseClientData();
    if (isSignIn){
      const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return alert(error.message);
    router.push('/');
    } else{

      if(confirmPassword === password){

const { error } = await supabase.auth.signUp({ email, options: { data: { display_name: username, phone } }, password });  
        
    if (error) return alert(error.message);
    alert('Check your email to confirm your account.');
    }else{
      alert("Passwords don't match")
    }

      }
      
  };

  const isSignIn = mode === "signin";

  return (
    <main className="flex w-full items-center justify-center px-6 lg:w-1/2">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="w-full max-w-sm"
      >
        {/* Mode toggle */}
        <div className="relative mb-8 grid grid-cols-2 rounded-lg bg-neutral-100 p-1">
          {(["signin", "signup"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`relative z-10 rounded-md py-1.5 text-sm font-medium transition-colors ${
                mode === m ? "text-[#111]" : "text-neutral-500 hover:text-neutral-700"
              }`}
            >
              {mode === m && (
                <motion.span
                  layoutId="auth-tab-indicator"
                  className="absolute inset-0 -z-10 rounded-md bg-white shadow-sm"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              )}
              {m === "signin" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            <h1 className="mb-6 text-2xl font-semibold tracking-tight">
              {isSignIn ? "Welcome back" : "Create your account"}
            </h1>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-neutral-700">Email</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@yourstudio.com"
                  autoComplete="email"
                  className="h-10 rounded-lg border border-neutral-200 px-3 text-sm placeholder:text-neutral-400 outline-none transition focus:border-[#1F7A72] focus:ring-2 focus:ring-[#1F7A72]/20"
                />
              </label>
 


        {!isSignIn && 
             (
             <>
             <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-neutral-700">Username</span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Write your name"
                  autoComplete="name"
                  className="h-10 rounded-lg border border-neutral-200 px-3 text-sm placeholder:text-neutral-400 outline-none transition focus:border-[#1F7A72] focus:ring-2 focus:ring-[#1F7A72]/20"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-neutral-700">Phone</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Your phone number"
                  autoComplete="tel"
                  className="h-10 rounded-lg border border-neutral-200 px-3 text-sm placeholder:text-neutral-400 outline-none transition focus:border-[#1F7A72] focus:ring-2 focus:ring-[#1F7A72]/20"
                />
              </label>
              
     </>
            
            )}

              <label className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-neutral-700">Password</span>
                  {isSignIn && (
                    <a href="#" className="text-xs text-neutral-500 underline-offset-2 hover:text-[#111] hover:underline">
                      Forgot password?
                    </a>
                  )}
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                  autoComplete={isSignIn ? "current-password" : "new-password"}
                  className="h-10 rounded-lg border border-neutral-200 px-3 text-sm placeholder:text-neutral-400 outline-none transition focus:border-[#1F7A72] focus:ring-2 focus:ring-[#1F7A72]/20"
                />
              </label>

                {!isSignIn && 
             (

              <label className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-neutral-700">Password</span>
                  {isSignIn && (
                    <a href="#" className="text-xs text-neutral-500 underline-offset-2 hover:text-[#111] hover:underline">
                      Forgot password?
                    </a>
                  )}
                </div>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Your comfirm password"
                  autoComplete={isSignIn ? "current-password" : "new-password"}
                  className="h-10 rounded-lg border border-neutral-200 px-3 text-sm placeholder:text-neutral-400 outline-none transition focus:border-[#1F7A72] focus:ring-2 focus:ring-[#1F7A72]/20"
                />
              </label>
             )
             
             }

              <motion.button
                type="submit"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className="mt-2 h-10 rounded-lg bg-[#111] text-sm font-medium text-white transition-colors hover:bg-neutral-800"
              >
                {isSignIn ? "Sign in" : "Create account"}
              </motion.button>
            </form>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </main>
  );
}
