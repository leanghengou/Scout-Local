import { Router } from 'express';
import { readFile } from 'node:fs/promises';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

const PLACES_FIELDS = [
  'places.id', 'places.displayName', 'places.formattedAddress',
  'places.nationalPhoneNumber', 'places.websiteUri', 'places.googleMapsUri',
  'places.rating', 'places.userRatingCount', 'places.businessStatus',
  'places.regularOpeningHours', 'places.location', 'places.types',
].join(',');



async function fetchPlaces(query) {
  if (process.env.USE_MOCK_PLACES === 'true') {
    const raw = await readFile(new URL('../mocks/places-sample.json', import.meta.url), 'utf8');
    return JSON.parse(raw).places ?? [];
  }

  const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': process.env.GOOGLE_PLACES_API_KEY,
      'X-Goog-FieldMask': PLACES_FIELDS,
    },
    body: JSON.stringify({ textQuery: query, pageSize: 20 }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Places API ${res.status}: ${JSON.stringify(data)}`);
  return data.places ?? [];
}



// ---------------------Send fetch data to supabase SQL-------------------
router.post('/api/scans', requireAuth ,async (req, res) => {
  const industry =  req.body?.industry ?? 'hair salons';
  const location =  req.body?.location ?? 'Montreal';
  const query = `${industry} in ${location}`;
  try {
    const places = await fetchPlaces(query);
    const leads = places
      .filter((p) => typeof p.location?.latitude === 'number' && typeof p.location?.longitude === 'number')
     .map((p) => toLead(p, industry));
    res.json({ query, leads });
  } catch (err) {
    console.error('Scan failed:', err.message);
    res.status(500).json({ error: 'Scan failed' });
  }
});

export default router;
