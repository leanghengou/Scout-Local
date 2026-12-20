import { apiFetch } from "../../lib/api";

// One day in one week, from GET /api/overview/daily-calls (the `overview_daily_calls` view, summed over cities
// unless a city is given). `day` is a YYYY-MM-DD date; `week` is "this" or "last".
export type DailyCalls = {
  day: string;
  week: "this" | "last";
  calls: number;
  called: number;
  interested: number;
  not_interested: number;
  closed: number;
};

export type DailyCallsResponse = {
  days: DailyCalls[];
};

// Calls per day for the last two weeks. Pass a city id to keep one city, or leave it out for all cities.
export async function getDailyCalls(cityId?: number | string): Promise<DailyCalls[]> {
  const query = cityId === undefined ? "" : `?city_id=${encodeURIComponent(cityId)}`;
  const response = await apiFetch(`/api/overview/daily-calls${query}`, {
    method: "GET",
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Could not load calls by day (${response.status}): ${detail}`);
  }
  const body: DailyCallsResponse = await response.json();
  return body.days;
}
