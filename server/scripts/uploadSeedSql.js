import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import sample from '../src/mocks/toronto-places-sample.json' with { type: 'json' };
const places = sample.places;
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
);

function scoreLead(p) {
  let score = 0;

  const site = p.websiteUri;
  if (!site) score += 35;
  else if (/facebook\.com|instagram\.com|linktr\.ee/i.test(site)) score += 25;
  else if (site.startsWith('http://')) score += 15;

  const reviews = p.userRatingCount ?? 0;
  score += Math.round(25 * Math.max(0, 1 - Math.log10(reviews + 1) / Math.log10(501)));

  const rating = p.rating ?? 3;
  score += Math.round(20 * Math.min(1, Math.max(0, (5 - rating) / 2)));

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
    industry_id: 1,
    types: p.types ?? [],
    primary_type: p.primaryType ?? null,
    lat: p.location.latitude,
    lng: p.location.longitude,
    lead_score: scoreLead(p),
    last_fetched_at: new Date().toISOString(),
    city_id:2
  };
}


const rows = places.filter((item)=>typeof item.location?.latitude === "number").map((p)=>toLead(p, 'hairs salons'))


const {data,error} = await supabase.from('businesses').upsert(rows, {onConflict: 'google_place_id'}).select('name, lead_score,phone, website ');

if(error){
    console.error("Seed failed:", error.message)
}else{
    console.log(`Saved ${data.length} rows`, data)
}
