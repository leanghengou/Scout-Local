import type { Outcome } from '../constants';

// Colours for the outcome tags, matching the screenshot.
const OUTCOME_STYLES: Record<Outcome, { badge: string; dot: string }> = {
  Interested: { badge: 'bg-[#EDE9FE] text-[#6D28D9]', dot: 'bg-[#8B5CF6]' },
  Called: { badge: 'bg-[#E8F0FE] text-[#1D4ED8]', dot: 'bg-[#3B82F6]' },
  'Not interested': { badge: 'bg-[#FEF3C7] text-[#B45309]', dot: 'bg-[#F59E0B]' },
  Closed: { badge: 'bg-[#DCFCE7] text-[#15803D]', dot: 'bg-[#22C55E]' },
  'Not contacted': { badge: 'bg-neutral-100 text-neutral-600', dot: 'bg-neutral-400' },
};

export default function OutcomeTag({ outcome }: { outcome: Outcome }) {
  const style = OUTCOME_STYLES[outcome];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-px text-[10px] ${style.badge}`}>
      <span className={`h-1 w-1 rounded-full ${style.dot}`} />
      {outcome}
    </span>
  );
}
