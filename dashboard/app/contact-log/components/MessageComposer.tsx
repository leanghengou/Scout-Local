'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {sendEmail} from "@/app/action/sendEmail"
import SendStatus, { type SendState } from "./SendStatus"

type MessageComposerProps = {
  subject: string;
  leadId: string;
  // The connected Gmail address, shown as the sender. Omit to hide the From part.
  fromEmail?: string;
  // Called when the composer opens, so the parent can scroll the thread to the newest message.
  onOpen?: () => void;
};

// Open/close animation for the composer panels: height 0 <-> auto, fade in/out.
const PANEL_TRANSITION = { duration: 0.25, ease: 'easeOut' } as const;
const PANEL_MOTION = {
  initial: { height: 0, opacity: 0 },
  animate: { height: 'auto', opacity: 1 },
  exit: { height: 0, opacity: 0 },
  transition: PANEL_TRANSITION,
};

// Quick replies fill the message box only; they don't send anything.
const QUICK_REPLIES = [
  { label: 'Thanks for your time', text: 'Thanks for your time today. Let me know if you have any questions.' },
  { label: 'Send examples', text: 'Here are the examples we talked about. Let me know what you think.' },
  { label: 'Pricing', text: 'Here is a quick overview of our pricing. Happy to walk through it on a call.' },
];

// Small chevron used for the expand (up) and collapse (down) buttons.
function Chevron({ up = false }: { up?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d={up ? 'M18 15l-6-6-6 6' : 'M6 9l6 6 6-6'} />
    </svg>
  );
}

// Email compose box. Starts collapsed to a small bar; expands to the full composer.
export default function MessageComposer({ subject, leadId, fromEmail, onOpen }: MessageComposerProps) {
  const [messageForm, setMessageForm] = useState({
    to: "", subject: "", message: ""
  })
  const [status, setStatus] = useState<SendState>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [expanded, setExpanded] = useState(false);

  // Prefill the subject from the prop whenever the lead (or its subject) changes,
  // and collapse back to the small bar for the new lead.
  // Done during render so the form is correct on the first paint after a lead switch.
  const [prefilledFor, setPrefilledFor] = useState({ leadId, subject });
  if (prefilledFor.leadId !== leadId || prefilledFor.subject !== subject) {
    setPrefilledFor({ leadId, subject });
    setMessageForm((form) => ({ ...form, subject }));
    setExpanded(false);
  }

  const canSend = messageForm.message.trim() !== '' && status !== 'sending';

  const handleSendFunction = async ()=>{
    if (status === 'sending') return;
    setStatus('sending');
    setErrorMessage('');
try{
  await sendEmail({...messageForm, lead_id:leadId});
  setMessageForm({...messageForm, message: ""})
  setStatus('sent');
} catch (err){
   console.error(err);
   setErrorMessage(err instanceof Error ? err.message : 'Message could not be sent.');
   setStatus('error');
}
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
  setMessageForm({ ...messageForm, [e.target.name]: e.target.value });
    console.log(messageForm)
};

  // Enter sends; Shift + Enter keeps the default new line.
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (canSend) handleSendFunction();
    }
  };

  const applyQuickReply = (text: string) => {
    setMessageForm((form) => ({ ...form, message: text }));
  };

  // Only one view is mounted at a time; mode="wait" runs the exit before the enter,
  // so the two never sit on top of each other. The root is shrink-0 so the parent
  // thread pane gives the space to the message list instead.
  return (
    <div className="shrink-0 bg-neutral-100 px-6 pb-4">
      <AnimatePresence initial={false}>
        {expanded ? (
          <motion.div key="expanded" {...PANEL_MOTION} className="overflow-hidden px-1 pb-1">
          <div className="rounded-xl bg-white px-3 pb-3 shadow-sm">
      <div className="mb-2 flex items-start gap-2 pt-3">
        <div className="flex flex-1 flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-neutral-500">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F2F0] px-2 py-0.5 text-[10px] font-medium text-[#1f7a72]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#1f7a72]" aria-hidden="true" />
            Gmail connected
          </span>
          {fromEmail && (
            <>
              <span>From <span className="font-medium text-neutral-700">{fromEmail}</span></span>
              <span aria-hidden="true">→</span>
            </>
          )}
          <span>To</span>
          <input
            type="email"
            name="to"
            value={messageForm.to}
            onChange={handleChange}
            placeholder="Recipient email"
            aria-label="To"
            className="min-w-48 flex-1 bg-transparent font-medium text-neutral-800 placeholder:font-normal placeholder:text-neutral-400 focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => setExpanded(false)}
          aria-expanded={true}
          aria-label="Collapse email composer"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-neutral-200 text-neutral-600 hover:bg-[#111] hover:text-white"
        >
          <Chevron />
        </button>
      </div>

      <div className="mb-2 flex flex-wrap gap-1.5">
        {QUICK_REPLIES.map((reply) => (
          <button
            key={reply.label}
            type="button"
            onClick={() => applyQuickReply(reply.text)}
            className="rounded-full border border-neutral-200 bg-white px-2.5 py-1 text-[11px] text-neutral-600 hover:bg-neutral-50"
          >
            {reply.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-[#1f7a72]/40 bg-white px-4 py-3">
        <input
          type="text"
          name="subject"
          value={messageForm.subject}
          onChange={handleChange}
          placeholder="Subject"
          aria-label="Subject"
          className="w-full bg-transparent text-[13.2px] font-semibold text-neutral-900 placeholder:font-normal placeholder:text-neutral-400 focus:outline-none"
        />
        <div className="mt-2 h-px bg-neutral-200" aria-hidden="true" />
        <textarea
          value={messageForm.message}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          rows={4}
          name="message"
          aria-label="Message"
          placeholder="Write a message…"
          className="mt-2 w-full resize-none bg-transparent text-xs leading-relaxed text-neutral-800 placeholder:text-neutral-400 focus:outline-none"
        />
        <div className="mt-2 flex items-center justify-end gap-3">
          <button type="button" aria-label="Attach file" className="text-neutral-400 hover:text-neutral-700">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="M21.4 11.1 12.2 20.3a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5" />
            </svg>
          </button>
          <button
            onClick={handleSendFunction}
            type="button"
            disabled={!canSend}
            className="flex h-8 items-center gap-1.5 rounded-lg bg-[#111] px-3 text-xs font-medium text-white hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-400 disabled:hover:bg-neutral-200"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5"
            >
              <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" />
            </svg>
            Send
          </button>
        </div>
      </div>
      <div className="mx-auto mt-2 h-px w-16 bg-neutral-200" aria-hidden="true" />
      {status !== 'idle' && <SendStatus status={status} errorMessage={errorMessage} />}
      <p className="mt-1 text-[10px] text-neutral-400">Enter to send · Shift + Enter for a new line</p>
          </div>
          </motion.div>
        ) : (
          <motion.div key="collapsed" {...PANEL_MOTION} className="overflow-hidden">
            <button
              type="button"
              onClick={() => {
                setExpanded(true);
                onOpen?.();
              }}
              aria-expanded={false}
              aria-label="Write an email"
              className="flex w-full items-center justify-between rounded-xl border border-[#1f7a72]/40 bg-white px-4 py-3 text-left text-[13.2px] text-neutral-400 hover:bg-neutral-50"
            >
              <span>Write an email…</span>
              <Chevron up />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
