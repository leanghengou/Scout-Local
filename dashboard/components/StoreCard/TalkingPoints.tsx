import type { Lead } from '../LeadMap/types';

// Short facts about the lead to bring up while calling.
export function getTalkingPoints(lead: Lead): string[] {
  return [
    !lead.website && 'No website',
    lead.review_count > 0 && `${lead.review_count} reviews`,
    lead.rating != null && `${lead.rating} rating`,
  ].filter(Boolean) as string[];
}

// Talking points with a label. Renders nothing when there are none.
export default function TalkingPoints({ lead }: { lead: Lead }) {
  const points = getTalkingPoints(lead);

  if (points.length === 0) return null;

  return (
    <div className="mt-4">
      <div className="mb-2 text-xs text-neutral-500">Talking points</div>
      <div className="flex flex-wrap gap-1.5">
        {points.map((point) => (
          <span key={point} className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs text-neutral-700">
            {point}
          </span>
        ))}
      </div>
    </div>
  );
}
