import { apiFetch } from "../../lib/api";

// One row from the `industries` table, from GET /api/industries/all.
export type MarketIndustry = {
  id: number;
  name: string;
  search_term: string;
  icon: string | null;
  sort_order: number | null;
};

// Every active industry, for the "Add market" picker. Not tied to a city.
export async function getAllIndustries(): Promise<MarketIndustry[]> {
  const response = await apiFetch("/api/industries/all", {
    method: "GET",
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Could not load industries (${response.status}): ${detail}`);
  }
  const body: { data: MarketIndustry[] } = await response.json();
  return body.data;
}
