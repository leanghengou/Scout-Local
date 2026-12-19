import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { supabaseForUser } from '../lib/supabase.js';

const router = Router();


router.get('/api/industries', requireAuth, async (req, res) => {
  const cityId = Number(req.query.city_id);
  if (!Number.isInteger(cityId) || cityId <= 0) {
    return res.status(400).json({ error: 'city_id must be a positive integer' });
  }

  const { data, error } = await supabaseForUser(req.accessToken)
    .from('industries_by_city')
    .select('id, name, slug, icon, sort_order, count')
    .eq('city_id', cityId)
    .order('sort_order', { ascending: true, nullsFirst: false })
    .order('id', { ascending: true });

  if (error) {
    console.error('industries fetch failed:', error.code, error.message);
    return res.status(500).json({ error: error.message });
  }

  // Each row is one industry with businesses in the city, so the total is the sum of the counts.
  const total = data.reduce((sum, industry) => sum + industry.count, 0);

  res.status(200).json({ message: 'Industries retrieved successfully', data, total });
});

// -------------All industries, for the "Add market" picker (not tied to a city)-------------
router.get('/api/industries/all', requireAuth, async (req, res) => {
  const { data, error } = await supabaseForUser(req.accessToken)
    .from('industries')
    .select('id, name, search_term, icon, sort_order')
    .eq('is_active', true)
    .order('sort_order', { ascending: true, nullsFirst: false })
    .order('id', { ascending: true });

  if (error) {
    console.error('all industries fetch failed:', error.code, error.message);
    return res.status(500).json({ error: 'Could not load industries' });
  }

  res.status(200).json({ data });
});

export default router;
