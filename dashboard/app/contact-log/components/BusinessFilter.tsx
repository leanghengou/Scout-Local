import { useMemo, useState } from 'react';
import type { Business } from '../constants';
import { CONTACT_LOG_TEXT } from '../constants';
import InitialsAvatar from './InitialsAvatar';
import OutcomeTag from './OutcomeTag';
import { SearchIcon } from './icons';

type BusinessFilterProps = {
  businesses: Business[];
  selectedId: string;
  onSelect: (id: string) => void;
};

// Left column: the filter input and the list of businesses it narrows down.
export default function BusinessFilter({ businesses, selectedId, onSelect }: BusinessFilterProps) {
  const [filter, setFilter] = useState('');

  const filteredBusinesses = useMemo(() => {
    const term = filter.trim().toLowerCase();
    if (!term) return businesses;
    return businesses.filter((business) => business.name.toLowerCase().includes(term));
  }, [businesses, filter]);

  return (
    <div className="flex w-72 shrink-0 flex-col border-r border-neutral-200">
      <div className="p-3">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder={CONTACT_LOG_TEXT.filterPlaceholder}
            aria-label={CONTACT_LOG_TEXT.filterLabel}
            className="h-9 w-full rounded-lg bg-neutral-100 pl-9 pr-3 text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#1f7a72]/30"
          />
        </div>
      </div>

      <ul className="flex-1 space-y-1 overflow-y-auto px-2 pb-2">
        {filteredBusinesses.map((business) => {
          const active = business.id === selectedId;
          return (
            <li key={business.id}>
              <button
                type="button"
                onClick={() => onSelect(business.id)}
                aria-current={active ? 'true' : undefined}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                  active ? 'bg-[#E6F2F0] ring-1 ring-[#1f7a72]/40' : 'hover:bg-neutral-50'
                }`}
              >
                <InitialsAvatar initials={business.initials} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-medium text-neutral-900">{business.name}</span>
                    <span className="shrink-0 text-[10px] text-neutral-400">{business.lastContact}</span>
                  </span>
                  <span className="mt-1 flex items-center gap-2">
                    <OutcomeTag outcome={business.outcome} />
                    <span className="text-[10px] text-neutral-400">{CONTACT_LOG_TEXT.callCount(business.callCount)}</span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
        {filteredBusinesses.length === 0 && (
          <li className="px-3 py-6 text-center text-xs text-neutral-400">{CONTACT_LOG_TEXT.noFilterMatches}</li>
        )}
      </ul>
    </div>
  );
}
