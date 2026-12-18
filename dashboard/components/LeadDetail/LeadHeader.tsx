import type { Lead } from '../LeadMap/types';
import Icon from '../StoreCard/Icon';
import { ICONS } from '../StoreCard/icons';
import { scoreLead } from '@/lib/scoreLead';

// Score text color on a white badge.
function getBadgeClasses(score: number): string {
  if (score >= 60) return 'bg-white text-[#B42318]';
  if (score >= 30) return 'bg-white text-[#A84B06]';
  return 'bg-white text-[#1A7F37]';
}

// Score badge, name, address and close button.
export default function LeadHeader({ lead, onClose }: { lead: Lead; onClose: () => void }) {
  return (
    <div className="flex items-start gap-3 p-4">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-sm font-semibold ${getBadgeClasses(scoreLead(lead))}`}
      >
        {scoreLead(lead)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold text-white">{lead.name}</div>
        <div className="text-[11px] text-neutral-300">{lead.address}</div>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15 text-white transition-colors hover:bg-white/25"
      >
        <Icon d={ICONS.close} className="h-4 w-4" />
      </button>
    </div>
  );
}
