'use client';

import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getDailyCalls, type DailyCalls } from '@/app/action/getDailyCalls';
import { STATUS_COLORS } from '@/lib/statusColors';

type Week = 'this' | 'last';
type SelectedCity = { id: string; name: string } | null;

// The three bars overlap from the baseline (they are not stacked). The blue Called bar is the full-height bar,
// Interested is drawn in front of it, and Not interested is the rest of the calls (calls - interested).
// So with 15 calls and 2 interested, the orange bar reaches 13 and the purple bar reaches 2.
const BARS = [
  { key: 'calls', label: 'Called', color: STATUS_COLORS.called },
  { key: 'notInterested', label: 'Not interested', color: STATUS_COLORS.not_interested },
  { key: 'interested', label: 'Interested', color: STATUS_COLORS.interested },
] as const;

// Legend entries. Closed is listed as well, though no bar draws it yet.
const LEGEND = [...BARS, { key: 'closed', label: 'Closed', color: STATUS_COLORS.closed }] as const;

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// `day` is YYYY-MM-DD. Parsing with a T00:00:00 suffix keeps it on that calendar day.
function weekdayOf(day: string): string {
  return WEEKDAYS[new Date(`${day}T00:00:00`).getDay()];
}

function dateOf(day: string): string {
  return new Date(`${day}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

type ChartRow = {
  day: string;
  weekday: string;
  date: string;
  calls: number;
  interested: number;
  notInterested: number;
};

function toChartRows(days: DailyCalls[], week: Week): ChartRow[] {
  return days
    .filter((d) => d.week === week)
    .sort((a, b) => a.day.localeCompare(b.day))
    .map((d) => ({
      day: d.day,
      weekday: weekdayOf(d.day),
      date: dateOf(d.day),
      calls: d.calls,
      interested: d.interested,
      notInterested: Math.max(0, d.calls - d.interested),
    }));
}

// Two-line x label under each bar: weekday, then the date. The tick's value is the row's `day` string.
function DayTick({ x, y, payload }: { x?: number; y?: number; payload?: { value?: unknown } }) {
  if (x === undefined || y === undefined || typeof payload?.value !== 'string') return null;
  const day = payload.value;
  return (
    <g>
      <text x={x} y={y + 12} textAnchor="middle" fontSize={12} fontWeight={500} fill="#171717">
        {weekdayOf(day)}
      </text>
      <text x={x} y={y + 28} textAnchor="middle" fontSize={11} fill="#737373">
        {dateOf(day)}
      </text>
    </g>
  );
}

// Draws one day's three layers at the same x and width, so they always overlap regardless of screen size.
// Heights come from the Calls bar: its full height is `calls`, and each layer is scaled from that.
// Layers are drawn in order (blue, then orange, then purple), so later ones sit in front.
const BAR_RADIUS = 2;
function OverlapBars(props: { x?: number; y?: number; width?: number; height?: number; payload?: ChartRow }) {
  const { x = 0, y = 0, width = 0, height = 0, payload } = props;
  if (!payload || payload.calls <= 0 || height <= 0) return null;
  const perCall = height / payload.calls;
  const baseline = y + height;
  const layers = [
    { value: payload.calls, color: BARS[0].color },
    { value: payload.notInterested, color: BARS[1].color },
    { value: payload.interested, color: BARS[2].color },
  ];
  return (
    <g>
      {layers.map((layer, i) => {
        const h = layer.value * perCall;
        if (h <= 0) return null;
        const r = Math.min(BAR_RADIUS, h / 2, width / 2);
        const top = baseline - h;
        const d = `M${x},${baseline} L${x},${top + r} Q${x},${top} ${x + r},${top} L${x + width - r},${top} Q${x + width},${top} ${x + width},${top + r} L${x + width},${baseline} Z`;
        return <path key={i} d={d} fill={layer.color} />;
      })}
    </g>
  );
}

// The total above each bar. Drawn for every day, including 0, so empty days still show a number.
function TotalLabel({ x, y, width, value }: { x?: number | string; y?: number | string; width?: number | string; value?: unknown }) {
  if (x === undefined || y === undefined || width === undefined) return null;
  return (
    <text x={Number(x) + Number(width) / 2} y={Number(y) - 6} textAnchor="middle" fontSize={12} fontWeight={600} fill="#171717">
      {String(value ?? 0)}
    </text>
  );
}

function DayTooltip({ active, payload }: { active?: boolean; payload?: { payload: ChartRow }[] }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="mb-1 font-medium text-neutral-900">
        {row.weekday} {row.date} · {row.calls} calls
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

export default function CallsByDayChart({ selectedCity }: { selectedCity: SelectedCity }) {
  const [week, setWeek] = useState<Week>('this');
  const [days, setDays] = useState<DailyCalls[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  // Reload when the city changes. A late response for an earlier city is ignored.
  const cityId = selectedCity?.id;
  useEffect(() => {
    let cancelled = false;
    getDailyCalls(cityId)
      .then((rows) => {
        if (cancelled) return;
        setDays(rows);
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [cityId]);

  const rows = toChartRows(days, week);
  const totals = rows.reduce(
    (sum, r) => ({
      calls: sum.calls + r.calls,
      interested: sum.interested + r.interested,
    }),
    { calls: 0, interested: 0 }
  );
  const busiest = rows.reduce<ChartRow | null>((best, r) => (!best || r.calls > best.calls ? r : best), null);
  const busiestLabel = busiest && busiest.calls > 0 ? busiest.weekday : '—';

  return (
    <section className="flex flex-1 flex-col rounded-2xl border border-neutral-200 bg-white p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold">
          Calls by day <span className="font-normal text-neutral-400">· {selectedCity?.name ?? 'All cities'}</span>
        </h2>
        <div className="flex rounded-lg border border-neutral-200 p-0.5 text-xs">
          {(['this', 'last'] as Week[]).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setWeek(value)}
              aria-pressed={week === value}
              className={`h-6 rounded-md px-2.5 font-medium transition-colors ${
                week === value ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:bg-neutral-50'
              }`}
            >
              {value === 'this' ? 'This week' : 'Last week'}
            </button>
          ))}
        </div>
      </div>

      {status === 'loading' && (
        <div aria-hidden="true" className="space-y-4">
          <div className="h-4 w-80 animate-pulse rounded bg-neutral-100" />
          <div className="h-64 animate-pulse rounded-lg bg-neutral-100" />
        </div>
      )}

      {status === 'error' && <p className="py-12 text-center text-xs text-[#B42318]">Could not load calls.</p>}

      {status === 'ready' && (
        <>
          <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-neutral-600">
            {LEGEND.map((s) => (
              <span key={s.key} className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                {s.label}
              </span>
            ))}
          </div>

          <div className="mb-4 flex flex-wrap gap-8">
            <Stat value={totals.calls} label="calls" />
            <Stat value={totals.interested} label="interested" />
            <Stat value={busiestLabel} label="busiest day" />
          </div>

          <div className="min-h-0 w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rows} margin={{ top: 16, right: 8, bottom: 4, left: 0 }} barCategoryGap="18%">
                <CartesianGrid vertical={false} stroke="#e5e5e5" strokeDasharray="3 3" />
                <XAxis dataKey="day" tickLine={false} axisLine={{ stroke: '#d4d4d4' }} interval={0} height={44} tick={<DayTick />} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#666666' }} width={28} />
                <Tooltip content={<DayTooltip />} cursor={{ fill: '#f5f5f5' }} />
                {/* One series, so Recharts centres it. OverlapBars draws the three layers inside it. */}
                <Bar dataKey="calls" shape={OverlapBars} barSize={64} isAnimationActive={false}>
                  <LabelList dataKey="calls" position="top" content={TotalLabel} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </section>
  );
}

function Stat({ value, label }: { value: number | string; label: string }) {
  return (
    <div>
      <p className="text-2xl font-semibold tabular-nums text-neutral-900">{value}</p>
      <p className="text-xs text-neutral-500">{label}</p>
    </div>
  );
}
