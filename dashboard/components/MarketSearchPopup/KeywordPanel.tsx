import type { MarketIndustry } from '@/app/action/getAllIndustries';
import {
  isSameKeyword,
  type BusinessCount,
  type SelectedKeyword,
} from './functions/buildScanRequests';
import { CloseIcon, GridIcon } from './Icons';

const COUNT_OPTIONS: BusinessCount[] = [20, 40, 60];

type KeywordPanelProps = {
  activeIndustry: MarketIndustry | undefined;
  selected: SelectedKeyword[];
  perKeyword: BusinessCount;
  onPerKeywordChange: (count: BusinessCount) => void;
  onToggleKeyword: (industryId: number, keyword: string) => void;
  onRemoveKeyword: (item: SelectedKeyword) => void;
  onClear: () => void;
};

// Right column: the picked keywords, the per-keyword count, and the keyword chips of the active industry.
export default function KeywordPanel({
  activeIndustry,
  selected,
  perKeyword,
  onPerKeywordChange,
  onToggleKeyword,
  onRemoveKeyword,
  onClear,
}: KeywordPanelProps) {
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto p-5">
      {!activeIndustry && (
        <div className="market-search-empty flex flex-1 flex-col items-center justify-center gap-2 py-8 text-center">
          <GridIcon />
          <p className="text-sm font-medium text-neutral-700">Select an industry to choose keywords</p>
          <p className="text-xs text-neutral-400">Pick one from the list on the left.</p>
        </div>
      )}

      {activeIndustry && (
        <>
          <div className="rounded-xl border border-[#1f7a72]/30 bg-[#f1f8f7]">
            <div className="flex items-center justify-between px-4 pt-3">
              <span className="text-xs font-medium uppercase tracking-wide text-[#1f7a72]">Selected</span>
              <button
                type="button"
                onClick={onClear}
                disabled={selected.length === 0}
                className="text-xs font-medium text-neutral-500 hover:text-neutral-800 disabled:opacity-40"
              >
                Clear
              </button>
            </div>
            <div className="flex min-h-[44px] flex-wrap gap-2 px-4 py-3">
              {selected.length === 0 && <span className="text-sm text-neutral-400">Nothing selected yet</span>}
              {selected.map((item) => (
                <span
                  key={`${item.industryId}-${item.keyword}`}
                  className="market-search-chip flex items-center gap-1.5 rounded-full bg-[#1f7a72] py-1 pl-3 pr-1.5 text-xs font-medium text-white"
                >
                  {item.keyword}
                  <button
                    type="button"
                    aria-label={`Remove ${item.keyword}`}
                    onClick={() => onRemoveKeyword(item)}
                    className="flex h-4 w-4 items-center justify-center rounded-full hover:bg-white/20"
                  >
                    <CloseIcon className="h-3 w-3" strokeWidth={3} />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1f7a72]/20 px-4 py-2.5">
              <span className="text-sm text-neutral-600">Businesses per keyword</span>
              <div className="flex overflow-hidden rounded-lg border border-neutral-200 bg-white">
                {COUNT_OPTIONS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => onPerKeywordChange(option)}
                    className={`h-7 min-w-10 px-2.5 text-xs font-medium transition-colors ${
                      perKeyword === option ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:bg-neutral-50'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-5 text-xs font-medium uppercase tracking-wide text-neutral-500">Select keywords</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {[activeIndustry.search_term].map((keyword) => {
              const item: SelectedKeyword = { industryId: activeIndustry.id, keyword };
              const isOn = selected.some((existing) => isSameKeyword(existing, item));
              return (
                <button
                  key={keyword}
                  type="button"
                  onClick={() => onToggleKeyword(activeIndustry.id, keyword)}
                  aria-pressed={isOn}
                  className={`market-search-keyword flex h-8.25 items-center gap-1.5 rounded-full border px-3 text-xs font-medium ${
                    isOn
                      ? 'border-[#1f7a72] bg-[#e6f2f0] text-[#1f7a72]'
                      : 'border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  <span className="leading-none">{isOn ? '✓' : '+'}</span>
                  {keyword}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
