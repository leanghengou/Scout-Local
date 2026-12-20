import type { OverviewCityRow } from '@/app/action/getOverview';
import type { CityCardData } from './types';


function interestRateOf(contacted: number, interested: number): number | null {
  return contacted > 0 ? Math.round((interested / contacted) * 100) : null;
}

function cardOf(row: OverviewCityRow): CityCardData {
  return {
    id: row.city_id === null ? 'all' : String(row.city_id), // city_id; 'all' for the All cities row
    name: row.city_name, // city_name ('All cities' for that row)
    called: row.contacted, // contacted (the card's big number and bar use contacted, not called)
    total: row.businesses, // businesses
    stats: [
      { label: 'Called', value: row.called }, // overview_city_stats.called
      { label: 'Interested', value: row.interested }, // overview_city_stats.interested
      { label: 'Not interested', value: row.not_interested }, // overview_city_stats.not_interested
      { label: 'Closed', value: row.closed }, // overview_city_stats.closed
    ],
    interestRate: interestRateOf(row.contacted, row.interested), // interested / contacted
    industries: row.industries?.length ?? 0, // length of industries
  };
}

export function buildOverview(rows: OverviewCityRow[]): { cards: CityCardData[] } {
  const allRow = rows.find((row) => row.city_id === null);
  const cityCards = rows.filter((row) => row.city_id !== null).map(cardOf);
  return { cards: allRow ? [cardOf(allRow), ...cityCards] : cityCards };
}
