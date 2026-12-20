'use client';

import { STATUS_COLORS } from '@/lib/statusColors';
import type { ChartRow } from './CBDTypes';

// Drawn in this order, so later layers sit in front. Each height is that status's own count from the view.
export const BARS = [
  { key: 'calls', label: 'Called', color: STATUS_COLORS.called },
  { key: 'notInterested', label: 'Not interested', color: STATUS_COLORS.not_interested },
  { key: 'interested', label: 'Interested', color: STATUS_COLORS.interested },
] as const;

// `day` is YYYY-MM-DD. The T00:00:00 suffix keeps it on that calendar day.
export const dateOf = (day: string) => new Date(`${day}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

// Two-line x label: weekday, then date. The tick's value is the row's `day`; the weekday comes from the matching row.
export function DayTick({ x, y, payload, rows }: { x?: number | string; y?: number | string; payload?: { value?: unknown }; rows: ChartRow[] }) {
  if (x === undefined || y === undefined || typeof payload?.value !== 'string') return null;
  const day = payload.value;
  const weekday = rows.find((r) => r.day === day)?.weekday ?? '';
  return (
    <g>
      <text x={Number(x)} y={Number(y) + 12} textAnchor="middle" fontSize={12} fontWeight={500} fill="#171717">
        {weekday}
      </text>
      <text x={Number(x)} y={Number(y) + 28} textAnchor="middle" fontSize={11} fill="#737373">
        {dateOf(day)}
      </text>
    </g>
  );
}

// Draws the layers from the baseline at the same x and width, so they overlap at any screen size.
// The full Called bar is `calls` tall; each layer is scaled from that.
export function OverlapBars({ x = 0, y = 0, width = 0, height = 0, payload }: { x?: number; y?: number; width?: number; height?: number; payload?: ChartRow }) {
  if (!payload || payload.calls <= 0 || height <= 0) return null;
  const perCall = height / payload.calls;
  const baseline = y + height;
  return (
    <g>
      {BARS.map((bar) => {
        const h = payload[bar.key] * perCall;
        if (h <= 0) return null;
        const r = Math.min(2, h / 2, width / 2);
        const top = baseline - h;
        const d = `M${x},${baseline} L${x},${top + r} Q${x},${top} ${x + r},${top} L${x + width - r},${top} Q${x + width},${top} ${x + width},${top + r} L${x + width},${baseline} Z`;
        return <path key={bar.key} d={d} fill={bar.color} />;
      })}
    </g>
  );
}

// The total above each bar, drawn for every day including 0.
export function TotalLabel({ x, y, width, value }: { x?: number | string; y?: number | string; width?: number | string; value?: unknown }) {
  if (x === undefined || y === undefined || width === undefined) return null;
  return (
    <text x={Number(x) + Number(width) / 2} y={Number(y) - 6} textAnchor="middle" fontSize={12} fontWeight={600} fill="#171717">
      {String(value ?? 0)}
    </text>
  );
}

export function DayTooltip({ active, payload }: { active?: boolean; payload?: { payload: ChartRow }[] }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="mb-1 font-medium text-neutral-900">
        {row.weekday} {dateOf(row.day)} · {row.calls} calls
      </p>
      {BARS.slice(1).map((s) => (
        <p key={s.key} className="flex items-center gap-2 text-neutral-600">
          <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
          {s.label}
          <span className="ml-auto pl-4 font-semibold tabular-nums text-neutral-900">{row[s.key]}</span>
        </p>
      ))}
    </div>
  );
}

export function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <div>
      <p className="text-2xl font-semibold tabular-nums text-neutral-900">{value}</p>
      <p className="text-xs text-neutral-500">{label}</p>
    </div>
  );
}
