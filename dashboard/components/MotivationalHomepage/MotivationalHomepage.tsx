'use client';

import { useState } from 'react';
import type { City } from '@/app/action/getCities';

// Top bar for the home page: market dropdown, industry filters, search and the user's greeting.
// The cities and the selected city live in the parent page; this only renders them.

const INDUSTRIES = [
  { label: 'All industries', count: 192 },
  { label: 'Hair salons', count: 42 },
  { label: 'Bike shops', count: 24 },
  { label: 'Restaurants', count: 58 },
  { label: 'Electronics', count: 31 },
  { label: 'Fashion', count: 37 },
];

const GREETING = 'Hey there';

export default function MotivationalHomepage({
  cities,
  citiesError,
  selectedCity,
  onSelectCity,
}: {
  cities: City[];
  citiesError: boolean;
  selectedCity: City | null;
  onSelectCity: (city: City) => void;
}) {
  const [activeIndustry, setActiveIndustry] = useState('Hair salons');
  const [cityMenuOpen, setCityMenuOpen] = useState(false);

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
          <ul
            role="listbox"
            className="absolute left-0 top-full z-50 mt-1 max-h-72 w-56 overflow-auto rounded-lg border border-neutral-200 bg-white py-1 shadow-lg"
          >
            {cities.map((city) => {
              const selected = city.id === selectedCity?.id;
              return (
                <li key={city.id} role="option" aria-selected={selected}>
                  <button
                    type="button"
                    onClick={() => selectCity(city)}
                    className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-neutral-50 ${
                      selected ? 'font-semibold text-[#1f7a72]' : 'text-neutral-700'
                    }`}
                  >
                    <span>{city.name}</span>
                    <span className="text-xs text-neutral-400">{city.region}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="h-6 w-px shrink-0 bg-neutral-200" />

      <div className="flex min-w-0 items-center gap-1.5 overflow-x-auto">
        {INDUSTRIES.map((industry) => {
          const active = industry.label === activeIndustry;
          return (
            <button
              key={industry.label}
              type="button"
              onClick={() => setActiveIndustry(industry.label)}
              className={`flex h-[33px] shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                active
                  ? 'border-[#1f7a72] bg-[#1f7a72] text-white'
                  : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
              }`}
            >
              {industry.label}
              <span
                className={`rounded px-1.5 text-[11px] font-semibold leading-5 ${
                  active ? 'bg-white/20 text-white' : 'bg-neutral-100 text-neutral-500'
                }`}
              >
                {industry.count}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          className="flex h-[33px] shrink-0 items-center gap-1 rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
        >
          <span className="text-sm leading-none">+</span>
          Add market
        </button>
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

      <div className="h-6 w-px shrink-0 bg-neutral-200" />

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
