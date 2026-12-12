import type { Lead } from './LeadMap';
import { callLog } from "../app/action/callLog";

type StoreCardProps = {
  lead: Lead;
  onClose?: () => void;
};

// Same colour buckets as the lead score badges elsewhere in the dashboard.
function getBadgeClasses(score: number): string {
  if (score >= 60) return 'bg-[#FDE7E5] text-[#B42318]';
  if (score >= 30) return 'bg-[#FEEFDD] text-[#A84B06]';
  return 'bg-[#E3F4E8] text-[#1A7F37]';
}

function Icon({ d, className = 'h-3.5 w-3.5' }: { d: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  close: 'M18 6 6 18M6 6l12 12',
  star: 'M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6-4.9-4.6 6.6-.8z',
  phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
  calendar: 'M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM16 2v4M8 2v4M3 10h18',
  external: 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3',
};

export default function StoreCard({ lead, onClose }: StoreCardProps) {
  const talkingPoints = [
    !lead.website && 'No website',
    lead.review_count > 0 && `${lead.review_count} reviews`,
    lead.rating != null && `${lead.rating} rating`,
  ].filter(Boolean) as string[];

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lead.name)}&query_place_id=${lead.google_place_id}`;

const clickCall = (lead:{})=>{
  console.log(lead, "event")
}

  return (
    <div className="w-[300px] p-5 bg-white font-sans text-neutral-900">
      {/* Header: score, name + address, close */}
      <div className="flex items-start gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sm font-semibold ${getBadgeClasses(lead.lead_score)}`}
        >
          {lead.lead_score}
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[15px] font-semibold leading-tight">{lead.name}</div>
          <div className="mt-1 text-xs leading-snug text-neutral-500">{lead.address}</div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600 transition-colors hover:bg-neutral-200"
          >
            <Icon d={ICONS.close} className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Rating */}
      {lead.rating != null && (
        <div className="mt-4 flex items-center gap-1.5 text-sm">
          <Icon d={ICONS.star} className="h-3.5 w-3.5 text-neutral-900" />
          <span className="font-semibold">{lead.rating.toFixed(1)}</span>
          <span className="text-neutral-500">({lead.review_count} reviews)</span>
        </div>
      )}

      {/* Talking points */}
      {talkingPoints.length > 0 && (
        <div className="mt-4">
          <div className="mb-2 text-xs text-neutral-500">Talking points</div>
          <div className="flex flex-wrap gap-1.5">
            {talkingPoints.map((point) => (
              <span key={point} className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs text-neutral-700">
                {point}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="mt-5 flex gap-2">
        <button
          type="button"
          onClick={() => callLog(lead.business_id)}
          className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-[#111] text-sm font-medium text-white transition-transform hover:bg-neutral-800 active:scale-95"
        >
          <Icon d={ICONS.phone} />
          Log call
        </button>
        <button
          type="button"
          className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white text-sm font-medium text-neutral-900 transition-colors hover:bg-neutral-50"
        >
          <Icon d={ICONS.calendar} />
          Set follow-up
        </button>
      </div>

      {/* Footer */}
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
    </div>
  );
}
