import { apiFetch } from "../../lib/api";

// Shape returned by GET /api/follow-ups (user_leads with a follow_up_date, joined to businesses).
export type FollowUpLead = {
  id: string;
  status: string;
  notes: string | null;
  follow_up_date: string;
  business: {
    id: string;
    google_place_id: string
    name: string;
    address: string | null;
    phone: string | null;
    website: string | null;
    rating: number | null;
    review_count: number;
    lead_score: number;
  } | null;
};

export async function followUps(): Promise<FollowUpLead[]> {
  const response = await apiFetch("/api/follow-ups", {
    method: "GET",
  });
  if (!response.ok) throw new Error("Could not load follow-ups");
  const data = await response.json();
  return data.data;
}
