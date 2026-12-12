import type { Lead } from '../LeadMap';

// Score colour buckets, matching the lead rows.
function getBadgeClasses(score: number): string {
  if (score >= 60) return 'bg-[#FDE7E5] text-[#B42318]';
  if (score >= 30) return 'bg-[#FEEFDD] text-[#A84B06]';
  return 'bg-[#E3F4E8] text-[#1A7F37]';
}

// Score badge, name, address and close button.
export default function LeadHeader({ lead, onClose }: { lead: Lead; onClose: () => void }) {
  return (
    <div className="flex items-start gap-3 border-b border-neutral-200 p-4">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-sm font-semibold ${getBadgeClasses(lead.lead_score)}`}
      >
        {lead.lead_score}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold">{lead.name}</div>
        <div className="text-[11px] text-neutral-500">{lead.address}</div>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-neutral-500 hover:bg-neutral-100"
      >
        ×
      </button>
    </div>
  );
}
