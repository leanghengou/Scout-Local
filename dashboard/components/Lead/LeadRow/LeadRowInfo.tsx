import type { Lead } from '@/components/LeadMap/types';
import StatusPill from './StatusPill';

// Lead name, status pill, and the small tags (review count, rating, no website).
export default function LeadRowInfo({ lead }: { lead: Lead }) {
  const tags = [
    !lead.website && 'No website',
    lead.review_count > 0 && `${lead.review_count} reviews`,
    lead.rating != null && `${lead.rating} rating`,
  ].filter(Boolean) as string[];

  return (
    <div className="min-w-0 flex-1">
      <div className="flex min-w-0 items-center gap-1.5">
        <span className="truncate text-[13px] font-semibold">{lead.name}</span>
        {lead.status && <StatusPill status={lead.status} />}
      </div>
      {tags.length > 0 && (
        <div className="mt-1 flex flex-wrap gap-1">
          {tags.map((tag) => (
            <span key={tag} className="rounded bg-neutral-100 px-1.5 py-px text-[10px] text-neutral-600">
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
