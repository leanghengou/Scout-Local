import { supabaseClientData } from "./supabase/client";

export async function apiFetch(path: string, options: RequestInit = {}) {
const supabase = supabaseClientData();

const { data: { session } } = await supabase.auth.getSession();
console.log(session, "wassup")
 const requestOptions: RequestInit = {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
      Authorization: `Bearer ${session?.access_token}`,
    },
  };

return fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, requestOptions);
}