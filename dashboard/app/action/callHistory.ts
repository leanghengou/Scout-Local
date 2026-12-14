import { apiFetch } from "../../lib/api";
import type { ContactLog } from "@/components/Lead/LeadTable/tabs/CallHistory";

// Shape returned by GET /api/history.
export type CallHistoryResponse = {
  message: string;
  data: ContactLog[];
};

export async function callHistory(): Promise<ContactLog[]> {
  const response = await apiFetch("/api/history", {
    method: "GET",
  });
  if (!response.ok) throw new Error("Could not load call history");
  const body: CallHistoryResponse = await response.json();
  return body.data;
}
