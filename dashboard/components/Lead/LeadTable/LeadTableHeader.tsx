export type Mode = 'leads' | 'follow-ups' | 'history' | 'saved';

const MODES: { key: Mode; label: string }[] = [
  { key: 'leads', label: 'Leads' },
  { key: 'follow-ups', label: 'Follow-ups' },
  { key: 'history', label: 'History' },
  { key: 'saved', label: 'Saved' },
];

type LeadTableHeaderProps = {
  mode: Mode;
  onModeChange: (tab: { key: Mode }) => void;
  countFor: (mode: Mode) => number;
};

// Underline tabs (Leads, Follow-ups, History, Saved). The table body lives in LeadTable.
export default function LeadTableHeader({ mode, onModeChange, countFor }: LeadTableHeaderProps) {
  const activeIndex = Math.max(0, MODES.findIndex((m) => m.key === mode));

  return (
    <div role="tablist" aria-label="Table mode" className="relative flex w-full border-b border-neutral-200">
      {MODES.map((m) => {
        const active = mode === m.key;
        return (
          <button
            key={m.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onModeChange(m)}
            className={`flex flex-1 items-center justify-center gap-1.5 px-2 py-2.5 text-sm font-medium transition-colors ${
              active ? 'text-neutral-900' : 'text-neutral-500 hover:text-neutral-700'
            }`}
          >
            {m.label}
            <span
              className={`rounded-full px-1.5 text-[11px] font-semibold leading-4 ${
                active ? 'bg-[#0F766E] text-white' : 'bg-neutral-100 text-neutral-500'
              }`}
            >
              {countFor(m.key)}
            </span>
          </button>
        );
      })}

      {/* Sliding underline under the active tab. Each tab is 1/4 of the width, so the percentage
          transform moves it left or right with the tab and follows the panel width. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-0.5 bg-[#0F766E] transition-transform duration-300 ease-out motion-reduce:transition-none"
        style={{
          width: `${100 / MODES.length}%`,
          transform: `translateX(${activeIndex * 100}%)`,
        }}
      />
    </div>
  );
}
