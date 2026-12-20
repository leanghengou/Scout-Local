import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { supabaseForUser } from '../lib/supabase.js';

const router = Router()

router.get('/api/cities', requireAuth, async (req, res) => {
  const { data, error } = await supabaseForUser(req.accessToken)
    .from('cities')
    .select('id, name, region, country_code, lat, lng, zoom')
    .order('name');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});



export default router;