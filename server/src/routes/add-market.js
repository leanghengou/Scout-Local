import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { supabaseForUser, supabaseAdmin } from '../lib/supabase.js';
import { toLead } from '../lib/toLead.js';
import { searchKeyword } from '../lib/places.js';


const router = Router();


class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function validate({ city_id, industry_id, keywords, count } = {}) {
  if (!city_id || !industry_id) return 'city_id and industry_id are required';
  if (!Array.isArray(keywords) || keywords.length === 0) return 'keywords must be a non-empty list';
  if (keywords.length > 3) return 'At most 3 keywords are allowed';
  if (keywords.some((k) => typeof k !== 'string' || k.trim() === '')) return 'Each keyword must be text';
  if (![20, 40, 60].includes(count)) return 'count must be 20, 40 or 60';
  return null;
}


async function findBusinesses(keywords, city, count, cityId, industryId) {
  const rows = new Map();
  for (const keyword of keywords) {
    for (const place of await searchKeyword(keyword, city, count)) {
      const hasLocation = typeof place.location?.latitude === 'number' && typeof place.location?.longitude === 'number';
      if (hasLocation && !rows.has(place.id)) {
        rows.set(place.id, { ...toLead(place, industryId), city_id: cityId });
      }
    }
  }
  return [...rows.values()];
}


async function saveBusinesses(rows) {
  if (rows.length === 0) return 0;
  const { data: existing, error: checkError } = await supabaseAdmin
    .from('businesses')
    .select('google_place_id')
    .in('google_place_id', rows.map((row) => row.google_place_id));
  if (checkError) throw new HttpError(500, 'Could not check businesses');

  const { error } = await supabaseAdmin
    .from('businesses')
    .upsert(rows, { onConflict: 'google_place_id', ignoreDuplicates: true });
  if (error) throw new HttpError(500, 'Could not save businesses');

  return rows.length - existing.length;
}




router.post('/api/add-market', requireAuth, async (req, res) => {
  const problem = validate(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { city_id, industry_id, keywords, count } = req.body;

  try {
    const { data: city, error: cityError } = await supabaseForUser(req.accessToken)
      .from('cities')
      .select('name, lat, lng')
      .eq('id', city_id)
      .maybeSingle();
    if (cityError) throw new HttpError(500, 'Could not read city');
    if (!city) throw new HttpError(404, 'City not found');

    const rows = await findBusinesses(keywords, city, count, city_id, industry_id);
    const added = await saveBusinesses(rows);

 
    const { error: marketError } = await supabaseAdmin.from('user_markets').upsert(
      { user_id: req.user.id, city_id, industry_id },
      { onConflict: 'user_id,city_id,industry_id', ignoreDuplicates: true },
    );
    if (marketError) throw new HttpError(500, 'Could not save market');


    res.status(201).json({ found: rows.length, added });
  } catch (err) {
    if (err instanceof HttpError) {
      console.error(err.message);
      return res.status(err.status).json({ error: err.message });
    }
    console.error('Scan failed:', err.message);
    res.status(502).json({ error: 'Scan failed' });
  }
});

export default router;
