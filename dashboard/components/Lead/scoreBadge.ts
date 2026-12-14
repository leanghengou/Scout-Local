// Score badge colors, shared by the lead rows, follow-ups, saved list and call history.
export function getBadgeClasses(score: number): string {
  if (score >= 60) return 'bg-[#FDE7E5] text-[#B42318]';
  if (score >= 30) return 'bg-[#FEEFDD] text-[#A84B06]';
  return 'bg-[#E3F4E8] text-[#1A7F37]';
}
