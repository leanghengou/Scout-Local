import { createClient } from "@supabase/supabase-js";
import "dotenv/config"
export const supabase = createClient(
process.env.SUPABASE_URL,
process.env.SUPABASE_PUBLISHABLE_KEY
);

// Client that acts as the logged-in user, so inserts run as the `authenticated` role
// instead of `anon`. Use this for any query that should respect the user's permissions.
export function supabaseForUser(accessToken) {
  return createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_PUBLISHABLE_KEY,
    { 
      
    global: { headers: { Authorization: `Bearer ${accessToken}`}},
     auth: { persistSession: false, autoRefreshToken: false }
  
  
  }
    
  );
}

console.log("backend", supabase)