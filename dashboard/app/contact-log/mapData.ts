import type { CallOutcome } from '@/app/action/callLog';
import type { ContactThread } from '@/app/action/contactBox';
import type { ThreadLog } from '@/app/action/contactMessageDetail';
import type { Business, CallEntry, Outcome } from './constants';
import { CALL_OUTCOME_TITLES, CONTACT_LOG_TEXT } from './constants';

// Lead status (user_leads.status) -> the label shown on the business.
const LEAD_STATUS_TO_OUTCOME: Record<string, Outcome> = {
  not_contacted: 'Not contacted',
  called: 'Called',
  interested: 'Interested',
  not_interested: 'Not interested',
  closed: 'Closed',
};

// What the call was (call popup outcome) -> the tag shown on the call.
const CALL_OUTCOME_TO_TAG: Record<CallOutcome, Outcome> = {
  no_answer: 'Called',
  left_voicemail: 'Called',
  call_back_later: 'Called',
  interested: 'Interested',
  not_interested: 'Not interested',
  closed_deal: 'Closed',
};

function formatDay(iso: string) {
  // e.g. "Sat, Dec 5"
  return new Date(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function formatTime(iso: string) {
  // e.g. "10:20 am"
  return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase();
}

function formatShortDate(iso: string) {
  // e.g. "Dec 12"
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}

function toCallEntry(call: {
  id: string;
  at: string;
  method: string;
  outcome: string | null;
  notes: string | null;
}): CallEntry {
  const outcome = (call.outcome ?? '') as CallOutcome;
  return {
    id: call.id,
    date: formatDay(call.at),
    time: formatTime(call.at),
    method: call.method,
    title:
      call.method === 'email'
        ? CONTACT_LOG_TEXT.emailTitle
        : (CALL_OUTCOME_TITLES[outcome] ?? CONTACT_LOG_TEXT.unknownCall),
    outcome: CALL_OUTCOME_TO_TAG[outcome] ?? 'Called',
    note: call.notes ?? '',
  };
}

// One row of a business's call thread (GET /api/contact-box/:userLeadId) -> a call on screen.
export function threadLogToCallEntry(log: ThreadLog): CallEntry {
  return toCallEntry({
    id: log.log_id,
    at: log.contact_date,
    method: log.method,
    outcome: log.outcome,
    notes: log.notes,
  });
}

// Maps the contact_threads rows (/api/contact-box, already sorted in SQL) to the list the page shows.
export function buildBusinesses(threads: ContactThread[]): Business[] {
  return threads.map((thread) => ({
    id: thread.lead_id,
    name: thread.business_name,
    initials: initialsOf(thread.business_name),
    address: '', // not in the contact_threads view yet
    phone: '', // not in the contact_threads view yet
    score: 0, // not in the contact_threads view yet
    outcome: LEAD_STATUS_TO_OUTCOME[thread.status] ?? 'Not contacted',
    lastContact: thread.last_update ? formatShortDate(thread.last_update) : '—',
    callCount: thread.contact_num,
    leadId: thread.lead_id,
  }));
}
