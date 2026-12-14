'use client';
import { useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { Lead } from '@/components/LeadMap/types';
import LeadRows from '../LeadRow/LeadRows';
import FollowUpRows from './tabs/FollowUpRows';
import SaveTab from './tabs/SaveTab';
import CallHistory, { type ContactLog } from './tabs/CallHistory';
import LeadTableHeader, { type Mode } from './LeadTableHeader';
import { useSavedLeads } from './SavedLeadsProvider';
import { callHistory } from '@/app/action/callHistory';
import { followUps, type FollowUpLead } from '@/app/action/followUps';

type LeadTableProps = {
  leads: Lead[];
};

export default function LeadTable({ leads }: LeadTableProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { savedItems, loadSaved } = useSavedLeads();

  const [mode, setMode] = useState<Mode>('leads');
  const [history, setHistory] = useState<ContactLog[]>([]);
  const [followUpItems, setFollowUpItems] = useState<FollowUpLead[]>([]);

  // URL state, so refresh and back keep it:
  // ?business=<id> selects a lead for the map and the list highlight.
  const selectedId = searchParams.get('business');

  const selectLead = (id: string | null) => {
    router.push(id ? `${pathname}?business=${encodeURIComponent(id)}` : pathname, { scroll: false });
  };

  // Load follow-ups and call history up front so the counts are right before the tabs open.
  useEffect(() => {
    followUps().then(setFollowUpItems).catch(console.error);
    callHistory().then(setHistory).catch(console.error);
  }, []);

  const openSaved = () => {
    setMode('saved');
    loadSaved();
  };

  const counts: Record<Mode, number> = {
    leads: leads.length,
    'follow-ups': followUpItems.length,
    history: history.length,
    saved: savedItems.length,
  };

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white font-sans text-neutral-900">
      <LeadTableHeader
        mode={mode}
        onModeChange={(tab) => setMode(tab.key)}
        countFor={(m) => counts[m]}
        onSavedClick={openSaved}
      />

      <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-2 pb-2">
        {mode === 'leads' && <LeadRows leads={leads} selectedId={selectedId} onSelect={selectLead} />}
        {mode === 'follow-ups' && <FollowUpRows items={followUpItems} onSelect={selectLead} />}
        {mode === 'history' && <CallHistory logs={history} onSelect={selectLead} />}
        {mode === 'saved' && <SaveTab items={savedItems} onSelect={selectLead} />}
      </div>
    </section>
  );
}
