import { apiFetch } from "../../lib/api";


export async function sendEmail( { lead_id, to, subject, message }: {
  lead_id: string;
  to: string;
  subject: string;
  message: string
}) {
  
  const response = await apiFetch("/api/send-email", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({

lead_id, to, subject, message

    }),
  });
  if (!response.ok) {
    const err = await response.json().catch(() => null);
    throw new Error(err?.error ?? "Submit is not working");
  }

  return await response.json();
}
