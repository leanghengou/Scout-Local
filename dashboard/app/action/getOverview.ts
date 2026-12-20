import { apiFetch } from "../../lib/api";

// One industry inside a city, from the `industries` jsonb column of the view.
export type OverviewIndustry = {
  name: string;
  businesses: number;
};

// One row from GET /api/overview (the `overview_city_stats` view), one per city.
// Postgres bigint columns arrive as strings, so they're typed as number | string.
export type OverviewCityRow = {
  city_id: number | string;
  city_name: string;
  businesses: number | string;
  contacted: number | string;
  called: number | string;
  interested: number | string;
  not_interested: number | string;
  closed: number | string;
  industries: OverviewIndustry[];
};

export type OverviewResponse = {
  cities: OverviewCityRow[];
};

// City-level stats for the overview page, ordered by city name.
export async function getOverview(): Promise<OverviewCityRow[]> {
  const response = await apiFetch("/api/overview", {
    method: "GET",
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Could not load overview (${response.status}): ${detail}`);
  }
  const body: OverviewResponse = await response.json();
  return body.cities;
}

// One industry in a city, from GET /api/overview/markets.
// Counts are per status for the logged-in user. Numbers arrive as plain numbers from this route.
export type OverviewMarketRow = {
  industry: string;
  businesses: number;
  contacted: number;
  called: number;
  interested: number;
  not_interested: number;
  closed: number;
};

// Markets (industries) of one city, sorted by business count.
export async function getOverviewMarkets(cityId: number | string): Promise<OverviewMarketRow[]> {
  const response = await apiFetch(`/api/overview/markets?city_id=${encodeURIComponent(cityId)}`, {
    method: "GET",
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Could not load markets (${response.status}): ${detail}`);
  }
  const body: { markets: OverviewMarketRow[] } = await response.json();
  return body.markets;
}
