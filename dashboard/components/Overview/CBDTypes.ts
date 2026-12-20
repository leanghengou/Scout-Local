export type Week = 'this' | 'last';

export type SelectedCity = { id: string; name: string } | null;

// One day of the chart. `notInterested` is the view's not_interested count.
export type ChartRow = { day: string; weekday: string; calls: number; interested: number; notInterested: number };
