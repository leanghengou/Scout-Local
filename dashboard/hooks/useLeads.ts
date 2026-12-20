'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Lead, LeadStatus } from '@/components/LeadMap/types';
import { apiFetch } from '@/lib/api';
import { markCalled } from '@/app/action/local/markCalled';
import { scoreLead } from '@/lib/scoreLead';

// The user's businesses, sorted by score. visibleLeads narrows them to the chosen industry.
export function useLeads(selectedIndustry: number | null) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadLeads = useCallback(
    () =>
      apiFetch('/api/businesses')
        .then((res) => {
          if (!res.ok) throw new Error(`Request failed ${res.status}`);
          return res.json();
        })
        .then(({ data }) => {
          // The API returns the business id as `id`; the dashboard uses `business_id`.
          // The API used to sort by the stored score; the score is now calculated here, so sort here.
          const withIds: Lead[] = data.map((b: { id: string }) => ({ ...b, business_id: b.id }));
          withIds.sort((a, b) => scoreLead(b) - scoreLead(a));
          setLeads(withIds);
        })
        .catch(() => setError('Could not load business')),
    []
  );

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  // Update the lead right after a call is logged, so no reload is needed.
  const onCalled = (businessId: string, status: LeadStatus) =>
    setLeads((current) => markCalled(current, businessId, status));

  // All industries shows every lead.
  const visibleLeads = useMemo(
    () => (selectedIndustry === null ? leads : leads.filter((lead) => lead.industry_id === selectedIndustry)),
    [leads, selectedIndustry]
  );

  return { leads, visibleLeads, error, loadLeads, onCalled };
}
