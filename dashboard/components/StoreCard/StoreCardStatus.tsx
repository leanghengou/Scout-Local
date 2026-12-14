import type { Lead } from '../LeadMap/types';
import { STATUS_STYLE } from '../LeadMap/colors';

const PILL = 'inline-flex items-center gap-1.5 rounded-full bg-white px-2 py-0.5 text-xs text-neutral-700 ring-1 ring-neutral-200';

// Two pills under the rating: status with last call date, and the number of calls.
// Renders nothing for a lead that has never been called.
export default function StoreCardStatus({ lead }: { lead: Lead }) {
  if (!lead.called) return null;

  const style = STATUS_STYLE[lead.status ?? 'called'];
  const lastCalled = lead.last_called_at
    ? new Date(lead.last_called_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    : null;
  const count = lead.call_count ?? 0;

  return (
    <div className="mt-2 flex flex-wrap gap-2">
      <span className={PILL}>
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: style.dot }} />
        {style.label}
        {lastCalled && ` · ${lastCalled}`}
      </span>
      {count > 0 && <span className={PILL}>{count} {count === 1 ? 'call' : 'calls'}</span>}
    </div>
  );
}
