import { apiFetch } from "../../lib/api";

// One row from GET /api/cities (the `cities` table), used by the market dropdown.
export type City = {
  id: number;
  name: string;
  region: string;
  country_code: string;
  lat: number;
  lng: number;
  zoom: number;
};

// All cities, ordered by name.
export async function getCities(): Promise<City[]> {
  const response = await apiFetch("/api/cities", {
    method: "GET",
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Could not load cities (${response.status}): ${detail}`);
  }
  const body: City[] = await response.json();
  return body;
}
