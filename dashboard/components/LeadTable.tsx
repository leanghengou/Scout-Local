'use client';
import { useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { Lead } from './LeadMap';
import LeadRows from './LeadRows';
import FollowUpRows from './FollowUpRows';
import SaveTab from './SaveTab';
import LeadDetail from './LeadDetail/LeadDetail';
import LeadTableHeader, { type Mode } from './LeadTableHeader';
import { callHistory } from '@/app/action/callHistory';
import { followUps, type FollowUpLead } from '@/app/action/followUps';
import { getSaveLead } from '@/app/action/getSaveLead';
import CallHistory, { type ContactLog } from './CallHistory';

type LeadTableProps = {
  leads: Lead[];
};

export default function LeadTable({ leads }: LeadTableProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<Mode>('leads');
  const [history, setHistory] = useState<ContactLog[]>([]);
  const [followUpItems, setFollowUpItems] = useState<FollowUpLead[]>([]);
  const [savedItems, setSavedItems] = useState<Lead[]>([]);

  // The open lead lives in the URL (?business=<google_place_id>), so refresh and back work.
  // ?business=<id> picks the lead for the map and the list highlight.
  // ?detail=<id> opens the detail panel; only the map popup's "View more detail" sets it.
  const selectedId = searchParams.get('business');
  const detailId = searchParams.get('detail');
  const selectLead = (id: string | null) => {
    router.push(id ? `${pathname}?business=${encodeURIComponent(id)}` : pathname, { scroll: false });
  };
  const closeDetail = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete('detail');
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  // Only accept a list; anything else keeps the saved tab empty instead of crashing it.
  const loadSaved = () => {
    getSaveLead()
      .then((data) => setSavedItems(Array.isArray(data) ? data : []))
      .catch(console.error);
  };

  // Load follow-ups, call history and saved leads up front so the counts are right before they're opened.
  useEffect(() => {
    followUps().then(setFollowUpItems).catch(console.error);
    callHistory().then(setHistory).catch(console.error);
    loadSaved();
  }, []);

  // Switch the table to the clicked tab.
  const modeTab = (tab: { key: Mode }) => {
    setMode(tab.key);
  };

  // Open the saved list and refresh it.
  const openSaved = () => {
    setMode('saved');
    loadSaved();
  };

  // The server already sends leads highest score first.
  const ranked = leads;
  const detailLead = ranked.find((l) => l.google_place_id === detailId) ?? null;

  const countFor = (m: Mode) => {
    if (m === 'leads') return ranked.length;
    if (m === 'follow-ups') return followUpItems.length;
    if (m === 'history') return history.length;
    return savedItems.length;
  };

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white font-sans text-neutral-900">
      <LeadTableHeader mode={mode} onModeChange={modeTab} countFor={countFor} onSavedClick={openSaved} />

      {/* Lead rows */}
      {mode === 'leads' && (
        <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-2 pb-2">
          <LeadRows leads={ranked} selectedId={selectedId} onSelect={selectLead} />
        </div>
      )}

      {/* Follow-up rows */}
      {mode === 'follow-ups' && (
        <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-2 pb-2">
          <FollowUpRows items={followUpItems} onSelect={selectLead} />
        </div>
      )}

      {/* History rows */}
      {mode === 'history' && (
        <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-2 pb-2">
          <CallHistory logs={history} onSelect={selectLead} />
        </div>
      )}

      {/* Saved leads */}
      {mode === 'saved' && (
        <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-2 pb-2">
          <SaveTab items={savedItems} onSelect={selectLead} />
        </div>
      )}

      {/* Lead detail panel */}
      {detailLead && <LeadDetail lead={detailLead} onClose={closeDetail} />}
    </section>
  );
}
