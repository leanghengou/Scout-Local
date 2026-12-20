'use client';
import SaveButton from '../../SaveButton';
import { getBadgeClasses } from '../../scoreBadge';
import { scoreLead } from '@/lib/scoreLead';

// Shape returned by GET /api/history (contact_logs joined to user_leads and businesses).
export type ContactLog = {
  id: string;
  method: string;
  outcome: string | null;
  notes: string | null;
  contacted_at: string;
  user_lead: {
    id: string;
    status: string;
    follow_up_date: string | null;
    business: {
      id: string;
      google_place_id: string;
      name: string;
      address: string | null;
      phone: string | null;
      website: string | null;
      rating: number | null;
      review_count: number;
    } | null;
  } | null;
};

type CallHistoryProps = {
  logs: ContactLog[];
  onSelect: (googlePlaceId: string) => void;
};

const PHONE = 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z';

function Icon({ d, className = 'h-3 w-3' }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default function CallHistory({ logs, onSelect }: CallHistoryProps) {
  if (logs.length === 0) {
    return <p className="py-4 text-center text-xs text-neutral-500">No calls logged yet.</p>;
  }

  return (
    <>
      {logs.map((log) => {
        const business = log.user_lead?.business;
        const score = business ? scoreLead(business) : 0;

        const date = new Date(log.contacted_at);
        const tags = [
          date.toLocaleDateString(),
          date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        ];

        return (
          <div
            key={log.id}
            onClick={() => business && onSelect(business.google_place_id)}
            className="flex cursor-pointer items-center gap-3 rounded-lg border border-transparent px-3 py-3 transition-colors hover:bg-neutral-50"
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-sm font-semibold ${getBadgeClasses(score)}`}
            >
              {score}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-1.5">
                <span className="truncate text-[15px] font-semibold">{business?.name ?? 'Unknown business'}</span>
                <span className="inline-flex shrink-0 items-center gap-1.5 px-2 py-0.5 text-xs capitalize text-[#1D4ED8]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" />
                  {log.method}
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <span key={tag} className="rounded bg-neutral-100 px-2 py-0.5 text-xs capitalize text-neutral-600">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#E8F0FE] text-[#1D4ED8]">
              <Icon d={PHONE} className="h-4 w-4" />
            </div>

            <SaveButton leadId={business?.id} />
          </div>
        );
      })}
    </>
  );
}
