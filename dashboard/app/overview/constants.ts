// Types, colors and ids for the overview page.
// All figures come from the API (see app/action/getOverview.ts and mapOverview.ts). No mock data.

// A figure can be null when the data source doesn't have it; the UI shows "—" for those.
export type CityCardData = {
  id: string;
  name: string;
  called: number;
  total: number;
  // Four labelled figures under the bar. Labels differ between the "All cities" card and the city cards.
  stats: { label: string; value: number | null }[];
  interestRate: number | null; // percent, 0-100
  industries: number | null; // industries in the city; for All cities, the distinct industries across cities
};

export type MarketRow = {
  industry: string;
  businesses: number;
  contacted: number | null; // any status other than not_contacted; drives the coverage bar
  called: number | null;
  interested: number | null;
  notInterested: number | null;
  closed: number | null;
};

export const ALL_CITIES_ID = 'all';
export const CITIES_PER_PAGE = 3;
