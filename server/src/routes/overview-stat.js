import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { supabaseForUser } from '../lib/supabase.js';

const router = Router();


router.get('/api/overview', requireAuth, async (req, res) => {

  const { data, error } = await supabaseForUser(req.accessToken)
    .from('overview_city_stats')
    .select('*')
   .order('city_name');

  if (error) {
    console.error('overview cities failed:', error.message);
    return res.status(500).json({ error: 'Could not load city stats' });
  }
 res.json({ cities: data });
});

// Markets of one city, or of all cities with city_id=all (the view's NULL-city rows).
router.get('/api/overview/markets', requireAuth, async (req, res) => {
  const allCities = req.query.city_id === 'all';
  const cityId = Number(req.query.city_id);
  if (!allCities && (!Number.isInteger(cityId) || cityId <= 0)) {
    return res.status(400).json({ error: 'city_id must be a positive integer or all' });
  }

  let query = supabaseForUser(req.accessToken)
    .from('overview_market_stats')
    .select('industry, businesses, contacted, interested, closed, contact_rate, success_rate');
  query = allCities ? query.is('city_id', null) : query.eq('city_id', cityId);
  const { data, error } = await query.order('businesses', { ascending: false });
  if (error) {
    console.error('overview markets failed:', error.message);
    return res.status(500).json({ error: 'Could not load market stats' });
  }

  res.json({ markets: data });
});


router.get('/api/overview/daily-calls', requireAuth, async (req, res) => {
  const filterByCity = req.query.city_id !== undefined;
  const cityId = Number(req.query.city_id);
  if (filterByCity && (!Number.isInteger(cityId) || cityId <= 0)) {
    return res.status(400).json({ error: 'city_id must be a positive integer' });
  }

  let query = supabaseForUser(req.accessToken)
    .from('overview_daily_calls')
    .select('day, weekday, week, calls, called, interested, not_interested, closed')
    .order('day')
    .order('week');
  query = filterByCity ? query.eq('city_id', cityId) : query.is('city_id', null);

  const { data, error } = await query;
  if (error) {
    console.error('overview daily calls failed:', error.message);
    return res.status(500).json({ error: 'Could not load calls' });
  }

  res.json({ days: data });
});

export default router;
