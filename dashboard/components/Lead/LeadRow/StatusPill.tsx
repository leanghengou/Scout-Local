import type { Lead } from '@/components/LeadMap/types';

// Small "Called" / "Not contacted" tag shown next to a lead's name.
export default function StatusPill({ status }: { status: NonNullable<Lead['status']> }) {
  const called = status === 'called';
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded px-2 py-0.5 text-xs ${
        called ? 'bg-[#E8F0FE] text-[#1D4ED8]' : 'bg-neutral-100 text-neutral-600'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${called ? 'bg-[#3B82F6]' : 'bg-neutral-400'}`} />
      {called ? 'Called' : 'Not contacted'}
    </span>
  );
}
