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

app.post('/api/call-log', requireAuth, async (req, res) => {
  const { lead_id } = req.body ?? {};
  if (!lead_id) return res.status(400).json({ error: 'lead_id is missing' });


// ----------------------Update user_lead----------------
  const { data: userLead, error:leadError } = await supabaseForUser(req.accessToken)
    .from('user_leads')
    .upsert(
      { user_id: req.user.id, business_id: lead_id, status: 'called' },
      { onConflict: 'user_id,business_id' }
    ).select('id')
  .single();

  if (leadError) {
    console.error('user_leads upsert failed:', leadError.code, leadError.message);
    return res.status(400).json({ error: leadError.message });
  }

// ----------------------Update contact_logs----------------
  const { error: logError } = await supabaseForUser(req.accessToken)
    .from('contact_logs')
    .insert(
      { user_id: req.user.id, user_lead_id: userLead.id, method:'call' }
    )
  

  if (logError) {
    console.error('contact_logs insert failed:', logError.code, logError.message);
    return res.status(400).json({ error: logError.message });
  }

  return res.status(201).json({ message: 'Update lead and contact logs successfully!'});

});



// -------------History tab-----------------
app.get('/api/history', requireAuth, async (req, res) => {
  const { data, error } = await supabaseForUser(req.accessToken)
    .from('contact_logs')
    .select(`
      id,
      method,
      outcome,
      notes,
      contacted_at,
      user_lead:user_leads (
        id,
        status,
        follow_up_date,
        business:businesses (
          id,
          name,
          address,
          phone,
          website,
          rating,
          review_count,
          lead_score
        )
      )
    `)
    .eq('user_id', req.user.id)
    .order('contacted_at', { ascending: false });

  if (error) {
    console.error('history fetch failed:', error.code, error.message);
    return res.status(400).json({ error: error.message });
  }

  res.status(200).json({ message: 'Contact logs retrieved successfully', data });
});

// -------------Follow-up tab-----------------
app.get('/api/follow-ups', requireAuth, async (req, res) => {
  const { data, error } = await supabaseForUser(req.accessToken)
    .from('user_leads')
    .select(`
      id,
      status,
      notes,
      follow_up_date,
      business:businesses (
        id,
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
