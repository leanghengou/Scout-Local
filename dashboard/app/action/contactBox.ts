import { apiFetch } from "../../lib/api";

// One row of the contact_threads view, from GET /api/contact-box (newest last_update first).
export type ContactThread = {
  lead_id: string;
  business_name: string;
  status: string;
  contact_num: number;
  last_update: string | null;
};

export async function contactBox(): Promise<ContactThread[]> {
  const response = await apiFetch("/api/contact-box", {
    method: "GET",
  });
  if (!response.ok) throw new Error("Could not load contact threads");
  const body: { threads: ContactThread[] } = await response.json();
  return body.threads;
}
