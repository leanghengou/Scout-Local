import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
);

const CITY_ID = 1;

const uploads = [
  { file: 'montreal-restaurants.json', industryId: 2 },
  { file: 'montreal-bike-shops.json', industryId: 4 },
  { file: 'montreal-dentists.json', industryId: 7 },
];

function toLead(p, industryId) {
  return {
    google_place_id: p.id,
    name: p.displayName?.text ?? 'Unknown',
    name_language: p.displayName?.languageCode ?? null,
    address: p.formattedAddress ?? null,
    phone: p.nationalPhoneNumber ?? null,
    website: p.websiteUri ?? null,
    maps_url: p.googleMapsUri ?? null,
    rating: p.rating ?? null,
    review_count: p.userRatingCount ?? 0,
    industry_id: industryId,
    types: p.types ?? [],
    primary_type: p.primaryType ?? null,
    lat: p.location.latitude,
    lng: p.location.longitude,
    last_fetched_at: new Date().toISOString(),
    city_id: CITY_ID,
  };
}

for (const { file, industryId } of uploads) {
  const json = JSON.parse(await readFile(`src/mocks/${file}`, 'utf8'));
  const rows = (json.places ?? [])
    .filter((p) => typeof p.location?.latitude === 'number')
    .map((p) => toLead(p, industryId));

  const { data, error } = await supabase
    .from('businesses')
    .upsert(rows, { onConflict: 'google_place_id' })
    .select('name');

  if (error) console.error(`${file} failed:`, error.message);
  else console.log(`${file}: saved ${data.length} rows`);
}