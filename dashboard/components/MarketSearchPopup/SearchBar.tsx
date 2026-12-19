import { PinIcon, SearchIcon } from './Icons';

type SearchBarProps = {
  query: string;
  onQueryChange: (value: string) => void;
  cityName: string;
};

// Industry search box and the current city.
export default function SearchBar({ query, onQueryChange, cityName }: SearchBarProps) {
  return (
    <div className="flex flex-col gap-3 px-6 pt-4 sm:flex-row sm:items-center">
      <div className="relative min-w-0 flex-1">
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
        <input
          type="text"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder="Search industries"
          className="h-10 w-full rounded-lg bg-neutral-100 pl-9 pr-3 text-sm text-neutral-800 placeholder:text-neutral-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1f7a72]/30"
        />
      </div>
      <div className="flex h-10 shrink-0 items-center gap-2 rounded-lg bg-neutral-100 px-3 text-sm text-neutral-700">
        <PinIcon />
        {cityName || 'Choose a city'}
      </div>
    </div>
  );
}
