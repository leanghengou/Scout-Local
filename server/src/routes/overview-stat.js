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


const PAGE_SIZE = 1000;
const OUTCOMES = ['called', 'interested', 'not_interested', 'closed'];

router.get('/api/overview/markets', requireAuth, async (req, res) => {
  const cityId = Number(req.query.city_id);
  if (!Number.isInteger(cityId) || cityId <= 0) {
    return res.status(400).json({ error: 'city_id must be a positive integer' });
  }

  const db = supabaseForUser(req.accessToken);
  const byIndustry = new Map();

  try {

    for (let from = 0; ; from += PAGE_SIZE) {
      const { data, error } = await db
        .from('businesses')
        .select('id, industries(name), user_leads(status)')
        .eq('city_id', cityId)
        .eq('user_leads.user_id', req.user.id)
        .order('id')
        .range(from, from + PAGE_SIZE - 1);
      if (error) throw error;

      for (const business of data) {
        const name = business.industries?.name ?? 'Unknown';
        const row = byIndustry.get(name) ?? {
          industry: name,
          businesses: 0,
          contacted: 0,
          called: 0,
          interested: 0,
          not_interested: 0,
          closed: 0,
        };
        row.businesses += 1;
        for (const lead of business.user_leads ?? []) {
          if (lead.status !== 'not_contacted') row.contacted += 1;
          if (OUTCOMES.includes(lead.status)) row[lead.status] += 1;
        }
        byIndustry.set(name, row);
      }

      if (data.length < PAGE_SIZE) break;
    }
  } catch (error) {
    console.error('overview markets failed:', error.message);
    return res.status(500).json({ error: 'Could not load market stats' });
  }

  const markets = [...byIndustry.values()].sort((a, b) => b.businesses - a.businesses);
  res.json({ markets });
});


router.get('/api/overview/daily-calls', requireAuth, async (req, res) => {
  const filterByCity = req.query.city_id !== undefined;
  const cityId = Number(req.query.city_id);
  if (filterByCity && (!Number.isInteger(cityId) || cityId <= 0)) {
    return res.status(400).json({ error: 'city_id must be a positive integer' });
  }

  // The view already has the All cities total as its city_id IS NULL rows, so no summing here.
  let query = supabaseForUser(req.accessToken)
    .from('overview_daily_calls')
    .select('day, week, calls, called, interested, not_interested, closed')
    .order('day')
    .order('week');
  query = filterByCity ? query.eq('city_id', cityId) : query.is('city_id', null);

  const { data, error } = await query;
  if (error) {
    console.error('overview daily calls failed:', error.message);
    return res.status(500).json({ error: 'Could not load calls' });
  }

  const days = data.map((row) => ({
    day: row.day,
    week: row.week,
    calls: Number(row.calls),
    called: Number(row.called),
    interested: Number(row.interested),
    not_interested: Number(row.not_interested),
    closed: Number(row.closed),
  }));
  res.json({ days });
});

export default router;
