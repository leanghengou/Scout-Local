// Types and text constants for the contact log page.

import type { CallOutcome } from '@/app/action/callLog';

export type Outcome = 'Interested' | 'Called' | 'Not interested' | 'Closed' | 'Not contacted';

export type CallEntry = {
  id: string;
  date: string; // e.g. "Sat, Dec 5"
  time: string; // e.g. "10:20 am"
  method: string; // 'call' | 'email' | 'visit'
  title: string;
  outcome: Outcome;
  note: string;
};

export type Business = {
  id: string;
  name: string;
  initials: string;
  address: string;
  phone: string;
  score: number;
  outcome: Outcome;
  lastContact: string; // shown in the list, e.g. "Dec 12"
  callCount: number;
  leadId: string | null; // user_leads.id, used to load this business's call thread
};

// Title shown on each call for the outcome picked in the call popup.
export const CALL_OUTCOME_TITLES: Record<CallOutcome, string> = {
  no_answer: 'No answer',
  left_voicemail: 'Left voicemail',
  call_back_later: 'Call back later',
  interested: 'Spoke — interested',
  not_interested: 'Not interested',
  closed_deal: 'Closed',
};

export const CONTACT_LOG_TEXT = {
  pageTitle: 'Contact log',
  leadParam: 'lead', // URL query key holding the selected business's user_leads.id
  loading: 'Loading businesses…',
  loadError: 'Could not load the contact log.',
  noBusinesses: 'No businesses yet.',
  unknownCall: 'Call',
  emailTitle: 'Email',
  gmailTitle: 'Email leads from your own inbox',
  gmailDescription: 'Connect your Google account. Emails go out from your address and replies land here.',
  gmailButton: 'Connect Gmail',
  sentLabel: (time: string) => `Sent · ${time}`,
  filterLabel: 'Filter businesses',
  filterPlaceholder: 'Filter businesses',
  noFilterMatches: 'No businesses match your filter.',
  noCalls: 'No calls logged yet.',
  callButtonLabel: 'Call',
  logCall: '+ Log call',
  callCount: (count: number) => {
    if (count === 0) return '0 calls';
    return count === 1 ? '1 call' : `${count} calls`;
  },
  callTimeLabel: (time: string) => `Call · ${time}`,
} as const;
