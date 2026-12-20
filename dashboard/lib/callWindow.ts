// The local time in a city, and whether it is a good time to call there.
// Only the region (province/state code from the cities table) is needed to find the time zone.

// Time zone for each region code in the cities table. A region not listed here shows no time.
const REGION_TIME_ZONE: Record<string, string> = {
  QC: 'America/Toronto', // Montreal
  ON: 'America/Toronto', // Toronto
  BC: 'America/Vancouver', // Vancouver
};

// Good calling window: weekdays, 9:00 to 18:00 local time (18:00 itself is not included).
const GOOD_START_HOUR = 9;
const GOOD_END_HOUR = 18;

export type CityClock = {
  time: string; // e.g. "2:41 PM"
  goodToCall: boolean;
};

// Returns the city's local time and whether it is in the calling window, or null if the time zone is unknown.
export function cityClock(regionCode: string, now: Date): CityClock | null {
  const timeZone = REGION_TIME_ZONE[regionCode];
  if (!timeZone) return null;

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).formatToParts(now);

  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? '';
  const weekday = get('weekday');
  const hour = Number(get('hour')) % 12 + (get('dayPeriod') === 'PM' ? 12 : 0);
  const isWeekday = !['Sat', 'Sun'].includes(weekday);

  return {
    time: `${get('hour')}:${get('minute')} ${get('dayPeriod')}`,
    goodToCall: isWeekday && hour >= GOOD_START_HOUR && hour < GOOD_END_HOUR,
  };
}
