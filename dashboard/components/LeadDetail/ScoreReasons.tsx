import type { Lead } from '../LeadMap';

// The reasons behind the lead's score.
export default function ScoreReasons({ lead }: { lead: Lead }) {
  const reasons = [
    !lead.website && 'No website',
    lead.review_count > 0 && `${lead.review_count} reviews`,
    lead.rating != null && `${lead.rating} rating`,
  ].filter(Boolean) as string[];

  return (
    <div className="border-t border-neutral-200 p-4">
      <div className="mb-2 text-[10px] uppercase tracking-wide text-neutral-500">Why it scores {lead.lead_score}</div>
      {reasons.length === 0 ? (
        <p className="text-xs text-neutral-500">No score details.</p>
      ) : (
        <div className="flex flex-wrap gap-1">
          {reasons.map((reason) => (
            <span key={reason} className="rounded bg-neutral-100 px-1.5 py-px text-[10px] text-neutral-600">
              {reason}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
