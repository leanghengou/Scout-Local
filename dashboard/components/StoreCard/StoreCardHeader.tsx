import type { Lead } from '../LeadMap/types';
import Icon from './Icon';
import { ICONS } from './icons';
import { getBadgeClasses } from './getBadgeClasses';
import { scoreLead } from '@/lib/scoreLead';

type StoreCardHeaderProps = {
  lead: Lead;
  onClose?: () => void;
};

// Score badge, name + address and optional close button.
export default function StoreCardHeader({ lead, onClose }: StoreCardHeaderProps) {
  return (
    <div className="flex items-start gap-3">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sm font-semibold ${getBadgeClasses(scoreLead(lead))}`}
      >
        {scoreLead(lead)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[15px] font-semibold leading-tight">{lead.name}</div>
        <div className="mt-1 text-xs leading-snug text-neutral-500">{lead.address}</div>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600 transition-colors hover:bg-neutral-200"
        >
          <Icon d={ICONS.close} className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
