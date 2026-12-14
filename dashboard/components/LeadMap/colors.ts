// Marker, legend and status colors.
import type { LeadStatus } from './types';

export const CALLED_COLOR = '#9ca3af';
export const INTERESTED_COLOR = '#8b5cf6';

// Label and dot color for each lead status.
export const STATUS_STYLE: Record<LeadStatus, { label: string; dot: string }> = {
  not_contacted: { label: 'Not contacted', dot: '#9ca3af' },
  called: { label: 'Called', dot: '#3b82f6' },
  interested: { label: 'Interested', dot: '#8b5cf6' },
  not_interested: { label: 'Not interested', dot: '#b45309' },
  closed: { label: 'Closed', dot: '#0d9488' },
};

export function scoreColor(score: number) {
  if (score >= 60) return '#dc2626';
  if (score >= 30) return '#f59e0b';
  return '#16a34a';
}

export const LEGEND = [
  { label: '60+', color: '#dc2626' },
  { label: '30–59', color: '#f59e0b' },
  { label: 'Under 30', color: '#16a34a' },
  { label: 'Called', color: CALLED_COLOR },
];
