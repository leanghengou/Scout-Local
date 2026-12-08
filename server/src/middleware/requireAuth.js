import { supabase } from "../lib/supabase.js";

export async function requireAuth(req, res, next) {
    // -------Check header token /dashboard/api.ts
const token = req.headers.authorization?.replace("Bearer ", "");
// ---------------------------------
if (!token) return res.status(401).json({ error: "Not logged in" });
const { data, error } = await supabase.auth.getUser(token);
if (error || !data.user) return res.status(401).json({ error: "Invalid token" });
req.user = data.user;
req.accessToken = token; // Routes use this to query Supabase as the user


// -----------Calling allow the app.get("/api/me"...) to run in /service/index.js
next();
}