import { apiFetch } from "../../lib/api";
export async function callLog(leadId: string | number) {
  console.log(leadId)
  const response = await apiFetch("/api/call-log", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ lead_id: leadId,  }),
  })
  console.log(leadId)
  if (!response.ok) throw new Error("Could not log the call")
  return response.json()
}