// Turns one Google Places result into a row for the `businesses` table.
// The caller adds city_id, since the place itself doesn't know which city it was searched in.
export function toLead(p, industry_id) {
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
    industry_id,
    types: p.types ?? [],
    primary_type: p.primaryType ?? null,
    lat: p.location.latitude,
    lng: p.location.longitude,
    last_fetched_at: new Date().toISOString(),
  };
}
