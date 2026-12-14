import type { Lead, LeadStatus } from '@/components/LeadMap/types';

// Returns the leads with one business updated after a call is logged:
// new status, called flag, one more call, and the time of the call.
export function markCalled(leads: Lead[], businessId: string, status: LeadStatus): Lead[] {
  return leads.map((lead) =>
    lead.business_id === businessId
      ? {
          ...lead,
          status,
          called: true,
          call_count: (lead.call_count ?? 0) + 1,
          last_called_at: new Date().toISOString(),
        }
      : lead
  );
}
