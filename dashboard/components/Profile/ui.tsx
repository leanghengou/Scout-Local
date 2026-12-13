import type { ReactNode } from 'react';

// Shared look for the profile cards, inputs and labels.
export const inputClass =
  'h-9 w-full rounded-lg border border-neutral-200 bg-white px-3 text-xs text-neutral-900 outline-none transition focus:border-[#1F7A72] focus:ring-2 focus:ring-[#1F7A72]/20';

export function Card({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-5">
      {title && <h2 className="mb-3 text-sm font-semibold">{title}</h2>}
      {children}
    </section>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-medium text-neutral-500">{label}</span>
      {children}
    </label>
  );
}
