'use client';

import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getDailyCalls, type DailyCalls } from '@/app/action/getDailyCalls';
import { BARS, DayTick, DayTooltip, OverlapBars, Stat, TotalLabel } from './CBDParts';
import type { ChartRow, SelectedCity, Week } from './CBDTypes';

const WEEKS: [Week, string][] = [
  ['this', 'This week'],
  ['last', 'Last week'],
];

export default function CallsByDayChart({ selectedCity }: { selectedCity: SelectedCity }) {
  const [week, setWeek] = useState<Week>('this');
  const [days, setDays] = useState<DailyCalls[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  // Reload when the city changes. A late response for an earlier city is ignored.
  const cityId = selectedCity?.id;
  useEffect(() => {
    let cancelled = false;
    getDailyCalls(cityId)
      .then((result) => {
        if (!cancelled) {
          setDays(result);
          setStatus('ready');
        }
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [cityId]);

  // The API already returns the days in date order.
  const rows: ChartRow[] = days
    .filter((d) => d.week === week)
    .map((d) => ({ day: d.day, weekday: d.weekday, calls: d.calls, interested: d.interested, notInterested: d.not_interested }));
  const total = (key: 'calls' | 'interested') => rows.reduce((sum, r) => sum + r[key], 0);
  const busiest = rows.reduce<ChartRow | undefined>((best, r) => (!best || r.calls > best.calls ? r : best), undefined);

  return (
    <section className="flex flex-1 flex-col rounded-2xl border border-neutral-200 bg-white p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold">
          Calls by day <span className="font-normal text-neutral-400">· {selectedCity?.name ?? 'All cities'}</span>
        </h2>
        <div className="flex rounded-lg border border-neutral-200 p-0.5 text-xs">
          {WEEKS.map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setWeek(value)}
              aria-pressed={week === value}
              className={`h-6 rounded-md px-2.5 font-medium transition-colors ${
                week === value ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:bg-neutral-50'
              }`}
            >
              {label}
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
            {BARS.map((s) => (
              <span key={s.key} className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                {s.label}
              </span>
            ))}
          </div>

          <div className="mb-4 flex flex-wrap gap-8">
            <Stat value={total('calls')} label="calls" />
            <Stat value={total('interested')} label="interested" />
            <Stat value={busiest && busiest.calls > 0 ? busiest.weekday : '—'} label="busiest day" />
          </div>

          <div className="min-h-0 w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rows} margin={{ top: 16, right: 8, bottom: 4, left: 0 }} barCategoryGap="18%">
                <CartesianGrid vertical={false} stroke="#e5e5e5" strokeDasharray="3 3" />
                <XAxis dataKey="day" tickLine={false} axisLine={{ stroke: '#d4d4d4' }} interval={0} height={44} tick={(props) => <DayTick {...props} rows={rows} />} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#666666' }} width={28} />
                <Tooltip content={<DayTooltip />} cursor={{ fill: '#f5f5f5' }} />
                {/* One series, so Recharts centres it. OverlapBars draws the layers inside it. */}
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
