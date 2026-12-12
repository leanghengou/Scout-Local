import type { FollowUpChoice } from './constants';

// Local date as YYYY-MM-DD (avoids the UTC shift of toISOString).
function toDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Turns the chosen follow-up option into a YYYY-MM-DD date, or null for no follow-up.
export function followUpDate(choice: FollowUpChoice, picked: string): string | null {
  const today = new Date();
  if (choice === 'tomorrow') {
    today.setDate(today.getDate() + 1);
    return toDateString(today);
  }
  if (choice === 'next_week') {
    today.setDate(today.getDate() + 7);
    return toDateString(today);
  }
  if (choice === 'pick') return picked || null;
  return null;
}
