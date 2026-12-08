'use client';

import { useState } from 'react';
import type { Lead } from './LeadMap';
import FollowUpRows, { FOLLOW_UPS } from './FollowUpRows';

type LeadTableProps = {
  leads: Lead[];
};

// Score colour buckets, matching the map markers and popup badges.
function getBadgeClasses(score: number): string {
  if (score >= 60) return 'bg-[#FDE7E5] text-[#B42318]';
  if (score >= 30) return 'bg-[#FEEFDD] text-[#A84B06]';
  return 'bg-[#E3F4E8] text-[#1A7F37]';
}

function Icon({ d, className = 'h-3 w-3' }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const PHONE = 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z';
const ARROW = 'M5 12h14M13 6l6 6-6 6';

function StatusPill({ status }: { status: NonNullable<Lead['status']> }) {
  const called = status === 'called';
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-px text-[10px] ${
        called ? 'bg-[#E8F0FE] text-[#1D4ED8]' : 'bg-neutral-100 text-neutral-600'
      }`}
    >
      <span className={`h-1 w-1 rounded-full ${called ? 'bg-[#3B82F6]' : 'bg-neutral-400'}`} />
      {called ? 'Called' : 'Not contacted'}
    </span>
  );
}

type Mode = 'leads' | 'follow-ups';

const MODES: { key: Mode; label: string }[] = [
  { key: 'leads', label: 'Leads' },
  { key: 'follow-ups', label: 'Follow-ups' },
];

export default function LeadTable({ leads }: LeadTableProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // Salesperson's current focus: cold calls (leads) or follow-ups.
  const [mode, setMode] = useState<Mode>('leads');

  // Highest-scoring leads first.
  const ranked = [...leads].sort((a, b) => b.lead_score - a.lead_score);

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white font-sans text-neutral-900">
      {/* Header: mode toggle + view all */}
      <div className="flex items-center justify-between gap-2 px-3 pt-3 pb-2">
        <div role="tablist" aria-label="Table mode" className="inline-flex rounded-lg bg-neutral-100 p-0.5">
          {MODES.map((m) => {
            const active = mode === m.key;
            return (
              <button
                key={m.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(m.key)}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  active ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-700'
                }`}
              >
                {m.label}
                <span className={`text-[10px] ${active ? 'text-neutral-500' : 'text-neutral-400'}`}>
                  {m.key === 'leads' ? ranked.length : FOLLOW_UPS.length}
                </span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          className="flex items-center gap-1 text-xs text-neutral-900 underline underline-offset-2 hover:text-neutral-600"
        >
          View all {mode === 'leads' ? ranked.length : FOLLOW_UPS.length}
          <Icon d={ARROW} />
        </button>
      </div>

      {/* Lead rows */}
      {mode === 'leads' && (
      <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-2 pb-2">
        {ranked.length === 0 && <p className="py-4 text-center text-xs text-neutral-500">No leads yet.</p>}

        {ranked.map((lead) => {
          const selected = lead.google_place_id === selectedId;
          const tags = [
            !lead.website && 'No website',
            lead.review_count > 0 && `${lead.review_count} reviews`,
            lead.rating != null && `${lead.rating} rating`,
          ].filter(Boolean) as string[];

          // Only show the phone state when the API tells us it's missing.
          const noPhone = lead.phone === null;

          return (
            <div
              key={lead.google_place_id}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedId(lead.google_place_id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setSelectedId(lead.google_place_id);
              }}
              className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-2 py-2 transition-colors ${
                selected ? 'border-[#B5DCD6] bg-[#E9F5F3]' : 'border-transparent hover:bg-neutral-50'
              }`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-xs font-semibold ${getBadgeClasses(lead.lead_score)}`}
              >
                {lead.lead_score}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-center gap-1.5">
                  <span className="truncate text-xs font-semibold">{lead.name}</span>
                  {lead.status && <StatusPill status={lead.status} />}
                </div>
                {tags.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1">
                    {tags.map((tag) => (
                      <span key={tag} className="rounded bg-neutral-100 px-1.5 py-px text-[10px] text-neutral-600">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {noPhone ? (
                <button
                  type="button"
                  disabled
                  onClick={(e) => e.stopPropagation()}
                  className="shrink-0 rounded-md bg-neutral-100 px-2.5 py-1.5 text-[11px] text-neutral-500"
                >
                  No phone
                </button>
              ) : (
                <button
                  type="button"
                  onClick={(e) => e.stopPropagation()}
                  className="flex shrink-0 items-center gap-1 rounded-md bg-[#111] px-2.5 py-1.5 text-[11px] font-medium text-white transition-transform hover:bg-neutral-800 active:scale-95"
                >
                  <Icon d={PHONE} />
                  Call
                </button>
              )}
            </div>
          );
        })}
      </div>
      )}

      {/* Follow-up rows */}
      {mode === 'follow-ups' && (
        <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-2 pb-2">
          <FollowUpRows />
        </div>
      )}
    </section>
  );
}
