import { apiFetch } from "../../lib/api";



// Saves a call attempt for a lead (the server updates user_leads and contact_logs).
export async function botDraftEmail( { lead_id }: {
  lead_id: string
}) {
  
  const response = await apiFetch("/api/ai-draft-email", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({

lead_id

    }),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => null);
    throw new Error(err?.error ?? "Could not create a draft");
  }

  return await response.json();
}
