import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { supabaseForUser } from '../lib/supabase.js';
import crypto from 'crypto'
import { google } from 'googleapis';
const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);
const router = Router();

// -------------------------get business from supabase sql--------------
// Each business gets its lead `status`, `call_count`, `called` and `last_called_at`.

router.get('/api/auth/google', requireAuth, async (req, res) => {


const state = crypto.randomBytes(32).toString('hex')    
  const { error } = await supabaseForUser(req.accessToken)
    .from('oauth_states')
    .insert({ state, user_id: req.user.id });
    console.log("id user", req.user.id )
  if (error) return res.status(400).json({ error: error.message });



const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    include_granted_scopes: true,
    scope: ['https://www.googleapis.com/auth/gmail.send'],
    state,
  });

  res.json({ url });
});

export default router;
