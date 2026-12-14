import type { Lead } from '../LeadMap/types';
import Icon from './Icon';
import { ICONS } from './icons';

// Link that opens the lead in Google Maps.
export default function StoreCardFooter({ lead }: { lead: Lead }) {
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lead.name)}&query_place_id=${lead.google_place_id}`;

  return (
    <div className="mt-4 flex items-center">
      <a
        href={mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1 text-xs text-neutral-700 underline underline-offset-2 hover:text-neutral-900"
      >
        Open in Google Maps
        <Icon d={ICONS.external} className="h-3 w-3" />
      </a>
    </div>
  );
}
