import { apiFetch } from "../../lib/api";

// Status stored on the lead (user_leads.status).
export type CallStatus = "called" | "interested" | "not_interested" | "closed";

// What happened on the call, as picked in the call popup.
export type CallOutcome =
  | "no_answer"
  | "left_voicemail"
  | "call_back_later"
  | "interested"
  | "not_interested"
  | "closed_deal";

export type CallLogInput = {
  status: CallStatus;
  outcome: CallOutcome;
  note: string | null;
  // YYYY-MM-DD, or null for no follow-up.
  followUp: string | null;
};

// Shape returned by POST /api/call-log.
export type CallLogResponse = {
  message: string;
};

// Saves a call attempt for a lead (the server updates user_leads and contact_logs).
export async function callLog(
  leadId: string | number,
  { status, outcome, note, followUp }: CallLogInput
): Promise<CallLogResponse> {
  const response = await apiFetch("/api/call-log", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      lead_id: leadId,
      status,
      outcome,
      note,
      follow_up: followUp,
    }),
  });
  if (!response.ok) {
    // Show the server's own error message (e.g. the Supabase error) instead of a generic one.
    const err = await response.json().catch(() => null);
    throw new Error(err?.error ?? "Could not log the call");
  }
  const body: CallLogResponse = await response.json();
  return body;
}
