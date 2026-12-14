'use client';
import { useState, type AnimationEvent } from 'react';
import type { Lead } from '../LeadMap/types';
import LeadActions from './LeadActions';
import LeadFacts from './LeadFacts';
import LeadHeader from './LeadHeader';
import './LeadDetail.css';

type LeadDetailProps = {
  lead: Lead;
  onClose: () => void;
};

// Side panel with the details of one lead. Opened from a lead row; the parent owns open/close state.
export default function LeadDetail({ lead, onClose }: LeadDetailProps) {
  const [closing, setClosing] = useState(false);

  // Start the close animation. With reduced motion there is no animation to wait for, so close now.
  const close = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) onClose();
    else setClosing(true);
  };

  // Only the panel's own slide-out finishing should remove it.
  const handleAnimationEnd = (e: AnimationEvent<HTMLElement>) => {
    if (closing && e.target === e.currentTarget) onClose();
  };

  return (
    <>
      <div
        className={`absolute inset-0 z-1100 bg-black/10 ${closing ? 'lead-detail-fade-out' : 'lead-detail-fade'}`}
        onClick={close}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`${lead.name} details`}
        tabIndex={-1}
        autoFocus
        onAnimationEnd={handleAnimationEnd}
        className={`absolute inset-y-2 right-2 z-1200 flex w-90 max-w-full flex-col overflow-y-auto rounded-2xl border border-neutral-200 bg-white font-sans text-neutral-900 shadow-xl outline-none ${
          closing ? 'lead-detail-slide-out' : 'lead-detail-slide'
        }`}
      >
        <div
          className="relative m-2 overflow-hidden rounded-xl bg-neutral-200 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: 'url(/detail-header-bg.svg)' }}
        >
          <div className="absolute inset-0 bg-neutral-900/60" aria-hidden="true" />
          <div className="relative">
            <LeadHeader lead={lead} onClose={close} />
            <LeadActions lead={lead} />
          </div>
        </div>
        <LeadFacts lead={lead} />
      </aside>
    </>
  );
}
