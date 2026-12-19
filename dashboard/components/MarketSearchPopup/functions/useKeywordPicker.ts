'use client';

import { useMemo, useState } from 'react';
import type { MarketIndustry } from '@/app/action/getAllIndustries';
import { isSameKeyword, type BusinessCount, type SelectedKeyword } from './buildScanRequests';

const DEFAULT_BUSINESS_COUNT: BusinessCount = 20;

// Picked keywords per industry id, for the ✓ badges.
function countByIndustry(selected: SelectedKeyword[]) {
  const counts = new Map<number, number>();
  for (const item of selected) {
    counts.set(item.industryId, (counts.get(item.industryId) ?? 0) + 1);
  }
  return counts;
}

// The popup's selection: search text, the active industry, picked keywords and the count per keyword.
export function useKeywordPicker(industries: MarketIndustry[]) {
  const [query, setQuery] = useState('');
  // Null until the user picks an industry, so the keyword panel starts empty.
  const [activeIndustryId, setActiveIndustryId] = useState<number | null>(null);
  const [selected, setSelected] = useState<SelectedKeyword[]>([]);
  const [perKeyword, setPerKeyword] = useState<BusinessCount>(DEFAULT_BUSINESS_COUNT);

  const visibleIndustries = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return industries;
    return industries.filter(
      (industry) =>
        industry.name.toLowerCase().includes(term) || industry.search_term.toLowerCase().includes(term),
    );
  }, [query, industries]);

  const activeIndustry = industries.find((industry) => industry.id === activeIndustryId);
  const counts = useMemo(() => countByIndustry(selected), [selected]);
  const total = selected.length * perKeyword;

  function toggleKeyword(industryId: number, keyword: string) {
    const item: SelectedKeyword = { industryId, keyword };
    setSelected((current) =>
      current.some((existing) => isSameKeyword(existing, item))
        ? current.filter((existing) => !isSameKeyword(existing, item))
        : [...current, item],
    );
  }

  function removeKeyword(item: SelectedKeyword) {
    setSelected((current) => current.filter((existing) => !isSameKeyword(existing, item)));
  }

  return {
    query,
    setQuery,
    visibleIndustries,
    activeIndustry,
    activeIndustryId,
    setActiveIndustryId,
    selected,
    perKeyword,
    setPerKeyword,
    counts,
    total,
    toggleKeyword,
    removeKeyword,
    clearKeywords: () => setSelected([]),
  };
}
