'use client';
import type { Lead } from '@/components/LeadMap/types';
import { getBadgeClasses } from '../../scoreBadge';
import { scoreLead } from '@/lib/scoreLead';

type SaveTabProps = {
  items: Lead[];
  onSelect: (googlePlaceId: string) => void;
};

// Saved leads only; the surrounding panel (header, toggle, scroll area) lives in LeadTable.
export default function SaveTab({ items, onSelect }: SaveTabProps) {
  if (items.length === 0) {
    return <p className="py-4 text-center text-xs text-neutral-500">No saved leads yet.</p>;
  }

  return (
    <>
      {items.map((lead) => {
        const score = scoreLead(lead);
        const tags = [
          !lead.website && 'No website',
          lead.review_count > 0 && `${lead.review_count} reviews`,
          lead.rating != null && `${lead.rating} rating`,
        ].filter(Boolean) as string[];

        return (
          <div
            key={lead.business_id}
            onClick={() => onSelect(lead.google_place_id)}
            className="flex cursor-pointer items-center gap-3 rounded-lg border border-transparent px-3 py-3 transition-colors hover:bg-neutral-50"
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-sm font-semibold ${getBadgeClasses(score)}`}
            >
              {score}
            </div>

            <div className="min-w-0 flex-1">
              <div className="truncate text-[15px] font-semibold">{lead.name}</div>
              {tags.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {tags.map((tag) => (
                    <span key={tag} className="rounded bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}
