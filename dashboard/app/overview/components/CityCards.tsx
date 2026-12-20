'use client';

import { useEffect, useState } from 'react';
import type { CityCardData } from '../types';
import { STATUS_COLORS } from '@/lib/statusColors';

const WIDE_QUERY = '(min-width: 1536px)';

const COLORS = [STATUS_COLORS.called, STATUS_COLORS.interested, STATUS_COLORS.not_interested, STATUS_COLORS.closed];
const NAV_BUTTON =
  'flex h-7 w-7 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-700 transition-colors hover:bg-neutral-50 disabled:opacity-40';


function useWideScreen() {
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

function Chevron({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function Figure({ value, label }: { value: string | number; label: string }) {
  return (
    <div>
      <p className="text-2xl font-semibold tabular-nums text-neutral-900">{value}</p>
      <p className="text-xs text-neutral-500">{label}</p>
    </div>
  );
}

function CityCard({ card, selected, onSelect }: { card: CityCardData; selected: boolean; onSelect: () => void }) {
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
            className={`flex h-4 w-4 items-center justify-center rounded-full border ${selected ? 'border-[#1F7A72]' : 'border-neutral-300'}`}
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

      <div className="flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full bg-neutral-100">
        {card.stats.map((stat, i) => {
          const share = card.total > 0 ? ((stat.value ?? 0) / card.total) * 100 : 0;
          return share > 0 ? <div key={stat.label} style={{ width: `${share}%`, background: COLORS[i] }} /> : null;
        })}
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
        {card.stats.map((stat, i) => (
          <div key={stat.label} className="flex items-center justify-between gap-2">
            <dt className="flex items-center gap-1.5 text-neutral-500">
              <span className="h-2 w-2 rounded-sm" style={{ background: COLORS[i] }} aria-hidden="true" />
              {stat.label}
            </dt>
            <dd className="font-medium tabular-nums text-neutral-900">{stat.value ?? '—'}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-auto grid grid-cols-2 gap-4">
        <Figure value={card.interestRate === null ? '—' : `${card.interestRate}%`} label="interest rate" />
        <Figure value={card.industries ?? '—'} label="industries" />
      </div>
    </button>
  );
}

// Sliding carousel of city cards. The arrows move one card at a time.
export default function CityCards({
  cards,
  selectedId,
  onSelect,
}: {
  cards: CityCardData[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const perView = useWideScreen() ? 5 : 4;
  const maxStart = Math.max(0, cards.length - perView);
  const [requestedStart, setStart] = useState(0);
  // Clamped, so a resize that shrinks the view can't leave the track past its end.
  const start = Math.min(requestedStart, maxStart);
  const shown = Math.min(start + perView, cards.length);
  // Track size in card slots. Never smaller than one view, so a short list still fills the row.
  const slots = Math.max(cards.length, perView);

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold">Cities</h2>
        <div className="flex items-center gap-2 text-xs text-neutral-500">
          <span className="tabular-nums">
            {cards.length === 0 ? 0 : `${start + 1}–${shown}`} of {cards.length}
          </span>
          <button type="button" onClick={() => setStart(start - 1)} disabled={start === 0} aria-label="Previous cities" className={NAV_BUTTON}>
            <Chevron d="M15 18l-6-6 6-6" />
          </button>
          <button type="button" onClick={() => setStart(start + 1)} disabled={start >= maxStart} aria-label="Next cities" className={NAV_BUTTON}>
            <Chevron d="M9 18l6-6-6-6" />
          </button>
        </div>
      </div>

      {/* The viewport clips the track. -mx-2 cancels the card padding so the edges line up with the section. */}
      <div className="-mx-2 min-h-56 flex-1 overflow-hidden">
        <div
          className="flex h-full transition-transform duration-500 ease-in-out motion-reduce:transition-none"
          style={{ width: `${(slots / perView) * 100}%`, transform: `translateX(-${(start * 100) / slots}%)` }}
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
