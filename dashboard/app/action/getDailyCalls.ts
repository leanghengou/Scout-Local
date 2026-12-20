import { apiFetch } from '../../lib/api';

// One day in one week from GET /api/overview/daily-calls (overview_daily_calls). `day` is YYYY-MM-DD.
export type DailyCalls = {
  day: string;
  weekday: string;
  week: 'this' | 'last';
  calls: number;
  called: number;
  interested: number;
  not_interested: number;
  closed: number;
};

// Calls per day for the last two weeks. Pass a city id for one city, or leave it out for all cities.
export async function getDailyCalls(cityId?: number | string): Promise<DailyCalls[]> {
  const query = cityId === undefined ? '' : `?city_id=${encodeURIComponent(cityId)}`;
  const response = await apiFetch(`/api/overview/daily-calls${query}`, { method: 'GET' });
  if (!response.ok) throw new Error(`Could not load calls by day (${response.status}): ${await response.text()}`);
  return (await response.json()).days;
}
