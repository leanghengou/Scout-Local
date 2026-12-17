import { Router } from 'express';
import { createClient } from '@supabase/supabase-js';
import { requireAuth } from '../middleware/requireAuth.js';

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
);
const router = Router();

router.get('/api/auth/google-connected', requireAuth, async (req, res) => {
  const { data, error } = await supabaseAdmin
    .from('gmail_connections')
    .select('user_id')
    .eq('user_id', req.user.id)
    .maybeSingle();
  if (error) return res.status(400).json({ error: error.message });

  res.json({ connected: Boolean(data) });
});

export default router;