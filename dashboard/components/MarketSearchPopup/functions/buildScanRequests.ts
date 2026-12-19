import type { ScanRequest } from '@/app/action/scanMarket';

// How many businesses to pull for each selected keyword.
export type BusinessCount = 20 | 40 | 60;

// One picked keyword, with the database industry id it belongs to.
export type SelectedKeyword = { industryId: number; keyword: string };

// The server takes one industry and at most 3 keywords per request.
const MAX_KEYWORDS_PER_REQUEST = 3;

export function isSameKeyword(a: SelectedKeyword, b: SelectedKeyword) {
  return a.industryId === b.industryId && a.keyword === b.keyword;
}

// Groups the picked keywords by industry and splits each group into requests of up to 3 keywords.
export function buildScanRequests(
  selected: SelectedKeyword[],
  cityId: number,
  count: BusinessCount,
): ScanRequest[] {
  const keywordsByIndustry = new Map<number, string[]>();
  for (const item of selected) {
    const list = keywordsByIndustry.get(item.industryId) ?? [];
    list.push(item.keyword);
    keywordsByIndustry.set(item.industryId, list);
  }

  const requests: ScanRequest[] = [];
  for (const [industryId, keywords] of keywordsByIndustry) {
    for (let start = 0; start < keywords.length; start += MAX_KEYWORDS_PER_REQUEST) {
      requests.push({
        city_id: cityId,
        industry_id: industryId,
        keywords: keywords.slice(start, start + MAX_KEYWORDS_PER_REQUEST),
        count,
      });
    }
  }
  return requests;
}
