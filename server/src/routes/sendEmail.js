import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { createClient } from '@supabase/supabase-js';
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
const router = Router();

function makeRawEmail({ to, subject, message }) {
  const email = [
    `To: ${to}`,
    `Subject: ${subject}`,
    'Content-Type: text/plain; charset=utf-8',
    '',
    message,
  ].join('\r\n');

  return Buffer.from(email).toString('base64url');
}

router.post('/api/send-email', requireAuth, async (req, res) => {

const { to, subject, message, lead_id } = req.body;


const { data: connection } = await supabaseAdmin
  .from('gmail_connections')
  .select('refresh_token')
  .eq('user_id', req.user.id)
  .maybeSingle();
if (!connection) return res.status(400).json({ error: 'Gmail not connected' });



try {
  oauth2Client.setCredentials({ refresh_token: connection.refresh_token });
  const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

const raw = makeRawEmail({ to, subject, message });

  await gmail.users.messages.send({ userId: 'me', requestBody: { raw } });


  const { error: contact_log_stat } = await supabaseAdmin
  .from('contact_logs')
  .insert({
     user_lead_id: lead_id,
     user_id: req.user.id,
     method: 'email',
     notes: message,
  })

  if (contact_log_stat) {
    console.error('email log failed:', contact_log_stat.message);
    return res.status(201).json({ sent: true, warning: "Email sent, but it couldn't be saved to the log." });
  }

  res.status(201).json({ sent: true });
} catch (err) {
  console.error('gmail send failed:', err.message);
  res.status(502).json({ error: 'Could not send the email' });
}



})

export default router;