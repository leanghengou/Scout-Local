import { apiFetch } from "../../lib/api";

// Shape returned by GET /api/auth/google.
export type ConnectGmailResponse = {
  url: string;
};

export async function connectGmail(): Promise<string> {
  const response = await apiFetch("/api/auth/google");
  if (!response.ok) throw new Error("Could not load auth url.");
  const info: ConnectGmailResponse = await response.json();
  return info.url;
}