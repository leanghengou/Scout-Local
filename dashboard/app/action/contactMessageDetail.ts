import { apiFetch } from "../../lib/api";

// Shape returned by GET /api/history.
export type ThreadLog = {
  log_id: string;
  lead_id: string;
  business_name: string;
  status: string;
  outcome: string | null;
  notes: string | null;
  method: string;
  contact_date: string;
};


// The business's contact details, shown under its name in the header.
export type ThreadBusiness = {
  address: string | null;
  phone: string | null;
  email: string | null;
} | null;

type ThreadLogsResponse = {
  logs: ThreadLog[];
  business: ThreadBusiness;
};

export async function contactMessageDetail(userLeadId: string): Promise<ThreadLogsResponse> {
  const response = await apiFetch(`/api/contact-box/${userLeadId}`, {
    method: "GET",
  });
  if (!response.ok) throw new Error("Could not load call history");
  return response.json();
}
