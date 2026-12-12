import type { FollowUpLead } from '@/app/action/followUps';
import SaveButton from './SaveButton';

// Same score colour buckets as the lead rows.
function getBadgeClasses(score: number): string {
  if (score >= 60) return 'bg-[#FDE7E5] text-[#B42318]';
  if (score >= 30) return 'bg-[#FEEFDD] text-[#A84B06]';
  return 'bg-[#E3F4E8] text-[#1A7F37]';
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
    </svg>
  );
}

// Turns a YYYY-MM-DD due date into a label and an overdue flag.
function whenLabel(dateStr: string): { text: string; overdue: boolean } {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(`${dateStr}T00:00:00`);
  const days = Math.round((due.getTime() - today.getTime()) / 86400000);

  if (days < 0) return { text: `${-days} day${days === -1 ? '' : 's'} overdue`, overdue: true };
  if (days === 0) return { text: 'Today', overdue: false };
  return { text: due.toLocaleDateString(), overdue: false };
}

type FollowUpRowsProps = {
  items: FollowUpLead[];
  onSelect: (googlePlaceId: string) => void;
};
// Follow-up rows only; the surrounding panel (header, toggle, scroll area) lives in LeadTable.
export default function FollowUpRows({ items, onSelect }: FollowUpRowsProps) {
  if (items.length === 0) {
    return <p className="py-4 text-center text-xs text-neutral-500">No follow-ups due.</p>;
  }

  return (
    <>
      {items.map((item) => {
        const business = item.business;
        
        const score = business?.lead_score ?? 0;
        const when = whenLabel(item.follow_up_date);

        return (
          <div
          
            key={item.id}
            onClick={() => business && onSelect(business.google_place_id)}
            className={`flex items-center gap-2.5 rounded-lg border px-2 py-2 ${
              when.overdue ? 'border-[#F9D3CF] bg-[#FDF0EE]' : 'border-transparent'
            }`}
          >
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-xs font-semibold ${getBadgeClasses(score)}`}
            >
              {score}
            </div>

            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold">{business?.name ?? 'Unknown business'}</div>
              <div className="truncate text-[10px] text-neutral-500">{item.notes ?? business?.address ?? ''}</div>
            </div>

            <span className={`shrink-0 text-[11px] font-medium ${when.overdue ? 'text-[#B42318]' : 'text-neutral-700'}`}>
              {when.text}
            </span>

            <button
              type="button"
              aria-label={`Call ${business?.name ?? 'lead'}`}
              onClick={(e) => e.stopPropagation()}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-700 transition-colors hover:bg-neutral-50"
            >
              <PhoneIcon />
            </button>

            <SaveButton leadId={business?.id} />
          </div>
        );
      })}
    </>
  );
}
