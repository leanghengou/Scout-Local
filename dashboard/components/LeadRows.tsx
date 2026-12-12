import type { Lead } from './LeadMap';
import SaveButton from './SaveButton';
import { businessDetailPopUp } from '@/app/action/businessDetailPopUp';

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

type LeadRowsProps = {
  leads: Lead[];
  selectedId: string | null;
  onSelect: (googlePlaceId: string) => void;
};

// Lead rows only; the surrounding panel (header, toggle, scroll area) lives in LeadTable.
export default function LeadRows({ leads, selectedId, onSelect }: LeadRowsProps) {
  if (leads.length === 0) {
    return <p className="py-4 text-center text-xs text-neutral-500">No leads yet.</p>;
  }

 

  return (
    <>
      {leads.map((lead) => {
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
            onClick={() => onSelect(lead.google_place_id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onSelect(lead.google_place_id);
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
            <SaveButton leadId={lead.business_id} />
          </div>
        );
      })}
    </>
  );
}
