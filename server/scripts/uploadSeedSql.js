import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { createClient } from '@supabase/supabase-js';
import { toLead } from '../src/lib/toLead.js';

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

for (const { file, industryId } of uploads) {
  const json = JSON.parse(await readFile(`src/mocks/${file}`, 'utf8'));
  const rows = (json.places ?? [])
    .filter((p) => typeof p.location?.latitude === 'number')
    .map((p) => ({ ...toLead(p, industryId), city_id: CITY_ID }));

  const { data, error } = await supabase
    .from('businesses')
    .upsert(rows, { onConflict: 'google_place_id' })
    .select('name');

  if (error) console.error(`${file} failed:`, error.message);
  else console.log(`${file}: saved ${data.length} rows`);
}