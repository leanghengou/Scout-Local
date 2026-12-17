import { divIcon } from 'leaflet';
import type { LeadStatus } from './types';
import { CALLED_COLOR, INTERESTED_COLOR, scoreColor } from './colors';

// Numbered ball marker: the score inside a ring. Purple when interested, gray once called.
export function scoreIcon(score: number, called: boolean | null | undefined, status?: LeadStatus) {
  const color = status === 'interested' ? INTERESTED_COLOR : called ? CALLED_COLOR : scoreColor(score);
  return divIcon({
    className: '',
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
    html: `<div class="lead-pin" style="width:28px;height:28px;box-sizing:border-box;border-radius:9999px;border:2px solid ${color};background:#fff;color:${color};display:flex;align-items:center;justify-content:center;font:600 11px/1 system-ui,sans-serif;box-shadow:0 1px 3px rgba(0,0,0,.2)">${score}</div>`,
  });
}
