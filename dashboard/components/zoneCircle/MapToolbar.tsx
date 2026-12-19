'use client';

import type { MapTool } from './useMapTool';

// Icons drawn as SVG with the same shapes as lucide-react's MousePointer2 and Circle.
function MoveIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z" />
    </svg>
  );
}

function ZoneIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
    </svg>
  );
}

const TOOLS: { tool: MapTool; label: string; shortcut: string; Icon: typeof MoveIcon }[] = [
  { tool: 'move', label: 'Move mode', shortcut: 'V', Icon: MoveIcon },
  { tool: 'zone', label: 'Draw zone', shortcut: 'O', Icon: ZoneIcon },
];

// Vertical toolbar of map tools. The parent positions it on the map.
// Hovering a button shows a label with the mode's name and its shortcut key.
export default function MapToolbar({ tool, onChange }: { tool: MapTool; onChange: (tool: MapTool) => void }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-neutral-200 bg-white p-1 shadow-sm">
      {TOOLS.map(({ tool: value, label, shortcut, Icon }) => {
        const active = tool === value;
        return (
          <div key={value} className="group relative">
            <button
              type="button"
              aria-label={label}
              aria-pressed={active}
              onClick={() => onChange(value)}
              className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                active ? 'bg-[#D2EAE7] text-[#1E7C79]' : 'text-neutral-500 hover:bg-neutral-100'
              }`}
            >
              <Icon />
            </button>
            <span
              role="tooltip"
              className="pointer-events-none absolute left-full top-1/2 ml-2 flex -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-sm font-medium text-neutral-800 opacity-0 shadow-sm transition-opacity group-hover:opacity-100"
            >
              {label}
              <kbd className="rounded border border-neutral-300 px-1.5 text-xs text-neutral-500">{shortcut}</kbd>
            </span>
          </div>
        );
      })}
    </div>
  );
}
