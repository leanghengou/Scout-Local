export type Mode = 'leads' | 'follow-ups' | 'history' | 'saved';

const MODES: { key: Mode; label: string }[] = [
  { key: 'leads', label: 'Leads' },
  { key: 'follow-ups', label: 'Follow-ups' },
  { key: 'history', label: 'History' },
];

const BOOKMARK = 'M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z';

type LeadTableHeaderProps = {
  mode: Mode;
  onModeChange: (tab: { key: Mode }) => void;
  countFor: (mode: Mode) => number;
  onSavedClick: () => void;
};

// Mode toggle + "Saved" button. The table body lives in LeadTable.
export default function LeadTableHeader({ mode, onModeChange, countFor, onSavedClick }: LeadTableHeaderProps) {
  const savedActive = mode === 'saved';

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
        onClick={onSavedClick}
        aria-pressed={savedActive}
        className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
          savedActive ? 'bg-[#0F766E] text-white' : 'bg-[#E9F5F3] text-[#0F766E] hover:bg-[#D6EFEA]'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-3 w-3"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d={BOOKMARK} />
        </svg>
        Saved
        <span className="text-[10px] opacity-80">{countFor('saved')}</span>
      </button>
    </div>
  );
}
