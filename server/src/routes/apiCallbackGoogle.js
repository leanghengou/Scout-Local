import { createClient } from '@supabase/supabase-js';
import { Router } from 'express';
import { google } from 'googleapis';
const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
);
const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);
const router = Router()
// Receive the callback from Google's OAuth 2.0 server.
router.get('/api/auth/google/send-email', async (req, res)=>{
    
  const { code, state, error } = req.query
  const { data: saved, error: dbError } = await supabaseAdmin
    .from('oauth_states')
    .select('user_id')
    .eq('state', state)
    .single();
console.log(state, dbError)
  if (error) { // An error response e.g. error=access_denied
    console.log('Error:' + error);
    res.redirect('http://localhost:3001/contact-log?gmail=denied');
  } else if (!saved) { 
    //check state value
    console.log('State mismatch. Possible CSRF attack');
    res.end('State mismatch. Possible CSRF attack');
    
  } else { 
    
    // Get access and refresh tokens (if access_type is offline)
try{

    let { tokens } = await oauth2Client.getToken(code);

    await supabaseAdmin.from("gmail_connections")
    .upsert({user_id:saved.user_id, refresh_token: tokens.refresh_token})
    await supabaseAdmin.from('oauth_states').delete().eq('state', state);
    res.redirect('http://localhost:3001/contact-log?gmail=connected');

} catch(err) {
    console.error('gmail callback failed:', err.message);
    res.redirect('http://localhost:3001/contact-log?gmail=error');
}


}

});

export default router;