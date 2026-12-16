'use client';

import { useState } from 'react';
import { botDraftEmail } from '@/app/action/botDraftEmail';

// Testing only: asks the AI for an email draft for the selected lead and shows it in an editable box.
// Mount it with key={leadId} so the draft resets when another business is selected.
export default function AiDraftBox({ leadId }: { leadId: string | null }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate() {
    if (!leadId) return;
    setLoading(true);
    setError(null);
    try {
      const result = await botDraftEmail({ lead_id: leadId });
      setDraft(result.draft ?? '');
      setOpen(true);
    } catch (e) {
      // botDraftEmail throws with the server's err.error text, e.g. "Daily AI limit reached, try again later."
      setOpen(false);
      setError(e instanceof Error ? e.message : 'Could not create a draft.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleGenerate}
        disabled={!leadId || loading}
        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200 px-3 text-xs font-medium text-neutral-700 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:text-neutral-400"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-5 w-5"
        >
          <rect x="4" y="8" width="16" height="12" rx="2" />
          <path d="M12 4v4M9 13h.01M15 13h.01M9 17h6" />
          <circle cx="12" cy="3" r="1" />
        </svg>
        {loading ? 'Generating…' : 'Generate draft'}
      </button>

      {error && (
        <p role="alert" className="absolute right-0 top-full mt-1 whitespace-nowrap text-[11px] text-[#B91C1C]">
          {error}
        </p>
      )}

      {open && (
        <div className="absolute right-0 top-full z-10 mt-2 w-96 space-y-2 rounded-xl border border-neutral-200 bg-white p-3 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-900">AI draft</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close draft"
              className="text-xs text-neutral-400 hover:text-neutral-700"
            >
              ✕
            </button>
          </div>

          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={8}
            aria-label="Draft email"
            className="w-full resize-y rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs leading-relaxed text-neutral-900 focus:outline-none focus:ring-2 focus:ring-[#1f7a72]/30"
          />
        </div>
      )}
    </div>
  );
}
