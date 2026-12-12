'use client';
import { useEffect, useRef, useState } from 'react';
import type { Lead } from '../LeadMap';
import { businessDetailPopUp } from '@/app/action/businessDetailPopUp';
import LeadActions from './LeadActions';
import LeadFacts from './LeadFacts';
import ScoreReasons from './ScoreReasons';
import LeadHeader from './LeadHeader';
import './LeadDetail.css';

// Must match the close animation length in LeadDetail.css.
const CLOSE_MS = 500;

type LeadDetailProps = {
  lead: Lead;
  onClose: () => void;
};

// Side panel with the details of one lead. Opened from a lead row; the parent owns open/close state.
export default function LeadDetail({ lead, onClose }: LeadDetailProps) {
  const { data, error } = businessDetailPopUp(lead.business_id);
  const [closing, setClosing] = useState(false);

  // Keep the latest onClose so the timer below doesn't restart on every render.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Start the close animation; the parent removes the panel when it finishes.
  const close = () => setClosing(true);

  useEffect(() => {
    if (!closing) return;
    const timer = setTimeout(() => onCloseRef.current(), CLOSE_MS);
    return () => clearTimeout(timer);
  }, [closing]);

  // Close on Escape.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setClosing(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-black/10 ${closing ? 'lead-detail-fade-out' : 'lead-detail-fade'}`}
        onClick={close}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`${lead.name} details`}
        className={`fixed inset-y-0 right-0 z-50 flex w-90 max-w-full flex-col overflow-y-auto border-l border-neutral-200 bg-white font-sans text-neutral-900 shadow-xl ${
          closing ? 'lead-detail-slide-out' : 'lead-detail-slide'
        }`}
      >
        <LeadHeader lead={lead} onClose={close} />
        <LeadActions lead={lead} />
        <LeadFacts lead={lead} />
        <ScoreReasons lead={lead} />
      </aside>
    </>
  );
}
