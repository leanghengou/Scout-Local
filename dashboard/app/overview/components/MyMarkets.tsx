'use client';

import { useEffect, useState } from 'react';
import { getOverviewMarkets, type OverviewMarketRow } from '@/app/action/getOverview';
import type { CityCardData } from '../types';

// Contact rate: a thin bar with the percentage of businesses contacted (the percent comes from the view).
function ContactRate({ percent }: { percent: number | null }) {
  if (percent === null) return <span className="text-xs text-neutral-400">—</span>;
  return (
    <div className="flex items-center gap-3">
      <div className="h-2 w-56 overflow-hidden rounded-full bg-neutral-100">
        <div className="h-full rounded-full bg-[#00897b]" style={{ width: `${percent}%` }} />
      </div>
      <span className="w-12 text-right text-sm font-medium tabular-nums text-neutral-900">{percent}%</span>
    </div>
  );
}

// Markets for the selected city (or All cities). Loads them whenever cityId changes.
export default function MyMarkets({
  cities,
  cityId,
  onCityChange,
}: {
  cities: CityCardData[];
  cityId: string;
  onCityChange: (id: string) => void;
}) {
  const [marketsByCity, setMarketsByCity] = useState<Record<string, OverviewMarketRow[]>>({});

  useEffect(() => {
    if (!cityId) return;
    let cancelled = false;
    getOverviewMarkets(cityId)
      .then((rows) => {
        if (!cancelled) setMarketsByCity((prev) => ({ ...prev, [cityId]: rows }));
      })
      .catch((error) => console.error(error));
    return () => {
      cancelled = true;
    };
  }, [cityId]);

  const markets = marketsByCity[cityId] ?? [];
  const cityName = cities.find((c) => c.id === cityId)?.name ?? '';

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
          {cities.map((city) => (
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
                <td className="py-3 pr-4 text-right font-medium tabular-nums">{row.contacted}</td>
                <td className="py-3 pl-4">
                  <ContactRate percent={row.contact_rate} />
                </td>
                <td className="py-3 pr-4 text-right tabular-nums">{row.interested}</td>
                <td className="py-3 pr-4 text-right font-medium tabular-nums">
                  {row.success_rate === null ? '—' : `${row.success_rate}%`}
                </td>
                <td className="py-3 pr-4 text-right tabular-nums">{row.closed}</td>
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
