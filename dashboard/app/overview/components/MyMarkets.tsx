'use client';

import type { CityCardData, MarketRow } from '../constants';

// One contact rate cell: a thin bar with the percentage of businesses contacted.
function ContactRate({ contacted, businesses }: { contacted: number | null; businesses: number }) {
  // No contact count for this industry: show "—" instead of an empty bar.
  if (contacted === null) {
    return <span className="text-xs text-neutral-400">—</span>;
  }
  const percent = businesses === 0 ? 0 : Math.round((contacted / businesses) * 100);
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-3">
      <div className="h-2 w-56 overflow-hidden rounded-full bg-neutral-100">
        <div className="h-full rounded-full bg-[#00897b]" style={{ width: `${percent}%` }} />
      </div>
      <span className="w-12 text-right text-sm font-medium tabular-nums text-neutral-900">{percent}%</span>
      </div>
    </div>
  );
}

// Success rate: interested as a share of contacted, the same formula as the city cards' interest rate.
function successRate(row: MarketRow): string {
  if (row.contacted === null || row.interested === null || row.contacted === 0) return '—';
  return `${Math.round((row.interested / row.contacted) * 100)}%`;
}

// Markets for the selected city: each industry's contact rate and outcomes.
export default function MyMarkets({
  cities,
  cityId,
  onCityChange,
  markets,
}: {
  cities: CityCardData[];
  cityId: string;
  onCityChange: (id: string) => void;
  markets: MarketRow[];
}) {
  const cityOptions = cities.filter((c) => c.id !== 'all');
  const cityName = cityOptions.find((c) => c.id === cityId)?.name ?? '';

  return (
    <section className="flex flex-1 flex-col rounded-2xl border border-neutral-200 bg-white">
      <div className="flex items-center justify-between gap-3 px-5 pt-5">
        <h2 className="text-sm font-semibold">My markets</h2>
        <select
          aria-label="City"
          value={cityId}
          onChange={(e) => onCityChange(e.target.value)}
          className="h-8 rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-900 outline-none focus:border-[#1F7A72]"
        >
          {cityOptions.map((city) => (
            <option key={city.id} value={city.id}>
              {city.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3 flex-1 overflow-x-auto px-5 pb-5">
        <table className="w-full min-w-160 border-collapse text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-left text-xs font-medium text-neutral-500">
              <th className="py-2 pr-4 font-medium">Industry</th>
              <th className="py-2 pr-4 text-right font-medium">Businesses</th>
              <th className="py-2 pr-4 text-right font-medium">Contacted</th>
              <th className="min-w-72 py-2 pl-4 font-medium">Contact rate</th>
              <th className="py-2 pr-4 text-right font-medium">Interested</th>
              <th className="py-2 pr-4 text-right font-medium">Success rate</th>
              <th className="py-2 pr-4 text-right font-medium">Closed</th>
            </tr>
          </thead>
          <tbody>
            {markets.map((row) => (
              <tr key={row.industry} className="border-b border-neutral-100 last:border-0">
                <td className="py-3 pr-4 font-medium text-neutral-900">{row.industry}</td>
                <td className="py-3 pr-4 text-right tabular-nums">{row.businesses}</td>
                <td className="py-3 pr-4 text-right font-medium tabular-nums">{row.contacted ?? '—'}</td>
                <td className="py-3 pl-4">
                  <ContactRate contacted={row.contacted} businesses={row.businesses} />
                </td>
                <td className="py-3 pr-4 text-right tabular-nums">{row.interested ?? '—'}</td>
                <td className="py-3 pr-4 text-right font-medium tabular-nums">{successRate(row)}</td>
                <td className="py-3 pr-4 text-right tabular-nums">{row.closed ?? '—'}</td>
              </tr>
            ))}
            {markets.length === 0 && (
              <tr>
                <td colSpan={7} className="py-6 text-center text-neutral-500">
                  No markets in {cityName} yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
