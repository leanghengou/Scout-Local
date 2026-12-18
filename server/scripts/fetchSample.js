import 'dotenv/config';
import { writeFile, mkdir } from 'node:fs/promises';

const FIELDS = [
  'places.id', 'places.displayName', 'places.formattedAddress',
  'places.nationalPhoneNumber', 'places.websiteUri', 'places.googleMapsUri',
  'places.rating', 'places.userRatingCount', 'places.businessStatus',
  'places.regularOpeningHours', 'places.location', 'places.types',
].join(',');

const searches = [
  { query: 'restaurant', file: 'montreal-restaurants.json' },
  { query: 'bike shop', file: 'montreal-bike-shops.json' },
  { query: 'dentist', file: 'montreal-dentists.json' },
];

await mkdir('src/mocks', { recursive: true });

for (const { query, file } of searches) {
  const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': process.env.GOOGLE_PLACES_API_KEY,
      'X-Goog-FieldMask': FIELDS,
    },
    body: JSON.stringify({
      textQuery: query,
      pageSize: 20,
      locationRestriction: {
        rectangle: {
          low: { latitude: 45.41, longitude: -73.98 },
          high: { latitude: 45.70, longitude: -73.47 },
        },
      },
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    console.error(query, data);
    process.exit(1);
  }

  await writeFile(`src/mocks/${file}`, JSON.stringify(data, null, 2));
  console.log(`Saved ${data.places?.length ?? 0} ${query} results to src/mocks/${file}`);
}