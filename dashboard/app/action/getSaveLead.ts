import { apiFetch } from "../../lib/api";
import type { Lead } from "@/components/LeadMap/types";

// Shape returned by GET /api/get-save-lead without lead_id (user_leads rows joined to businesses).
type SavedRow = {
  id: string;
  saved: boolean;
  businesses: {
    id: string;
    google_place_id: string;
    name: string;
    address: string;
    phone: string | null;
    website: string | null;
    rating: number | null;
    review_count: number;
    lead_score: number;
  } | null;
};

// All saved leads, flattened into the Lead shape that SaveTab renders.
export async function getSaveLead(): Promise<Lead[]> {
  const response = await apiFetch("/api/get-save-lead", {
    method: "GET",
  });
  if (!response.ok) throw new Error("Could not load saved leads");
  const body = await response.json();
  const rows: SavedRow[] = body.data ?? [];

  return rows.map((row) => {
    const b = row.businesses;
    return {
      business_id: b?.id ?? "",
      google_place_id: b?.google_place_id ?? "",
      name: b?.name ?? "Unknown business",
      address: b?.address ?? "",
      phone: b?.phone ?? null,
      website: b?.website ?? null,
      rating: b?.rating ?? null,
      review_count: b?.review_count ?? 0,
      lead_score: b?.lead_score ?? 0,
      lat: 0,
      lng: 0,
    };
  });
}

// Whether one lead is saved (used by its row's Save button).
export async function getLeadSaved(leadId: string): Promise<boolean> {
  const response = await apiFetch(`/api/get-save-lead?lead_id=${encodeURIComponent(leadId)}`, {
    method: "GET",
  });
  if (!response.ok) throw new Error("Could not load saved state");
  const body = await response.json();
  return body.data?.saved ?? false;
}
