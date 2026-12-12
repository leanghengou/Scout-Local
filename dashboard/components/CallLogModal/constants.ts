import type { CallOutcome, CallStatus } from '../../app/action/callLog';

export type OutcomeOption = {
  value: CallOutcome;
  label: string;
  // The lead status this outcome saves as.
  status: CallStatus;
};

export const OUTCOMES: OutcomeOption[] = [
  { value: 'no_answer', label: 'No answer', status: 'called' },
  { value: 'left_voicemail', label: 'Left voicemail', status: 'called' },
  { value: 'call_back_later', label: 'Call back later', status: 'called' },
  { value: 'interested', label: 'Interested', status: 'interested' },
  { value: 'not_interested', label: 'Not interested', status: 'not_interested' },
  { value: 'closed_deal', label: 'Closed the deal', status: 'closed' },
];

export type FollowUpChoice = 'none' | 'tomorrow' | 'next_week' | 'pick';

export const FOLLOW_UP_OPTIONS: { value: FollowUpChoice; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'tomorrow', label: 'Tomorrow' },
  { value: 'next_week', label: 'Next week' },
  { value: 'pick', label: 'Pick a date' },
];
