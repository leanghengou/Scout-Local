import { apiFetch } from "../../lib/api";

// One business from GET /api/businesses, with this user's lead status and call totals.
export type BusinessRow = {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  website: string | null;
  rating: number | null;
  review_count: number;
  has_hours: boolean;
  lead_id: string | null; // user_leads.id, passed to the call thread route
  status: string; // user_leads.status: not_contacted | called | interested | not_interested | closed
  call_count: number;
  last_called_at: string | null;
};

export async function businesses(): Promise<BusinessRow[]> {
  const response = await apiFetch("/api/businesses", {
    method: "GET",
  });
  if (!response.ok) throw new Error("Could not load businesses");
  const body: { data: BusinessRow[] } = await response.json();
  return body.data;
}
