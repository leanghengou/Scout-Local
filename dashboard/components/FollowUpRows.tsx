// Static placeholder rows for the layout. Replace with real follow-up data once the API is wired up.
type FollowUp = {
  id: string;
  name: string;
  score: number;
  note: string;
  when: string;
  overdue: boolean;
};

export const FOLLOW_UPS: FollowUp[] = [
  {
    id: '1',
    name: 'Électro Pro Rosemont',
    score: 55,
    note: 'Electronics · Owner asked to call back end of month',
    when: '4 days overdue',
    overdue: true,
  },
  {
    id: '2',
    name: 'Cycles Duluth',
    score: 35,
    note: 'Bike shop · Left voicemail on Nov 28',
    when: '2 days overdue',
    overdue: true,
  },
  {
    id: '3',
    name: 'Coiffure Belle Allure',
    score: 20,
    note: 'Hair salon · Sent booking examples, check in',
    when: 'Today',
    overdue: false,
  },
  {
    id: '4',
    name: 'Restaurant Chez Lina',
    score: 70,
    note: 'Restaurant · Call after the lunch rush with prices',
    when: 'Today',
    overdue: false,
  },
];

// Same score colour buckets as the lead rows.
function getBadgeClasses(score: number): string {
  if (score >= 60) return 'bg-[#FDE7E5] text-[#B42318]';
  if (score >= 30) return 'bg-[#FEEFDD] text-[#A84B06]';
  return 'bg-[#E3F4E8] text-[#1A7F37]';
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
    </svg>
  );
}

// Follow-up rows only; the surrounding panel (header, toggle, scroll area) lives in LeadTable.
export default function FollowUpRows() {
  if (FOLLOW_UPS.length === 0) {
    return <p className="py-4 text-center text-xs text-neutral-500">No follow-ups due.</p>;
  }

  return (
    <>
      {FOLLOW_UPS.map((item) => (
        <div
          key={item.id}
          className={`flex items-center gap-2.5 rounded-lg border px-2 py-2 ${
            item.overdue ? 'border-[#F9D3CF] bg-[#FDF0EE]' : 'border-transparent'
          }`}
        >
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-xs font-semibold ${getBadgeClasses(item.score)}`}
          >
            {item.score}
          </div>

          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-semibold">{item.name}</div>
            <div className="truncate text-[10px] text-neutral-500">{item.note}</div>
          </div>

          <span className={`shrink-0 text-[11px] font-medium ${item.overdue ? 'text-[#B42318]' : 'text-neutral-700'}`}>
            {item.when}
          </span>

          <button
            type="button"
            aria-label={`Call ${item.name}`}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-700 transition-colors hover:bg-neutral-50"
          >
            <PhoneIcon />
          </button>
        </div>
      ))}
    </>
  );
}
