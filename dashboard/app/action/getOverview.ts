import { apiFetch } from '../../lib/api';

export type OverviewIndustry = { name: string; businesses: number };

// One row of GET /api/overview (overview_city_stats): one per city, plus the All cities row (city_id null).
export type OverviewCityRow = {
  city_id: number | null;
  city_name: string;
  businesses: number;
  contacted: number;
  called: number;
  interested: number;
  not_interested: number;
  closed: number;
  industries: OverviewIndustry[];
};

// One industry row of GET /api/overview/markets (overview_market_stats). The rates are whole percents, null when the divisor is 0.
export type OverviewMarketRow = {
  industry: string;
  businesses: number;
  contacted: number;
  interested: number;
  closed: number;
  contact_rate: number | null;
  success_rate: number | null;
};

async function getJson<T>(path: string, what: string): Promise<T> {
  const response = await apiFetch(path, { method: 'GET' });
  if (!response.ok) throw new Error(`Could not load ${what} (${response.status}): ${await response.text()}`);
  return response.json();
}

export async function getOverview(): Promise<OverviewCityRow[]> {
  return (await getJson<{ cities: OverviewCityRow[] }>('/api/overview', 'overview')).cities;
}

export async function getOverviewMarkets(cityId: number | string): Promise<OverviewMarketRow[]> {
  const path = `/api/overview/markets?city_id=${encodeURIComponent(cityId)}`;
  return (await getJson<{ markets: OverviewMarketRow[] }>(path, 'markets')).markets;
}
