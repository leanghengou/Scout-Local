import { apiFetch } from "../../lib/api";

export type ZoneScanInput = {
  city_id: number;
  industry_id: number;
  keywords: string[];
  count: 20 | 40 | 60;
  // radius in metres: a circle's radius, or half a square's side
  area: { lat: number; lng: number; radius: number; shape: 'circle' | 'square' };
};


export async function zoneScan(input:ZoneScanInput) {
  
  const response = await apiFetch("/api/zone-scan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input)});
  if (!response.ok) {
    const err = await response.json().catch(() => null);
    throw new Error(err?.error ?? "Couldn't send the request.");
  }

  return await response.json();
}
