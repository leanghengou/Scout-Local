import type { MarketIndustry } from '@/app/action/getAllIndustries';

type IndustryListProps = {
  industries: MarketIndustry[];
  loading: boolean;
  error: string | null;
  activeIndustryId: number | null;
  // Picked keywords per industry id, for the ✓ badge.
  countByIndustry: Map<number, number>;
  onSelect: (industryId: number) => void;
};

// Left column: the industries from the database. A short strip on phones, a side column from sm up.
export default function IndustryList({
  industries,
  loading,
  error,
  activeIndustryId,
  countByIndustry,
  onSelect,
}: IndustryListProps) {
  return (
    <div className="flex max-h-48 w-full shrink-0 flex-col gap-1 overflow-y-auto border-b border-neutral-200 p-2 sm:max-h-none sm:w-[230px] sm:border-b-0 sm:border-r">
      {loading && <p className="px-3 py-4 text-sm text-neutral-400">Loading industries…</p>}
      {error && <p className="px-3 py-4 text-sm text-red-600">{error}</p>}
      {!loading && !error && industries.length === 0 && (
        <p className="px-3 py-4 text-sm text-neutral-400">No industries match.</p>
      )}
      {industries.map((industry) => {
        const count = countByIndustry.get(industry.id) ?? 0;
        const active = industry.id === activeIndustryId;
        return (
          <button
            key={industry.id}
            type="button"
            onClick={() => onSelect(industry.id)}
            className={`market-search-industry flex flex-col items-start gap-0.5 rounded-lg px-3 py-2.5 text-left ${
              active ? 'bg-[#e6f2f0]' : 'hover:bg-neutral-50'
            }`}
          >
            <span className="flex w-full items-center justify-between">
              <span className="text-sm font-medium text-neutral-900">{industry.name}</span>
              {count > 0 && (
                <span className="rounded-md bg-[#1f7a72]/10 px-1.5 text-[11px] font-semibold leading-5 text-[#1f7a72]">
                  ✓ {count}
                </span>
              )}
            </span>
            <span className="line-clamp-2 text-xs leading-snug text-neutral-500">{industry.search_term}</span>
          </button>
        );
      })}
    </div>
  );
}
