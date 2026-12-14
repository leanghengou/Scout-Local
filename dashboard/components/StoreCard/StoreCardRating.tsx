import type { Lead } from '../LeadMap/types';
import Icon from './Icon';
import { ICONS } from './icons';

// Star rating and review count. Renders nothing when the lead has no rating.
export default function StoreCardRating({ lead }: { lead: Lead }) {
  if (lead.rating == null) return null;

  return (
    <div className="mt-4 flex items-center gap-1.5 text-sm">
      <Icon d={ICONS.star} className="h-3.5 w-3.5 text-neutral-900" />
      <span className="font-semibold">{lead.rating.toFixed(1)}</span>
      <span className="text-neutral-500">({lead.review_count} reviews)</span>
    </div>
  );
}
