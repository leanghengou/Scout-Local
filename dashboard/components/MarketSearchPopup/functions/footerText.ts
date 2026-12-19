// Status line under the lists. The first condition that applies wins.
export function footerTextFor(status: {
  searchError: string | null;
  searching: boolean;
  selectedCount: number;
  cityId: number | null;
  cityName: string;
  total: number;
}): string {
  if (status.searchError) return status.searchError;
  if (status.searching) return 'Searching…';
  if (status.selectedCount === 0) return 'Pick at least one keyword';
  if (status.cityId === null) return 'Choose a city first';
  return `Up to ${status.total} businesses in ${status.cityName}`;
}
