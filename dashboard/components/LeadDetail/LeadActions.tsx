import type { Lead } from '../LeadMap';

// Call and Google Maps buttons.
export default function LeadActions({ lead }: { lead: Lead }) {
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lead.name} ${lead.address}`)}`;

  return (
    <div className="flex gap-2 p-4">
      {lead.phone ? (
        <a
          href={`tel:${lead.phone}`}
          className="flex flex-1 items-center justify-center rounded-md bg-neutral-900 px-3 py-2 text-xs font-medium text-white hover:bg-neutral-800"
        >
          Call {lead.phone}
        </a>
      ) : (
        <button
          type="button"
          disabled
          className="flex flex-1 items-center justify-center rounded-md bg-neutral-200 px-3 py-2 text-xs font-medium text-neutral-500"
        >
          No phone
        </button>
      )}
      <a
        href={mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center rounded-md border border-neutral-200 px-3 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50"
      >
        Google Maps
      </a>
    </div>
  );
}
