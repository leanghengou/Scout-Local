import type { Lead } from '../LeadMap';

const STATUS_LABELS: Record<string, string> = {
  not_contacted: 'Not contacted',
  called: 'Called',
};

// Website, rating and status grid.
export default function LeadFacts({ lead }: { lead: Lead }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-neutral-200 p-4 text-xs">
      <div className="col-span-2 min-w-0">
        <div className="text-[10px] uppercase tracking-wide text-neutral-500">Website</div>
        {lead.website ? (
          <a
            href={lead.website}
            target="_blank"
            rel="noopener noreferrer"
            className="block truncate text-[#1D4ED8] hover:underline"
          >
            {lead.website}
          </a>
        ) : (
          <div>No website</div>
        )}
      </div>
      <div>
        <div className="text-[10px] uppercase tracking-wide text-neutral-500">Rating</div>
        <div>
          {lead.rating != null ? `★ ${lead.rating}` : 'No rating'}
          {lead.review_count > 0 && <span className="text-neutral-500"> · {lead.review_count} reviews</span>}
        </div>
      </div>
      <div>
        <div className="text-[10px] uppercase tracking-wide text-neutral-500">Status</div>
        <div>{STATUS_LABELS[lead.status ?? 'not_contacted'] ?? 'Not contacted'}</div>
      </div>
    </div>
  );
}
