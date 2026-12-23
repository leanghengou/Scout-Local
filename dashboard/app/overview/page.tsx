'use client';

import { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar/Sidebar';
import { getOverview } from '@/app/action/getOverview';
import CallsByDayChart from '@/components/Overview/CallsByDayChart';
import CityCards from './components/CityCards';
import FadeUp from './components/FadeUp';
import MyMarkets from './components/MyMarkets';
import type { CityCardData } from './types';
import { buildOverview } from './mapOverview';

export default function OverviewPage() {
  const [cards, setCards] = useState<CityCardData[]>([]);
  const [selectedId, setSelectedId] = useState<string>('all');
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  // The markets table follows the selected card. 'all' is All cities, which the route reads from the view's NULL-city rows.
  const marketCityId = selectedId;
  const selectedCard = cards.find((c) => c.id === selectedId);
  const chartCity = selectedCard && selectedCard.id !== 'all' ? { id: selectedCard.id, name: selectedCard.name } : null;

  // ----------fetching overview route-------------
  useEffect(() => {
    let cancelled = false;
    getOverview()
      .then((rows) => {
        if (cancelled) return;
        const built = buildOverview(rows);
        setCards(built.cards);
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
