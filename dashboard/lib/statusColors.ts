// One colour per lead status, shared by the Overview city cards and the "Calls by day" chart.
export const STATUS_COLORS = {
  called: '#2563EB',
  interested: '#8B5CF6',
  not_interested: '#F97316',
  closed: '#16A34A',
} as const;

export type StatusKey = keyof typeof STATUS_COLORS;
