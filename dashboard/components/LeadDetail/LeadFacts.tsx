import type { Lead, LeadStatus } from '../LeadMap/types';
import { STATUS_STYLE } from '../LeadMap/colors';
import Icon from '../StoreCard/Icon';
import { ICONS } from '../StoreCard/icons';

const STATUS_ORDER: LeadStatus[] = ['not_contacted', 'called', 'interested', 'not_interested', 'closed'];

const LABEL = 'mb-2 text-[11px] font-medium uppercase tracking-wide text-neutral-500';

// Website, rating and status. The current status is tinted; the others are plain.
export default function LeadFacts({ lead }: { lead: Lead }) {
  const current = lead.status ?? 'not_contacted';

  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-6 p-5 text-sm">
      <div className="col-span-2 min-w-0">
        <div className={LABEL}>Website</div>
        {lead.website ? (
          <div className="flex items-center gap-2">
            <a
              href={lead.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3.5 py-2 text-sm text-neutral-800 hover:bg-neutral-50"
            >
              Visit website
              <Icon d={ICONS.external} className="h-3.5 w-3.5 text-neutral-500" />
            </a>
            <button
              type="button"
              aria-label="Copy website link"
              onClick={() => navigator.clipboard.writeText(lead.website!)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-500 hover:bg-neutral-50"
            >
              <Icon d={ICONS.copy} className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div>No website</div>
        )}
      </div>
      <div className="col-span-2">
        <div className={LABEL}>Rating</div>
        <div>
          {lead.rating != null ? `★ ${lead.rating}` : 'No rating'}
          {lead.review_count > 0 && <span className="text-neutral-500"> · {lead.review_count} reviews</span>}
        </div>
      </div>
      <div className="col-span-2">
        <div className={LABEL}>Status</div>
        <div className="flex flex-wrap gap-2.5">
          {STATUS_ORDER.map((status) => {
            const style = STATUS_STYLE[status];
            const selected = status === current;
            return (
              <span
                key={status}
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm ${
                  selected ? 'border-transparent' : 'border-neutral-200 bg-white text-neutral-700'
                }`}
                style={selected ? { backgroundColor: `${style.dot}1a`, color: style.dot } : undefined}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: style.dot }} />
                {style.label}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
