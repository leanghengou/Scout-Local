// Where a Places text search looks: inside a zone drawn on the map, or around a whole city.
// Used by places.js (searchKeyword).
//
// A zone is { lat, lng, radius, shape }. radius is in metres: a circle's radius, or half a
// square's side. shape is 'circle' (the default) or 'square'.

// How far around the city centre a city-wide search (Add market, no zone) leans.
const CITY_RADIUS_METERS = 15000;

// Bounding box of the zone, in the shape Google's locationRestriction.rectangle expects.
function zoneRectangle({ lat, lng, radius }) {
  const dLat = radius / 111320;
  const dLng = radius / (111320 * Math.cos((lat * Math.PI) / 180));
  return {
    low: { latitude: lat - dLat, longitude: lng - dLng },
    high: { latitude: lat + dLat, longitude: lng + dLng },
  };
}

// Distance in metres between two points (haversine).
function distanceMeters(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const a =
    Math.sin(toRad(lat2 - lat1) / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(toRad(lng2 - lng1) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(a));
}

// Whether a place is inside the zone. The rectangle restriction already keeps results inside a
// square, so only circles need the extra check (it drops the rectangle's corners).
export function insideZone(place, area) {
  const { latitude, longitude } = place.location ?? {};
  if (typeof latitude !== "number" || typeof longitude !== "number") return false;
  if (area.shape === "square") return true;
  return distanceMeters(area.lat, area.lng, latitude, longitude) <= area.radius;
}

// Text compared without accents or case, so "Montréal" matches "Montreal".
function plain(text) {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

// The city Google gives in a place's address (its "locality"), e.g. "Laval", or null if none.
// Needs places.addressComponents in the field mask.
export function placeCity(place) {
  return place.addressComponents?.find((part) => part.types?.includes("locality"))?.longText ?? null;
}

// Whether a place's address is in the given city.
export function inCity(place, cityName) {
  const city = placeCity(place);
  return city !== null && plain(city) === plain(cityName);
}

// The query and location part of the search request.
// A zone: the keyword alone, restricted to the zone (Google returns nothing outside it).
// No zone (Add market): "<keyword> in <city>", biased towards the city centre.
export function searchWhere(keyword, city, area) {
  if (area) {
    return { textQuery: keyword, locationRestriction: { rectangle: zoneRectangle(area) } };
  }
  return {
    textQuery: `${keyword} in ${city.name}`,
    locationBias: {
      circle: { center: { latitude: city.lat, longitude: city.lng }, radius: CITY_RADIUS_METERS },
    },
  };
}
