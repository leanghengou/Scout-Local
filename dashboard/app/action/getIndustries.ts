import { apiFetch } from "../../lib/api";

// One industry that has businesses in the city, from GET /api/industries (the `industries` table).
export type Industry = {
  id: number;
  name: string;
  slug: string;
  icon: string | null;
  sort_order: number;
  count: number; // businesses in this city with this industry
};

export type CityIndustries = {
  data: Industry[];
  total: number; // all businesses in the city
};

// Industries present in one city, sorted by sort_order, with the city's total.
export async function getIndustries(cityId: number): Promise<CityIndustries> {
  const response = await apiFetch(`/api/industries?city_id=${encodeURIComponent(cityId)}`, {
    method: "GET",
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Could not load industries (${response.status}): ${detail}`);
  }
  const body: CityIndustries = await response.json();
  return body;
}
