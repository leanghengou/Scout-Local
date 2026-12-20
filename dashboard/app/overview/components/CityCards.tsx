'use client';

import { useEffect, useState } from 'react';
import type { CityCardData } from '../constants';
import { STATUS_COLORS } from '@/lib/statusColors';

// Cards per view: 4 by default, 5 once the screen is wide enough (2xl breakpoint).
const WIDE_QUERY = '(min-width: 1536px)';
const CARDS_NARROW = 4;
const CARDS_WIDE = 5;

// True while the screen matches the wide breakpoint. Starts false so server and first render agree.
function useWideScreen(): boolean {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(WIDE_QUERY);
    const update = () => setWide(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return wide;
}

// Stacked bar for one card: called, interested, not interested, closed, then the rest of the total.
// Segments are separated by a 2px surface gap so adjacent fills stay distinct.
function StatusBar({ card }: { card: CityCardData }) {
  const [called, interested, notInterested, closed] = card.stats.map((s) => s.value ?? 0);
  const segments = [
    { color: STATUS_COLORS.called, value: called },
    { color: STATUS_COLORS.interested, value: interested },
    { color: STATUS_COLORS.not_interested, value: notInterested },
    { color: STATUS_COLORS.closed, value: closed },
  ];

  return (
    <div className="flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full bg-neutral-100">
      {segments.map((segment, i) =>
        segment.value > 0 ? (
          <div
            key={i}
            style={{ width: `${(segment.value / card.total) * 100}%`, background: segment.color }}
          />
        ) : null
      )}
    </div>
  );
}

function CityCard({
  card,
  selected,
  onSelect,
}: {
  card: CityCardData;
  selected: boolean;
  onSelect: () => void;
}) {
  const dotColors = [STATUS_COLORS.called, STATUS_COLORS.interested, STATUS_COLORS.not_interested, STATUS_COLORS.closed];

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`flex h-full min-h-56 w-full flex-col gap-4 rounded-2xl border p-5 text-left transition-colors ${
        selected ? 'border-[#1F7A72]/40 bg-[#1F7A72]/5' : 'border-neutral-200 bg-white hover:bg-neutral-50'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm font-semibold">
          <span
            className={`flex h-4 w-4 items-center justify-center rounded-full border ${
              selected ? 'border-[#1F7A72]' : 'border-neutral-300'
            }`}
            aria-hidden="true"
          >
            {selected && <span className="h-2 w-2 rounded-full bg-[#1F7A72]" />}
          </span>
          {card.name}
        </span>
        <span className="text-sm font-semibold tabular-nums">
          {card.called}
          <span className="font-normal text-neutral-400">/{card.total}</span>
        </span>
      </div>

      <StatusBar card={card} />

      <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
        {card.stats.map((stat, i) => (
          <div key={stat.label} className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 text-neutral-500">
              <span
                className="h-2 w-2 rounded-sm"
                style={{ background: dotColors[i] }}
                aria-hidden="true"
              />
              {stat.label}
            </dt>
            <dd className="font-medium tabular-nums text-neutral-900">{stat.value ?? '—'}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-auto grid grid-cols-2 gap-4">
        <div>
          <p className="text-2xl font-semibold tabular-nums text-neutral-900">
            {card.interestRate === null ? '—' : `${card.interestRate}%`}
          </p>
          <p className="text-xs text-neutral-500">interest rate</p>
        </div>
        <div>
          <p className="text-2xl font-semibold tabular-nums text-neutral-900">{card.industries ?? '—'}</p>
          <p className="text-xs text-neutral-500">industries</p>
        </div>
      </div>

    </button>
  );
}

// Sliding carousel of city cards. The arrows move one card at a time and the track slides to match.
export default function CityCards({
  cards,
  selectedId,
  onSelect,
}: {
  cards: CityCardData[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const wide = useWideScreen();
  const perView = wide ? CARDS_WIDE : CARDS_NARROW;
  const total = cards.length;

  // Cell count the track is sized to. Each cell is one card slot, with its gap inside the padding.
  const slots = Math.max(total, perView);
  const maxStart = Math.max(0, total - perView);

  const [requestedStart, setStart] = useState(0);
  // Clamp here, so a resize that shrinks the view can't leave the track past its end.
  const start = Math.min(requestedStart, maxStart);

  const shown = Math.min(start + perView, total);

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold">Cities</h2>
        <div className="flex items-center gap-2 text-xs text-neutral-500">
          <span className="tabular-nums">
            {total === 0 ? '0' : `${start + 1}–${shown}`} of {total}
          </span>
          <button
            type="button"
            onClick={() => setStart((s) => Math.max(0, Math.min(s, maxStart) - 1))}
            disabled={start === 0}
            aria-label="Previous cities"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-700 transition-colors hover:bg-neutral-50 disabled:opacity-40"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => setStart((s) => Math.min(maxStart, Math.min(s, maxStart) + 1))}
            disabled={start >= maxStart}
            aria-label="Next cities"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-700 transition-colors hover:bg-neutral-50 disabled:opacity-40"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </div>
      </div>

      {/* Viewport: clips the track. The -mx-2 cancels the cell padding so card edges line up with the section. */}
      <div className="-mx-2 min-h-56 flex-1 overflow-hidden">
        <div
          className="flex h-full transition-transform duration-500 ease-in-out motion-reduce:transition-none"
          style={{
            width: `${(slots / perView) * 100}%`,
            transform: `translateX(-${(start * 100) / slots}%)`,
          }}
        >
          {cards.map((card) => (
            <div key={card.id} className="h-full px-2" style={{ width: `${100 / slots}%` }}>
              <CityCard card={card} selected={card.id === selectedId} onSelect={() => onSelect(card.id)} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
