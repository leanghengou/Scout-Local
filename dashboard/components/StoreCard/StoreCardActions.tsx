'use client';
import { useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { Lead, LeadStatus } from '../LeadMap/types';
import Icon from './Icon';
import { ICONS } from './icons';
import CallLogModal from '../CallLogModal/CallLogModal';

// Log call (opens the call popup) and view more detail (opens the lead detail panel).
export default function StoreCardActions({ lead, onCalled }: { lead: Lead; onCalled: (businessId: string, status: LeadStatus) => void }) {
  const [callOpen, setCallOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Opens the lead detail panel on the right. Also keeps the lead selected on the map.
  function openDetail() {
    const params = new URLSearchParams(searchParams.toString());
    params.set('business', lead.google_place_id);
    params.set('detail', lead.google_place_id);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }

  return (
    <div className="mt-5 flex gap-2">
      <button
        type="button"
        onClick={() => setCallOpen(true)}
        className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-[#111] text-sm font-medium text-white transition-transform hover:bg-neutral-800 active:scale-95"
      >
        <Icon d={ICONS.phone} />
        Log call
      </button>
      <button
        type="button"
        onClick={openDetail}
        className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white text-sm font-medium text-neutral-900 transition-colors hover:bg-neutral-50"
      >
        <Icon d={ICONS.search} />
        Details
      </button>

      {callOpen && (
        <CallLogModal lead={lead} onClose={() => setCallOpen(false)} onCalled={onCalled} />
      )}
    </div>
  );
}
