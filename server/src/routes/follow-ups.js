import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { supabaseForUser } from '../lib/supabase.js';

const router = Router();

// -------------Follow-up tab-----------------
router.get('/api/follow-ups', requireAuth, async (req, res) => {
  const { data, error } = await supabaseForUser(req.accessToken)
    .from('user_leads')
    .select(`
      id, 
      status,
      notes,
      follow_up_date,
      business:businesses (
        id,
        google_place_id,
        name,
        address,
        phone,
        website,
        rating,
        review_count,
        lead_score
      )
    `)
    .eq('user_id', req.user.id)
    .not('follow_up_date', 'is', null)
    .order('follow_up_date', { ascending: true });

  if (error) {
    console.error('follow-ups fetch failed:', error.code, error.message);
    return res.status(400).json({ error: error.message });
  }

  res.status(200).json({ message: 'Follow-ups retrieved successfully', data });
});

export default router;
