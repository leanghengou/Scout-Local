export type OpenState = 'open' | 'closed' | 'unknown';

// "HH:MM" -> minutes since midnight, or null if it isn't a valid time.
function toMinutes(time: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h > 23 || m > 59) return null;
  return h * 60 + m;
}

// Whether the business is open at `now`, using the local time.
// A closing time earlier than the opening time means it closes after midnight.
export function getOpenState(openTime: string | null | undefined, closeTime: string | null | undefined, now = new Date()): OpenState {
  if (!openTime || !closeTime) return 'unknown';
  const open = toMinutes(openTime);
  const close = toMinutes(closeTime);
  if (open === null || close === null) return 'unknown';

  const current = now.getHours() * 60 + now.getMinutes();
  const isOpen = open <= close ? current >= open && current < close : current >= open || current < close;
  return isOpen ? 'open' : 'closed';
}
