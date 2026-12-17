'use client';

import { useEffect, useState } from 'react';

export type SendState = 'idle' | 'sending' | 'sent' | 'error';

type SendStatusProps = {
  status: SendState;
  errorMessage?: string;
};

const SENT_VISIBLE_MS = 2000;

// Status line under the message box. Sent shows a small teal pill that fades out
// after two seconds; errors show the message in a soft red pill.
export default function SendStatus({ status, errorMessage }: SendStatusProps) {
  return (
    <div role="status" aria-live="polite" className="mt-1.5 flex h-5 items-center text-[11px]">
      {status === 'sending' && <span className="text-neutral-500">Sending…</span>}
      {status === 'sent' && <SentPill />}
      {status === 'error' && (
        <span className="rounded-full bg-[#FDF2F2] px-2 py-0.5 text-[#B91C1C]">
          {errorMessage || 'Message could not be sent.'}
        </span>
      )}
    </div>
  );
}

// Mounted fresh each time the status becomes "sent", so its entrance and
// fade-out timing restart on every send.
function SentPill() {
  const [entered, setEntered] = useState(false);
  const [faded, setFaded] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setEntered(true));
    const timer = setTimeout(() => setFaded(true), SENT_VISIBLE_MS);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, []);

  const visible = entered && !faded;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-[#E6F2F0] px-2 py-0.5 text-[#1f7a72] transition-all duration-500 ease-out ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-3 w-3"
        aria-hidden="true"
      >
        <path d="M20 6 9 17l-5-5" />
      </svg>
      Sent
    </span>
  );
}
