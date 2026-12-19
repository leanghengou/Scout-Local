import { apiFetch } from "../../lib/api";

// Body for POST /api/add-market: one industry, up to 3 keywords, and how many businesses per keyword.
export type ScanRequest = {
  city_id: number;
  industry_id: number;
  keywords: string[];
  count: 20 | 40 | 60;
};

// Shape returned by POST /api/add-market (201).
// found = unique places Google returned; added = how many were not already stored.
export type ScanResult = {
  found: number;
  added: number;
};

// Searches Google for the keywords in one city and saves the results for this user.
export async function scanMarket(request: ScanRequest): Promise<ScanResult> {
  const response = await apiFetch("/api/add-market", {
    method: "POST",
    body: JSON.stringify(request),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.error ?? `Scan failed (${response.status})`);
  }
  const body: ScanResult = await response.json();
  return body;
}
