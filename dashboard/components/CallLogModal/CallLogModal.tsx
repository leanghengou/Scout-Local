'use client';
import { useEffect, useState, type AnimationEvent } from 'react';
import { createPortal } from 'react-dom';
import type { Lead, LeadStatus } from '../LeadMap/types';
import { callLog, type CallOutcome } from '../../app/action/callLog';
import { OUTCOMES, type FollowUpChoice } from './constants';
import { followUpDate } from './followUp';
import Icon from '../StoreCard/Icon';
import { ICONS } from '../StoreCard/icons';
import CallLogHeader from './CallLogHeader';
import PhoneCard from './PhoneCard';
import OutcomeSelect from './OutcomeSelect';
import NoteField from './NoteField';
import FollowUpPicker from './FollowUpPicker';
import CallLogFooter from './CallLogFooter';
import './custom.css';
import {callReportSubmit} from '../../app/action/callReportSubmit';
import { saveLead } from '../../app/action/saveLead';
import { useSavedLeads } from '../Lead/LeadTable/SavedLeadsProvider';

type CallLogModalProps = {
  lead: Lead;
  onClose: () => void;
  // Called after a call is logged, so the map can gray the lead out.
  onCalled: (businessId: string, status: LeadStatus) => void;
};

// Popup for logging one call. Rendered in a portal so the Leaflet popup's overflow and
// transforms don't clip it. Closing plays the exit animation first, then calls onClose.
export default function CallLogModal({ lead, onClose, onCalled }: CallLogModalProps) {
  const [outcome, setOutcome] = useState<CallOutcome | null>(null);
  const [note, setNote] = useState('');
  const [followUp, setFollowUp] = useState<FollowUpChoice>('none');
  const [pickedDate, setPickedDate] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [closing, setClosing] = useState(false);
  // Starts from the saved state on the lead, and turns on once Save succeeds.
  const [saved, setSaved] = useState(Boolean(lead.saved));
  const { loadSaved } = useSavedLeads();

  // Start the exit animation; onClose runs when it finishes (see handleAnimationEnd).
  function requestClose() {
    if (saving) return;
    setClosing(true);
  }

  // Escape closes the popup, like the close button.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && !saving) setClosing(true);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [saving]);

  // Only the dialog's own exit animation finishing should unmount the popup.
  function handleAnimationEnd(e: AnimationEvent<HTMLDivElement>) {
    if (closing && e.target === e.currentTarget) onClose();
  }

  async function handleSave() {
    if (!outcome) return;
    const selected = OUTCOMES.find((o) => o.value === outcome);
    if (!selected) return;

    setSaving(true);
    setError(null);
    try {

      await callReportSubmit({ 
        business_id: lead.business_id, 
        outcome, note,
        followUp: followUpDate(followUp, pickedDate) ?? '',
        pickedDate: ''
      
      })
      onCalled(lead.business_id, selected.status);
      setSaving(false);
      setClosing(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not log the call');
      setSaving(false);
    }
  }

  // Save only the lead to the Saved list. No call is logged.
  async function handleSaveLead() {
    setSaving(true);
    setError(null);
    try {
      await saveLead(lead.business_id, true);
      loadSaved();
      setSaved(true);
      setSaving(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the lead');
      setSaving(false);
    }
  }

  const state = closing ? 'closing' : 'open';

  return createPortal(
    <div
      className="call-log-backdrop fixed inset-0 z-2000 flex items-center justify-center bg-black/40 p-4"
      data-state={state}
      onClick={requestClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="call-log-title"
        data-state={state}
        onAnimationEnd={handleAnimationEnd}
        className="call-log-dialog relative flex max-h-[90vh] w-160 max-w-full flex-col overflow-hidden rounded-2xl bg-white font-sans text-neutral-900 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="overflow-y-auto p-4">
          <button
            type="button"
            onClick={requestClose}
            aria-label="Close"
            disabled={saving}
            className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600 transition-colors hover:bg-neutral-200 disabled:opacity-50"
          >
            <Icon d={ICONS.close} className="h-3.5 w-3.5" />
          </button>

          <PhoneCard phone={lead.phone ? lead.phone : undefined}>
            <CallLogHeader lead={lead} />
          </PhoneCard>

          <OutcomeSelect value={outcome} onChange={setOutcome} disabled={saving} />

          <NoteField value={note} onChange={setNote} disabled={saving} />

          <FollowUpPicker
            choice={followUp}
            onChoiceChange={setFollowUp}
            pickedDate={pickedDate}
            onDateChange={setPickedDate}
            disabled={saving}
          />

          {error && <p className="mt-4 text-xs text-[#B42318]">{error}</p>}
        </div>

        <CallLogFooter
          saving={saving}
          saveDisabled={!outcome || saving}
          onCancel={requestClose}
          onSave={handleSave}
          onSaveLead={handleSaveLead}
          savedLead={saved}
        />
      </div>
    </div>,
    document.body
  );
}
