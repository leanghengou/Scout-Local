import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { supabaseForUser } from '../lib/supabase.js';

const router = Router();

// -------------------------get business from supabase sql--------------

router.get('/api/businesses', requireAuth, async (req, res) => {

  const { data, error } = await supabaseForUser(req.accessToken)
    .from('businesses')
    .select('*')
    .order('lead_score', { ascending: false });
  if (error) {
    return res.status(400).json({ error: 'Failed to fetch businesses' });
  }

  res.status(201).json({ message: 'Saved successfully', data });
});

export default router;
