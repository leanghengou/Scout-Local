import type { CallEntry } from '../constants';
import { CONTACT_LOG_TEXT } from '../constants';
import OutcomeTag from './OutcomeTag';
import { MailIcon, PhoneIcon } from './icons';

// Groups calls by their date label, keeping the order they were given in.
function groupByDate(calls: CallEntry[]) {
  const groups: { date: string; entries: CallEntry[] }[] = [];
  for (const call of calls) {
    const last = groups[groups.length - 1];
    if (last && last.date === call.date) last.entries.push(call);
    else groups.push({ date: call.date, entries: [call] });
  }
  return groups;
}

// One call or email. Emails are shown full width with an envelope; calls sit on the right.
function CallCard({ call }: { call: CallEntry }) {
  const isEmail = call.method === 'email';
  const Icon = isEmail ? MailIcon : PhoneIcon;
  return (
    <article
      className={`rounded-xl border border-neutral-200 bg-white px-4 py-3 ${isEmail ? 'w-full' : 'ml-auto max-w-[40%]'}`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Icon className="h-3.5 w-3.5 text-neutral-400" />
          <span className="text-xs font-medium text-neutral-900">{call.title}</span>
          <OutcomeTag outcome={call.outcome} />
        </div>
        <span className="shrink-0 text-[10px] text-neutral-400">
          {isEmail ? CONTACT_LOG_TEXT.sentLabel(call.time) : CONTACT_LOG_TEXT.callTimeLabel(call.time)}
        </span>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-neutral-600">{call.note}</p>
    </article>
  );
}

// Scrollable history of calls for the selected business.
export default function CallHistory({ calls }: { calls: CallEntry[] }) {
  return (
    <div className="flex-1 space-y-4 overflow-y-auto bg-neutral-50/60 px-6 py-5">
      {calls.length === 0 && <p className="pt-10 text-center text-xs text-neutral-400">{CONTACT_LOG_TEXT.noCalls}</p>}

      {groupByDate(calls).map(({ date, entries }) => (
        <div key={date} className="space-y-3">
          <div className="flex justify-center">
            <span className="rounded-full bg-neutral-200/70 px-2.5 py-0.5 text-[10px] text-neutral-500">{date}</span>
          </div>
          {entries.map((call) => (
            <CallCard key={call.id} call={call} />
          ))}
        </div>
      ))}
    </div>
  );
}
