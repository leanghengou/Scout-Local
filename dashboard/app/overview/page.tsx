'use client';

import { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar/Sidebar';
import { getOverview, getOverviewMarkets } from '@/app/action/getOverview';
import CallsByDayChart from '@/components/Overview/CallsByDayChart';
import CityCards from './components/CityCards';
import FadeUp from './components/FadeUp';
import MyMarkets from './components/MyMarkets';
import { ALL_CITIES_ID, type CityCardData, type MarketRow } from './constants';
import { buildMarkets, buildOverview } from './mapOverview';

// Overview: city cards, the markets of one city beside its calls by day chart.
// Cities come from /api/overview and the markets table from /api/overview/markets (loaded per city).
// Removing a market only changes local state until it's saved.
export default function OverviewPage() {
  const [cards, setCards] = useState<CityCardData[]>([]);
  const [selectedId, setSelectedId] = useState<string>(ALL_CITIES_ID);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [markets, setMarkets] = useState<Record<string, MarketRow[]>>({});

  // Load the cities once. Montreal is selected when it's there, else the first city.
  // In dev, React runs this effect twice. The cancel flag makes the first run's result ignored,
  // so a failed first request can't flash the error after a good second one.
  useEffect(() => {
    let cancelled = false;
    getOverview()
      .then((rows) => {
        if (cancelled) return;
        const built = buildOverview(rows);
        setCards(built.cards);
        const start =
          built.cards.find((c) => c.name === 'Montreal') ?? built.cards.find((c) => c.id !== ALL_CITIES_ID);
        setSelectedId(start?.id ?? ALL_CITIES_ID);
        setLoadState('ready');
      })
      .catch((error) => {
        console.error(error);
        if (!cancelled) setLoadState('error');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // "All cities" has no markets of its own, so the markets table shows the first city.
  const firstCityId = cards.find((c) => c.id !== ALL_CITIES_ID)?.id ?? '';
  const marketCityId = selectedId === ALL_CITIES_ID ? firstCityId : selectedId;

  // Load the markets of the city in the table whenever that city changes.
  useEffect(() => {
    if (!marketCityId) return;
    let cancelled = false;
    getOverviewMarkets(marketCityId)
      .then((rows) => {
        if (!cancelled) setMarkets((prev) => ({ ...prev, [marketCityId]: buildMarkets(rows) }));
      })
      .catch((error) => console.error(error));
    return () => {
      cancelled = true;
    };
  }, [marketCityId]);

  const cityMarkets = markets[marketCityId] ?? [];

  // The calls chart follows the selected card. All cities is passed as null.
  const selectedCard = cards.find((c) => c.id === selectedId);
  const chartCity = selectedCard && selectedCard.id !== ALL_CITIES_ID ? { id: selectedCard.id, name: selectedCard.name } : null;

  return (
    <main style={{ height: '100vh', display: 'flex' }}>
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto p-6">
        <h1 className="mb-4 text-xl font-semibold tracking-tight text-neutral-900">Overview</h1>
        {loadState === 'loading' && <p className="mb-4 text-xs text-neutral-500">Loading overview…</p>}
        {loadState === 'error' && (
          <p className="mb-4 text-xs text-[#B42318]">Could not load the overview. Check that the server is running and you are signed in.</p>
        )}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4">
          {/* Blocks fade up one after another on load: cities, then markets, then the chart. */}
          <FadeUp index={0} className="flex min-h-0 flex-1 flex-col">
            <CityCards cards={cards} selectedId={selectedId} onSelect={setSelectedId} />
          </FadeUp>

          <div className="flex min-h-[480px] min-w-0 flex-1 flex-col gap-4 xl:flex-row">
            <FadeUp index={1} className="flex min-w-0 flex-3 flex-col">
              <MyMarkets
                cities={cards}
                cityId={marketCityId}
                onCityChange={setSelectedId}
                markets={cityMarkets}
              />
            </FadeUp>
            <FadeUp index={2} className="flex min-w-0 flex-2 flex-col">
              <CallsByDayChart selectedCity={chartCity} />
            </FadeUp>
          </div>
        </div>
      </div>
    </main>
  );
}
