import "dotenv/config"
import express from 'express';
import cors from 'cors';
import { readFile } from 'node:fs/promises';
import { requireAuth } from './middleware/requireAuth.js';
import { supabaseForUser } from './lib/supabase.js';
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

const PLACES_FIELDS = [
  'places.id', 'places.displayName', 'places.formattedAddress',
  'places.nationalPhoneNumber', 'places.websiteUri', 'places.googleMapsUri',
  'places.rating', 'places.userRatingCount', 'places.businessStatus',
  'places.regularOpeningHours', 'places.location', 'places.types',
].join(',');

// Placeholder scoring: businesses without a website score higher (better leads),
// and lower-rated businesses get a small bump. Adjust to your real criteria.
function scoreLead(p) {
  let score = 0;

  // Website (35)
  const site = p.websiteUri;
  if (!site) score += 35;
  else if (/facebook\.com|instagram\.com|linktr\.ee/i.test(site)) score += 25;
  else if (site.startsWith('http://')) score += 15;

  // Reviews (25): fewer reviews = more points
  const reviews = p.userRatingCount ?? 0;
  score += Math.round(25 * Math.max(0, 1 - Math.log10(reviews + 1) / Math.log10(501)));

  // Rating (20): lower rating = more points
  const rating = p.rating ?? 3;
  score += Math.round(20 * Math.min(1, Math.max(0, (5 - rating) / 2)));

  // Hours and phone (10 each)
  if (!p.regularOpeningHours) score += 10;
  if (!p.nationalPhoneNumber) score += 10;

  return Math.min(score, 100);
}
function toLead(p, industry) {
  return {
    google_place_id: p.id ?? p.name,
    name: p.displayName?.text ?? 'Unknown',
    name_language: p.displayName?.languageCode ?? null,
    address: p.formattedAddress ?? null,
    phone: p.nationalPhoneNumber ?? null,
    website: p.websiteUri ?? null,
    maps_url: p.googleMapsUri ?? null,
    rating: p.rating ?? null,
    review_count: p.userRatingCount ?? 0,
    category: industry,
    types: p.types ?? [],
    primary_type: p.primaryType ?? null,
    lat: p.location.latitude,
    lng: p.location.longitude,
    lead_score: scoreLead(p),
    last_fetched_at: new Date().toISOString(),
  };
}

async function fetchPlaces(query) {
  if (process.env.USE_MOCK_PLACES === 'true') {
    const raw = await readFile(new URL('./mocks/places-sample.json', import.meta.url), 'utf8');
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
app.post('/api/scans', requireAuth ,async (req, res) => {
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


// -----------Middleware - RequireAuth-------
app.get("/api/me", requireAuth, (req, res) => res.json({ 
  id: req.user.id, 
  email: req.user.email 
}));

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});





app.post('/api/testing', requireAuth, async (req, res) => {
  const { texttest, numbertest } = req.body;

  const { data, error } = await supabaseForUser(req.accessToken)
    .from('testing')
    .insert([{ texttest, numbertest }])
 // Returns the newly created row (including its generated id)

  if (error) {
    return res.status(400).json({ error: error.message });
  }

  res.status(201).json({ message: 'Saved successfully', data });
});




// -------------------------get business from supabase sql--------------

app.get('/api/businesses', requireAuth, async (req, res) => {


  const { data, error } = await supabaseForUser(req.accessToken).from('businesses').select('*')
  

  if (error) {
    return res.status(400).json({ error: 'Failed to fetch businesses' });
  }

  res.status(201).json({ message: 'Saved successfully', data });
});
