"use client";
import { useRouter } from "next/navigation";
import { supabaseClientData } from "@/lib/supabase/client";

export default function SignOutButton() {
  const router = useRouter()
  const handleSignOut = async () => {
  await supabaseClientData().auth.signOut();
  router.push("/login");
};
  return (
    <button
      type="button"
     onClick={handleSignOut}
      className="rounded-md bg-[#111] px-3 py-1.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-neutral-800 active:scale-95"
    >
      Sign out
    </button>
  );
}
