'use client';
import { useEffect, useState } from 'react';
import type { Lead } from './LeadMap';
import LeadRows from './LeadRows';
import FollowUpRows from './FollowUpRows';
import SaveTab from './SaveTab';
import LeadTableHeader, { type Mode } from './LeadTableHeader';
import { callHistory } from '@/app/action/callHistory';
import { followUps, type FollowUpLead } from '@/app/action/followUps';
import { getSaveLead } from '@/app/action/getSaveLead';
import CallHistory, { type ContactLog } from './CallHistory';

type LeadTableProps = {
  leads: Lead[];
};

export default function LeadTable({ leads }: LeadTableProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>('leads');
  const [history, setHistory] = useState<ContactLog[]>([]);
  const [followUpItems, setFollowUpItems] = useState<FollowUpLead[]>([]);
  const [savedItems, setSavedItems] = useState<Lead[]>([]);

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

  // Highest-scoring leads first.
  const ranked = [...leads].sort((a, b) => b.lead_score - a.lead_score);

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
          <LeadRows leads={ranked} selectedId={selectedId} onSelect={setSelectedId} />
        </div>
      )}

      {/* Follow-up rows */}
      {mode === 'follow-ups' && (
        <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-2 pb-2">
          <FollowUpRows items={followUpItems} />
        </div>
      )}

      {/* History rows */}
      {mode === 'history' && (
        <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-2 pb-2">
          <CallHistory logs={history} />
        </div>
      )}

      {/* Saved leads */}
      {mode === 'saved' && (
        <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-2 pb-2">
          <SaveTab items={savedItems} />
        </div>
      )}
    </section>
  );
}
