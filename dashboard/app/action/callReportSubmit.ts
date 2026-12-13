import { apiFetch } from "../../lib/api";



// Saves a call attempt for a lead (the server updates user_leads and contact_logs).
export async function callReportSubmit( { business_id, note, outcome, pickedDate, followUp }: {
  business_id: string;
  note: string;
  outcome: string;
  pickedDate: string;
  followUp:string
}) {
  
  const response = await apiFetch("/api/report-submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({

business_id, note, outcome,pickedDate, followUp

    }),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => null);
    throw new Error(err?.error ?? "Submit is not working");
  }

  return await response.json();
}
