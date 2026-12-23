'use client';
import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { Lead } from '@/components/LeadMap/types';
import LeadRows from '../LeadRow/LeadRows';
import FollowUpRows from './tabs/FollowUpRows';
import SaveTab from './tabs/SaveTab';
import CallHistory, { type ContactLog } from './tabs/CallHistory';
import LeadTableHeader, { type Mode } from './LeadTableHeader';
import { useSavedLeads } from './SavedLeadsProvider';
import { callHistory } from '@/app/action/callHistory';
import { followUps, type FollowUpLead } from '@/app/action/followUps';
import type { City } from '@/app/action/getCities';
import { cityClock } from './cityClock';
import CommandMenu from '@/components/MotivationalHomepage/addCityPopup';

type LeadTableProps = {
  leads: Lead[];
  city: City | null;
  cities: City[];
  onSelectCity: (city: City) => void;
  cityBusinessIds: Set<string>;
};

// True if the business is in the selected city. Follow-ups and history use this to drop other cities.
function isInCity(business: { id: string } | null | undefined, cityIds: Set<string>): boolean {
  return !!business && cityIds.has(business.id);
}

export default function LeadTable({ leads, city, cities, onSelectCity, cityBusinessIds }: LeadTableProps) {
  const [cityMenuOpen, setCityMenuOpen] = useState(false);

  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);
  const clock = city && now ? cityClock(city.region, now) : null;

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { savedItems, loadSaved } = useSavedLeads();

  const [mode, setMode] = useState<Mode>('leads');
  const [history, setHistory] = useState<ContactLog[]>([]);
  const [followUpItems, setFollowUpItems] = useState<FollowUpLead[]>([]);

  const selectedId = searchParams.get('business');

  const selectLead = (id: string | null) => {
    router.push(id ? `${pathname}?business=${encodeURIComponent(id)}` : pathname, { scroll: false });
  };

  useEffect(() => {
    followUps().then(setFollowUpItems).catch(console.error);
    callHistory().then(setHistory).catch(console.error);
  }, []);

  const cityFollowUps = useMemo(
    () => followUpItems.filter((item) => cityBusinessIds.has(item.business_id)),
    [followUpItems, cityBusinessIds]
  );
  const cityHistory = useMemo(
    () => history.filter((log) => isInCity(log.user_lead?.business, cityBusinessIds)),
    [history, cityBusinessIds]
  );

  const counts: Record<Mode, number> = {
    leads: leads.length,
    'follow-ups': cityFollowUps.length,
    history: cityHistory.length,
    saved: savedItems.length,
  };

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white font-sans text-neutral-900">
       <div className="absolute left-0 top-full z-50 mt-1 w-72 rounded-lg border border-neutral-200 bg-white p-2 shadow-lg">
    <CommandMenu />
  </div>
      
      
      {city && (
        <div className="flex items-start justify-between gap-3 px-4 pt-4 pb-3">
          <div className="flex min-w-0 flex-col">
            <div className="relative">
              <button
                type="button"
                onClick={() => setCityMenuOpen((open) => !open)}
                disabled={cities.length === 0}
                aria-haspopup="listbox"
                aria-expanded={cityMenuOpen}
                className="flex items-center gap-1.5 text-lg font-bold text-neutral-900 disabled:opacity-60"
              >
                {city.name}
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5 text-neutral-400" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {cityMenuOpen && (
                <ul
                  role="listbox"
                  className="absolute left-0 top-full z-50 mt-1 max-h-72 w-56 overflow-auto rounded-lg border border-neutral-200 bg-white py-1 shadow-lg"
                >
                  {cities.map((c) => {
                    const selected = c.id === city.id;
                    return (
                      <li key={c.id} role="option" aria-selected={selected}>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectCity(c);
                            setCityMenuOpen(false);
                          }}
                          className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-neutral-50 ${
                            selected ? 'font-semibold text-[#0F766E]' : 'text-neutral-700'
                          }`}
                        >
                          <span>{c.name}</span>
                          <span className="text-xs text-neutral-400">{c.region}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            <span className="mt-0.5 text-xs font-medium text-neutral-500">
              {`${city.region}, ${city.country_code}`}
              {clock && ` · ${clock.time} local`}
            </span>
          </div>

          {clock?.goodToCall && (
            <span className="mt-1 flex shrink-0 items-center gap-1 rounded-full bg-[#E9F5F3] px-2 py-0.5 text-[11px] font-medium text-[#0F766E]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#0F766E]" aria-hidden="true" />
              Good time to call
            </span>
          )}
        </div>
      )}
      <div className="px-3">
        <LeadTableHeader
          mode={mode}
          onModeChange={(tab) => {
            setMode(tab.key);
            if (tab.key === 'saved') loadSaved();
          }}
          countFor={(m) => counts[m]}
        />
      </div>

      <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-2 pb-2 pt-2">
        {mode === 'leads' && <LeadRows leads={leads} selectedId={selectedId} onSelect={selectLead} />}
        {mode === 'follow-ups' && <FollowUpRows items={cityFollowUps} onSelect={selectLead} />}
        {mode === 'history' && <CallHistory logs={cityHistory} onSelect={selectLead} />}
        {mode === 'saved' && <SaveTab items={savedItems} onSelect={selectLead} />}
      </div>
    </section>
  );
}
