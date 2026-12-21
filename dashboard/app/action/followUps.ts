import { apiFetch } from "../../lib/api";

// Shape returned by GET /api/follow-ups: one row of the follow_ups view (user_leads joined to businesses).
// days_left is computed in SQL: follow_up_date minus today in the user's time zone.
// Negative = overdue, 0 = today, positive = days still to go.
export type FollowUpLead = {
  id: string;
  status: string;
  notes: string | null;
  follow_up_date: string;
  days_left: number;
  business_id: string;
  google_place_id: string;
  name: string;
  address: string | null;
  phone: string | null;
  website: string | null;
  rating: number | null;
  review_count: number;
};

export async function followUps(): Promise<FollowUpLead[]> {
  const response = await apiFetch("/api/follow-ups", {
    method: "GET",
  });
  if (!response.ok) throw new Error("Could not load follow-ups");
  const data = await response.json();
  return data.data;
}
