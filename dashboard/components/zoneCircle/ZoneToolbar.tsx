'use client';

import type { ZoneShape } from './zoneGeometry';

// Top bar for the zone: shape choice and Cancel. Cancel runs the same code as Escape,
// so both clear the zone (or cancel the drawing in progress).
export default function ZoneToolbar({
  shape,
  onShapeChange,
}: {
  shape: ZoneShape;
  onShapeChange: (shape: ZoneShape) => void;
}) {
  function cancel() {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  }

  function pick(next: ZoneShape) {
    console.log(`[zone] shape switched: ${shape} → ${next}`);
    onShapeChange(next);
  }

  return (
    <div className="flex items-center gap-1 rounded-lg border border-neutral-200 bg-white p-1 text-[13px] shadow-sm">
      <ShapeButton label="Circle" active={shape === 'circle'} onClick={() => pick('circle')}>
        <circle cx="12" cy="12" r="9" />
      </ShapeButton>
      <ShapeButton label="Square" active={shape === 'square'} onClick={() => pick('square')}>
        <rect x="4" y="4" width="16" height="16" />
      </ShapeButton>
      <span className="mx-1 h-5 w-px bg-neutral-200" />
      <button
        type="button"
        onClick={cancel}
        className="flex items-center gap-2 rounded-md px-3 py-1.5 text-neutral-700 hover:bg-neutral-100"
      >
        Cancel
        <kbd className="rounded border border-neutral-300 px-1 text-[10px] text-neutral-500">Esc</kbd>
      </button>
    </div>
  );
}

// One shape choice. Active = filled teal, like the Move/Zone toolbar.
function ShapeButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 transition-colors ${
        active ? 'bg-[#1E7C79] font-medium text-white' : 'text-neutral-600 hover:bg-neutral-100'
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.5}>
        {children}
      </svg>
      {label}
    </button>
  );
}
