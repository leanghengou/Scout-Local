// Types for the overview page.

export type CityCardData = {
  id: string;
  name: string;
  called: number;
  total: number;
  stats: { label: string; value: number | null }[];
  interestRate: number | null;
  industries: number | null;
};
