import { apiFetch } from "../../lib/api";
// Shape returned by POST /api/call-log.
export type CallLogResponse = {
  message: string;
};

export async function callLog(leadId: string | number): Promise<CallLogResponse> {
  console.log(leadId)
  const response = await apiFetch("/api/call-log", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ lead_id: leadId,  }),
  })
  console.log(leadId)
  if (!response.ok) throw new Error("Could not log the call")
  const body: CallLogResponse = await response.json()
  return body
}