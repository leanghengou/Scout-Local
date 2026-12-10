export type Mode = 'leads' | 'follow-ups' | 'history';

const MODES: { key: Mode; label: string }[] = [
  { key: 'leads', label: 'Leads' },
  { key: 'follow-ups', label: 'Follow-ups' },
  { key: 'history', label: 'History' },
];

function Icon({ d, className = 'h-3 w-3' }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const ARROW = 'M5 12h14M13 6l6 6-6 6';

type LeadTableHeaderProps = {
  mode: Mode;
  onModeChange: (tab: { key: Mode }) => void;
  countFor: (mode: Mode) => number;
};

// Mode toggle + "View all" link. The table body lives in LeadTable.
export default function LeadTableHeader({ mode, onModeChange, countFor }: LeadTableHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-2 px-3 pt-3 pb-2">
      <div role="tablist" aria-label="Table mode" className="inline-flex rounded-lg bg-neutral-100 p-0.5">
        {MODES.map((m) => {
          const active = mode === m.key;
          return (
            <button
              key={m.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onModeChange(m)}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                active ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-700'
              }`}
            >
              {m.label}
              <span className={`text-[10px] ${active ? 'text-neutral-500' : 'text-neutral-400'}`}>
                {countFor(m.key)}
              </span>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        className="flex items-center gap-1 text-xs text-neutral-900 underline underline-offset-2 hover:text-neutral-600"
      >
        View all {countFor(mode)}
        <Icon d={ARROW} />
      </button>
    </div>
  );
}
