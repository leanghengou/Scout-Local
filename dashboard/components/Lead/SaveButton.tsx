'use client';
import { useEffect, useState } from 'react';
import { saveLead } from '@/app/action/saveLead';
import { getLeadSaved } from '@/app/action/getSaveLead';

const BOOKMARK = 'M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z';

type SaveButtonProps = {
  leadId?: string;
  showLabel?: boolean;
};

// Save CTA for dashboard rows. Loads its lead's saved state and toggles it; clicks don't reach the parent row.
export default function SaveButton({ leadId, showLabel = false }: SaveButtonProps) {
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);

  // Load this lead's saved state from the database.
  useEffect(() => {
    if (!leadId) return;
    let cancelled = false;
    getLeadSaved(leadId)
      .then((value) => {
        if (!cancelled) setSaved(value);
      })
      .catch((err) => console.error(err));
    return () => {
      cancelled = true;
    };
  }, [leadId]);

  const saveLeadOnClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (pending) return;

    const next = !saved;
    setSaved(next);

    // Without a lead id there is nothing to save.
    if (!leadId) return;

    setPending(true);
    saveLead(leadId, next)
      .catch((err) => {
        console.error(err);
        setSaved(!next); // roll back if the request failed
      })
      .finally(() => setPending(false));
  };

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? 'Saved' : 'Save'}
      disabled={pending}
      onClick={saveLeadOnClick}
      className={`flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-md border px-2.5 transition-colors disabled:opacity-60 ${
        showLabel ? '' : 'w-8'
      } ${
        saved
          ? 'border-[#B5DCD6] bg-[#E9F5F3] text-[#0F766E]'
          : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-3 w-3"
        fill={saved ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={BOOKMARK} />
      </svg>
      {showLabel && <span className="text-xs font-medium">{saved ? 'Saved' : 'Save'}</span>}
    </button>
  );
}
