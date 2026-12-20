import type { OverviewCityRow, OverviewMarketRow } from '@/app/action/getOverview';
import { ALL_CITIES_ID, type CityCardData, type MarketRow } from './constants';

// Turns /api/overview rows into the city cards, and /api/overview/markets rows into the market table rows.
//
// Column meanings (overview_city_stats). Each count is one status from user_leads, counted separately:
// - businesses: all businesses in the city (the card's total)
// - contacted: businesses with any status other than not_contacted. The card's big number and its bar
//   use this, and the interest rate is interested / contacted.
// - called, interested, not_interested, closed: separate status buckets. Each bar segment shows its own bucket.
// - industries: one entry per market (industry) in the city. Only its count is used here (the card's industries figure);
//   the per-industry outcomes come from /api/overview/markets.

function num(value: number | string): number {
  return Number(value);
}

// Interest rate: interested as a share of everyone contacted.
// Null when nobody has been contacted yet, so the card shows "—" instead of dividing by zero.
function interestRateOf(contacted: number, interested: number): number | null {
  return contacted > 0 ? Math.round((interested / contacted) * 100) : null;
}

export function buildOverview(rows: OverviewCityRow[]): { cards: CityCardData[] } {
  const cityCards: CityCardData[] = [];

  let allContacted = 0;
  let allBusinesses = 0;
  let allInterested = 0;
  let allNotInterested = 0;
  let allClosed = 0;
  // Distinct industry names across all cities (the same industry in two cities counts once).
  const allIndustryNames = new Set<string>();

  for (const row of rows) {
    const businesses = num(row.businesses);
    const contacted = num(row.contacted);
    const called = num(row.called);
    const interested = num(row.interested);
    const notInterested = num(row.not_interested);
    const closed = num(row.closed);
    const marketCount = row.industries?.length ?? 0;

    cityCards.push({
      id: String(row.city_id),
      name: row.city_name,
      called: contacted,
      total: businesses,
      stats: cardStats(called, interested, notInterested, closed),
      interestRate: interestRateOf(contacted, interested),
      industries: marketCount,
    });

    allContacted += contacted;
    allBusinesses += businesses;
    allInterested += interested;
    allNotInterested += notInterested;
    allClosed += closed;
    for (const industry of row.industries ?? []) allIndustryNames.add(industry.name);
  }

  const allCard: CityCardData = {
    id: ALL_CITIES_ID,
    name: 'All cities',
    called: allContacted,
    total: allBusinesses,
    stats: cardStats(allContacted - allInterested - allNotInterested - allClosed, allInterested, allNotInterested, allClosed),
    interestRate: interestRateOf(allContacted, allInterested),
    industries: allIndustryNames.size,
  };

  return { cards: [allCard, ...cityCards] };
}

// The four figures under each card's bar, in the design's order.
function cardStats(called: number, interested: number, notInterested: number, closed: number) {
  return [
    { label: 'Called', value: called },
    { label: 'Interested', value: interested },
    { label: 'Not interested', value: notInterested },
    { label: 'Closed', value: closed },
  ];
}

// Market table rows for one city, from /api/overview/markets.
export function buildMarkets(rows: OverviewMarketRow[]): MarketRow[] {
  return rows.map((row) => ({
    industry: row.industry,
    businesses: row.businesses,
    contacted: row.contacted,
    called: row.called,
    interested: row.interested,
    notInterested: row.not_interested,
    closed: row.closed,
  }));
}
