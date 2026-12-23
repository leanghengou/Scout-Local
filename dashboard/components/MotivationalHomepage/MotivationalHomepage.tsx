'use client';

import { useEffect, useState } from 'react';
import type { City } from '@/app/action/getCities';
import type { Industry } from '@/app/action/getIndustries';
import { scanMarket, type ScanRequest } from '@/app/action/scanMarket';
import MarketSearchPopup from '@/components/MarketSearchPopup/MarketSearchPopup';
import {getOverview, type OverviewCityRow} from "@/app/action/getOverview"
import { cityClock } from '@/components/Lead/LeadTable/cityClock';
import CommandMenu from './addCityPopup';

// Top bar for the home page: market dropdown, industry filters, search and the user's greeting.
// The cities, industries and selected filters live in the parent page; this only renders them.

const GREETING = 'Hey there';

// One industry filter chip: label and count. Same styles as before the counts came from the database.
function IndustryChip({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-[33px] shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
        active
          ? 'border-[#1f7a72] bg-[#1f7a72] text-white'
          : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
      }`}
    >
      {label}
      <span
        className={`rounded px-1.5 text-[11px] font-semibold leading-5 ${
          active ? 'bg-white/20 text-white' : 'bg-neutral-100 text-neutral-500'
        }`}
      >
        {count}
      </span>
    </button>
  );
}

export default function MotivationalHomepage({
  cities,
  citiesError,
  selectedCity,
  onSelectCity,
  industries,
  industryTotal,
  selectedIndustry,
  onSelectIndustry,
  onMarketAdded,
  
  

}: {
  cities: City[];
  citiesError: boolean;
  selectedCity: City | null;
  onSelectCity: (city: City) => void;
  industries: Industry[];
  industryTotal: number;
  // Industry id to filter by, or null for All industries.
  selectedIndustry: number | null;
  onSelectIndustry: (industryId: number | null) => void;
  // Called after new markets were scanned, so the parent can reload its data.
  onMarketAdded: () => void;
}) {
  const [cityMenuOpen, setCityMenuOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(true);
  const [cityQuery, setCityQuery] = useState('');
  const visibleCities = cities.filter((city) => {
    const q = cityQuery.trim().toLowerCase();
    return !q || city.name.toLowerCase().includes(q) || city.region.toLowerCase().includes(q);
  });
  const [marketPopupOpen, setMarketPopupOpen] = useState(false);
  const [cityDetail, setcityDetail]= useState<OverviewCityRow[]>([])
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);


  useEffect(()=>{

    getOverview().then(setcityDetail).catch(console.error)
  }, [])

  console.log("cityDetail", cityDetail)

  // Runs the scans one after another. Refreshes the data even if one fails, since earlier ones were saved.
  async function runMarketScans(requests: ScanRequest[]) {
    try {
      for (const request of requests) {
        await scanMarket(request);
      }
    } finally {
      onMarketAdded();
    }
  }

  function selectCity(city: City) {
    onSelectCity(city);
    setCityMenuOpen(false);
    
    console.log(`City selected: ${city.name} (id ${city.id})`, city);



  }

  return (
    <div className="flex items-center gap-3 px-4 pt-4">
        
      <div className="relative shrink-0">
        <button
          type="button"
          onClick={() => setCityMenuOpen((open) => !open)}
          disabled={cities.length === 0}
          aria-haspopup="listbox"
          aria-expanded={cityMenuOpen}
          className="flex h-[33px] shrink-0 items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 text-sm font-semibold text-neutral-900 disabled:opacity-60"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          {selectedCity?.name ?? (citiesError ? 'Cities unavailable' : 'Loading…')}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3 text-neutral-400">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>

        {cityMenuOpen && (
          <div className="absolute left-0 top-full z-50 mt-2 flex h-[460px] overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xl">
          <div className="flex min-h-0 w-[290px] flex-col border-r border-neutral-200">
            <div className="px-3 pt-2 pb-3">
              <input
                type="search"
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
                placeholder="Find a city"
                aria-label="Find a city"
                className="h-9 w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#1f7a72]/30"
              />
            </div>
            <p className="px-5 pt-2 pb-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-400">Your cities</p>
          <ul
            role="listbox"
            className="min-h-0 flex-1 overflow-auto px-2 pb-2"
          >
            {visibleCities.map((city) => {
              const clock = city && now ? cityClock(city?.region, now) : null;

              const selected = city.id === selectedCity?.id;
              const calledBar = cityDetail?.find((row)=>row.city_id === city.id)
              const contacted = calledBar?.contacted ?? 0;
              const businesses = calledBar?.businesses ?? 0;
              const percent = businesses > 0 ? (contacted / businesses) * 100 : 0;
             
              return (
                <li key={city.id} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    onClick={() => selectCity(city)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                      selected ? 'bg-[#EAF6F5]' : 'hover:bg-neutral-100'
                    }`}
                  >

                    <span className="flex h-4 w-4 shrink-0 items-center justify-center text-[#0F766E]">
                      {selected && (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
                          <path d="m5 12 5 5 9-10" />
                        </svg>
                      )}
                    </span>
                    <div className="min-w-0 flex-1 overflow-hidden">
                      <p className="text-sm font-medium text-neutral-900">{city.name}</p>
                      <p className="text-xs text-neutral-500">
                      {city.region} · {clock?.time}
                      </p>

                    
                    </div>


                  <div className="w-20 shrink-0">
                     <p className="text-right text-xs font-medium text-neutral-700">{contacted}/{businesses}</p>
                     <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
                     
                      <div 
                      className="h-full rounded-full bg-[#2B9C9A]"
                      style={{ width: `${percent}%` }}
                      >
                </div>

                      </div>
                  
                      </div>



                  </button>

                </li>
              );
            })}


          

          </ul>

          {!addOpen && (
          <div className="flex justify-end border-t border-neutral-200 p-3">

            <button type="button" onClick={() => setAddOpen(true)} className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#2B9C9A]/60 bg-[#F3FAF9] py-2.5 text-sm font-semibold text-[#1E7C79] transition-colors hover:bg-[#EAF6F5]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              Add new city
            </button>


      


          </div>
          )}
        </div>
        {addOpen && (
          <div className="flex min-h-0 w-[370px] flex-col">
            <div className="flex items-center justify-between px-5 pt-4 pb-3">
              <h3 className="text-[15px] font-semibold text-neutral-900">Add a new city</h3>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                aria-label="Close"
                className="flex h-7 w-7 items-center justify-center rounded-md text-lg text-neutral-500 hover:bg-neutral-100"
              >
                ×
              </button>
            </div>
            <div className="flex min-h-0 flex-1 flex-col">
              <CommandMenu />
            </div>
            <div className="mt-auto flex justify-end gap-2 border-t border-neutral-200 p-3">
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="rounded-lg px-4 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-100"
              >
                Cancel
              </button>
              <button
                type="button"
                className="flex items-center gap-2 rounded-lg bg-[#111] px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-800"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" className="h-3.5 w-3.5" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                Add new city
              </button>
            </div>
          </div>
        )}
      </div>

          
        )}
   
      </div>

      <div className="h-6 w-px shrink-0 bg-neutral-200" />

      <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto">
        <IndustryChip
          label="All industries"
          count={industryTotal}
          active={selectedIndustry === null}
          onClick={() => onSelectIndustry(null)}
        />
        {industries.map((industry) => (
          <IndustryChip
            key={industry.id}
            label={industry.name}
            count={industry.count}
            active={industry.id === selectedIndustry}
            onClick={() => onSelectIndustry(industry.id)}
          />
        ))}

        <button
          type="button"
          onClick={() => setMarketPopupOpen(true)}
          className="flex h-[33px] shrink-0 items-center gap-1 rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
        >
          <span className="text-sm leading-none">+</span>
          Add market
        </button>

        {marketPopupOpen && (
          <MarketSearchPopup
            onClose={() => setMarketPopupOpen(false)}
            cityId={selectedCity?.id ?? null}
            cityName={selectedCity?.name ?? ''}
            onSearch={runMarketScans}
          />
        )}
      </div>

      <div className="relative ml-auto w-[187px] shrink-0">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
        <input
          type="search"
          placeholder="Search businesses"
          aria-label="Search businesses"
          className="h-[33px] w-full rounded-lg border border-neutral-200 bg-white pl-9 pr-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#1f7a72]/30"
        />
      </div>



      <div className="flex shrink-0 items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
          </svg>
        </span>
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-neutral-900">{GREETING}</span>
          <button type="button" className="text-left text-xs font-medium text-neutral-500 underline hover:text-neutral-800">
            Edit account
          </button>
        </div>
      </div>


    </div>
  );
}
