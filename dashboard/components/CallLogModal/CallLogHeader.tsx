import type { Lead } from '../LeadMap/types';
import { formatAddress } from './formatAddress';
import { getOpenState, type OpenState } from './hours';

type CallLogHeaderProps = {
  lead: Lead;
};

const STATUS_STYLE: Record<OpenState, { dot: string; label: string }> = {
  open: { dot: 'bg-green-500', label: 'Open now' },
  closed: { dot: 'bg-neutral-400', label: 'Closed now' },
  unknown: { dot: 'bg-yellow-400', label: 'Hours unknown' },
};

// Company detail: name, short address, and whether the business is open now.
// pr-8 keeps the text clear of the close button in the popup's top-right corner.
export default function CallLogHeader({ lead }: CallLogHeaderProps) {
  const state = getOpenState(lead.open_time, lead.close_time);
  const style = STATUS_STYLE[state];
  const hours = lead.open_time && lead.close_time ? `${lead.open_time} – ${lead.close_time}` : null;

  return (
    <div className="pr-8">
      <div id="call-log-title" className="text-lg font-semibold leading-tight">
        {lead.name}
      </div>
      <div className="mt-1 text-sm leading-snug text-neutral-500">{formatAddress(lead.address)}</div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2 py-0.5 text-xs text-neutral-700 ring-1 ring-neutral-200">
          <span className={`h-2 w-2 rounded-full ${style.dot}`} />
          {style.label}
        </span>
        {hours && <span className="text-xs text-neutral-500">{hours}</span>}
      </div>
    </div>
  );
}
