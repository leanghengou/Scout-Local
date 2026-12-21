import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { supabaseForUser } from '../lib/supabase.js';

const router = Router();

// -------------Follow-up tab-----------------
router.get('/api/follow-ups', requireAuth, async (req, res) => {
  // The follow_ups view already limits rows to the signed-in user (auth.uid()) and computes days_left.
  const { data, error } = await supabaseForUser(req.accessToken)
    .from('follow_ups')
    .select('*')
    .not('follow_up_date', 'is', null)
    .order('follow_up_date', { ascending: true });

  if (error) {
    console.error('follow-ups fetch failed:', error.code, error.message);
    return res.status(400).json({ error: error.message });
  }

  res.status(200).json({ message: 'Follow-ups retrieved successfully', data });
});

export default router;
