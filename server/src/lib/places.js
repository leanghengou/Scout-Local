// Google Places (New) text search, one keyword at a time.

import { insideZone, searchWhere } from "./zoneScan.js";

const PLACES_URL = "https://places.googleapis.com/v1/places:searchText";
const FIELD_MASK = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.addressComponents", // gives each place's city, checked by zone scans (see zoneScan.js)
  "places.nationalPhoneNumber",
  "places.websiteUri",
  "places.googleMapsUri",
  "places.rating",
  "places.userRatingCount",
  "places.businessStatus",
  "places.regularOpeningHours",
  "places.location",
  "places.types",
  "places.primaryType",
  "nextPageToken",
].join(",");
const PAGE_SIZE = 20;
const PAGE_DELAY_MS = 1500; // Google needs a moment before a next-page token works

// Unique places for one keyword, following Google's pages. Stops at `count` places, when there is
// no next page, or when a page adds nothing new (Google sometimes repeats a page).
// With a zone, only places inside it are kept.
export async function searchKeyword(keyword, city, count, area) {
  const places = new Map();
  const seen = new Set(); // every id Google returned, inside the zone or not, to spot repeated pages
  let pageToken;
  for (let page = 0; ; page += 1) {
    if (page > 0)
      await new Promise((resolve) => setTimeout(resolve, PAGE_DELAY_MS));

    const res = await fetch(PLACES_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": process.env.GOOGLE_PLACES_API_KEY,
        "X-Goog-FieldMask": FIELD_MASK,
      },
      body: JSON.stringify({
        ...searchWhere(keyword, city, area),
        pageSize: PAGE_SIZE,
        ...(pageToken && { pageToken }),
      }),
    });
    const data = await res.json();
    if (!res.ok)
      throw new Error(`Places API ${res.status}: ${JSON.stringify(data)}`);

    const seenBefore = seen.size;
    for (const place of data.places ?? []) {
      seen.add(place.id);
      if (area && !insideZone(place, area)) continue;
      if (!places.has(place.id)) places.set(place.id, place);
    }
    pageToken = data.nextPageToken;
    if (seen.size === seenBefore || !pageToken || places.size >= count) break;
  }
  return [...places.values()].slice(0, count);
}
