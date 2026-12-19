import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { supabaseForUser, supabaseAdmin } from '../lib/supabase.js';
import { toLead } from '../lib/toLead.js';
import { searchKeyword } from '../lib/places.js';
import { inCity, placeCity } from '../lib/zoneScan.js';


const router = Router();


class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Largest zone radius in metres. The map caps a zone at 3 km: a circle sends its radius (up to
// 3000 m), a square sends half its side (up to 1500 m).
const MAX_AREA_RADIUS_METERS = 3000;

function validate({ city_id, industry_id, keywords, count, area } = {}) {
  if (!city_id || !industry_id) return 'city_id and industry_id are required';
  if (!Array.isArray(keywords) || keywords.length === 0) return 'keywords must be a non-empty list';
  if (keywords.length > 3) return 'At most 3 keywords are allowed';
  if (keywords.some((k) => typeof k !== 'string' || k.trim() === '')) return 'Each keyword must be text';
  if (![20, 40, 60].includes(count)) return 'count must be 20, 40 or 60';
  return validateArea(area);
}

// The zone to search: { lat, lng, radius, shape } with radius in metres (half the side for a square).
// shape is optional and defaults to a circle.
function validateArea(area) {
  if (!area || typeof area !== 'object') return 'area is required';
  const { lat, lng, radius, shape } = area;
  if (shape !== undefined && shape !== 'circle' && shape !== 'square') return "area.shape must be 'circle' or 'square'";
  if (!Number.isFinite(lat) || lat < -90 || lat > 90) return 'area.lat must be a number between -90 and 90';
  if (!Number.isFinite(lng) || lng < -180 || lng > 180) return 'area.lng must be a number between -180 and 180';
  if (!Number.isFinite(radius) || radius <= 0 || radius > MAX_AREA_RADIUS_METERS) {
    return `area.radius must be a number above 0 and at most ${MAX_AREA_RADIUS_METERS} metres`;
  }
  return null;
}


// Businesses found in the zone, keeping only those whose address is in the chosen city.
// otherCities lists the cities of the ones skipped (e.g. ["Laval"]), so the route can explain.
async function findBusinesses(keywords, city, count, cityId, industryId, area) {
  const rows = new Map();
  const otherCities = new Set();
  for (const keyword of keywords) {
    for (const place of await searchKeyword(keyword, city, count, area)) {
      const hasLocation = typeof place.location?.latitude === 'number' && typeof place.location?.longitude === 'number';
      if (!hasLocation || rows.has(place.id)) continue;
      if (!inCity(place, city.name)) {
        otherCities.add(placeCity(place) ?? 'an unknown city');
        continue;
      }
      rows.set(place.id, { ...toLead(place, industryId), city_id: cityId });
    }
  }
  return { rows: [...rows.values()], otherCities: [...otherCities] };
}


async function saveBusinesses(rows) {
  if (rows.length === 0) return 0;
  const { data, error } = await supabaseAdmin
    .from('businesses')
    .upsert(rows, { onConflict: 'google_place_id', ignoreDuplicates: true })
    .select('id');
  if (error) throw new HttpError(500, 'Could not save businesses');

  return data.length;
}




router.post('/api/zone-scan', requireAuth, async (req, res) => {
  const problem = validate(req.body);
  if (problem) return res.status(400).json({ error: problem });

  const { city_id, industry_id, keywords, count, area } = req.body;

  try {
    const { data: city, error: cityError } = await supabaseForUser(req.accessToken)
      .from('cities')
      .select('name, lat, lng')
      .eq('id', city_id)
      .maybeSingle();
    if (cityError) throw new HttpError(500, 'Could not read city');
    if (!city) throw new HttpError(404, 'City not found');

    const { rows, otherCities } = await findBusinesses(keywords, city, count, city_id, industry_id, area);
    // Everything found is in another city: the zone isn't in this city, so save nothing.
    if (rows.length === 0 && otherCities.length > 0) {
      throw new HttpError(
        422,
        `This zone is outside ${city.name}: the businesses found are in ${otherCities.join(', ')}`,
      );
    }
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
