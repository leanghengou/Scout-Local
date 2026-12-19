'use client';

import { useState, type AnimationEvent } from 'react';
import { useMarketIndustries } from '../MarketSearchPopup/functions/useMarketIndustries';
import type { Zone } from './useZone';
import './ZonePanel.css';

const MIN_KM = 0.2;
const MAX_KM = 2;
const COUNT_OPTIONS = [20, 40, 60] as const;

// Side panel for the drawn zone: radius, business types, count, and the scan button.
// Opens and closes with the same slide as the lead detail panel.
export default function ZonePanel({ zone, onClose }: { zone: Zone; onClose: () => void }) {
  const { industries, loading, error } = useMarketIndustries();
  const [selected, setSelected] = useState<number[]>([]);
  const [count, setCount] = useState<(typeof COUNT_OPTIONS)[number]>(20);
  const [closing, setClosing] = useState(false);

  if (!zone.center) return null;

  // A square's side is twice its stored half-side radius; the panel shows and sets the side.
  const factor = zone.shape === 'square' ? 2 : 1;
  const label = zone.shape === 'square' ? 'Side' : 'Radius';
  const km = (zone.radius * factor) / 1000;
  const sliderKm = Math.min(MAX_KM, Math.max(MIN_KM, km));

  function toggle(id: number) {
    setSelected((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]));
  }

  // Start the slide-out; with reduced motion there is nothing to wait for, so close now.
  function close() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) onClose();
    else setClosing(true);
  }

  // Only the panel's own slide-out finishing should remove it.
  function handleAnimationEnd(e: AnimationEvent<HTMLDivElement>) {
    if (closing && e.target === e.currentTarget) onClose();
  }

  return (
    <div
      onAnimationEnd={handleAnimationEnd}
      className={`flex h-full w-full flex-col overflow-y-auto rounded-2xl border border-neutral-200 bg-white shadow-xl ${
        closing ? 'zone-panel-slide-out' : 'zone-panel-slide'
      }`}
    >
      <div className="flex items-start justify-between gap-3 border-b border-neutral-100 px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-neutral-900">Zone</p>
          <p className="text-xs text-neutral-500">
            {label} {km.toFixed(1)} km
          </p>
        </div>
        <button type="button" aria-label="Close zone" onClick={close} className="text-neutral-400 hover:text-neutral-700">
          ✕
        </button>
      </div>

      <div className="space-y-4 px-4 py-4">
        <div>
          <div className="mb-2 flex items-center justify-between text-xs font-medium text-neutral-600">
            <span>{label}</span>
            <span className="rounded bg-neutral-100 px-1.5 py-0.5 text-neutral-900">{km.toFixed(1)} km</span>
          </div>
          <input
            type="range"
            min={MIN_KM}
            max={MAX_KM}
            step={0.1}
            value={sliderKm}
            onChange={(e) => zone.setRadius((Number(e.target.value) * 1000) / factor)}
            className="w-full accent-[#1E7C79]"
          />
          <div className="mt-1 flex justify-between text-[10px] text-neutral-400">
            <span>{MIN_KM} km</span>
            <span>{MAX_KM} km</span>
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-medium text-neutral-600">Business types</p>
          {loading && <p className="text-xs text-neutral-400">Loading…</p>}
          {error && <p className="text-xs text-red-600">{error}</p>}
          <div className="flex flex-wrap gap-1.5">
            {industries.map((industry) => {
              const on = selected.includes(industry.id);
              return (
                <button
                  key={industry.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(industry.id)}
                  className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${
                    on
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-neutral-200 text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  {on ? '✓ ' : ''}
                  {industry.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-neutral-600">Businesses per type</span>
          <select
            value={count}
            onChange={(e) => setCount(Number(e.target.value) as (typeof COUNT_OPTIONS)[number])}
            className="rounded-md border border-neutral-200 px-2 py-1 text-xs"
          >
            {COUNT_OPTIONS.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>

        {/* No zone scan endpoint yet: the button is shown, and it stays disabled until one exists. */}
        <button
          type="button"
          disabled
          title={`Zone scans are not connected yet (${selected.length} types, ${count} each)`}
          className="w-full rounded-lg bg-neutral-900 py-2 text-sm font-medium text-white disabled:opacity-40"
        >
          Scan this zone
        </button>
      </div>
    </div>
  );
}
