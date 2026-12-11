import { apiFetch } from "../../lib/api";

// Shape returned by POST /api/save-lead.
export type SavedLeadLog = {
  message: string;
};

// Sets the saved state of a lead on the server (true = saved, false = unsaved).
export async function saveLead(leadId: string | number, saved: boolean): Promise<SavedLeadLog> {
  const response = await apiFetch("/api/save-lead", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ lead_id: leadId, saved }),
  });
  if (!response.ok) throw new Error("Could not log save lead");
  const body: SavedLeadLog = await response.json();
  return body;
}
