import type { Lead } from '@/components/LeadMap/types';
import { getBadgeClasses } from '../scoreBadge';
import { scoreLead } from '@/lib/scoreLead';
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
  const score = scoreLead(lead);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(lead.google_place_id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onSelect(lead.google_place_id);
      }}
      className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-3 transition-colors ${
        selected ? 'border-[#B5DCD6] bg-[#E9F5F3]' : 'border-transparent hover:bg-neutral-50'
      }`}
    >
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-sm font-semibold ${getBadgeClasses(score)}`}
      >
        {score}
      </div>

      <LeadRowInfo lead={lead} />
      <LeadRowActions leadId={lead.business_id} noPhone={noPhone} />
    </div>
  );
}
