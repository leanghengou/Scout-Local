import { apiFetch } from "../../lib/api";

// Shape returned by GET /api/gmail/status.
export type GmailStatusConnection = {
  connected: boolean;
};

// Whether the signed-in user has connected their Gmail account.
export async function getGmailStatus(): Promise<boolean> {
  const response = await apiFetch("/api/auth/google-connected", {
    method: "GET",
  });
  if (!response.ok) throw new Error("Could not load Gmail status");
  const body: GmailStatusConnection = await response.json();
  return body.connected;
}
