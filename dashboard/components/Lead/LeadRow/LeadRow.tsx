import type { Lead } from '@/components/LeadMap/types';
import { getBadgeClasses } from '../scoreBadge';
import LeadRowInfo from './LeadRowInfo';
import LeadRowActions from './LeadRowActions';

type LeadRowProps = {
  lead: Lead;
  selected: boolean;
  onSelect: (googlePlaceId: string) => void;
};

// One clickable lead: score badge, name and tags, then the Call and Save actions.
export default function LeadRow({ lead, selected, onSelect }: LeadRowProps) {
  // Only show the phone state when the API tells us it's missing.
  const noPhone = lead.phone === null;

  return (
    <div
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

      <LeadRowInfo lead={lead} />
      <LeadRowActions leadId={lead.business_id} noPhone={noPhone} />
    </div>
  );
}
