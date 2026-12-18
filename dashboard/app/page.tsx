'use client';

import dynamic from 'next/dynamic';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Lead, LeadStatus } from '@/components/LeadMap/types';
import { apiFetch } from '@/lib/api';
import { markCalled } from '@/app/action/local/markCalled';
import { scoreLead } from '@/lib/scoreLead';
import { getCities, type City } from '@/app/action/getCities';
import { getIndustries, type Industry } from '@/app/action/getIndustries';
import Sidebar from '@/components/Sidebar/Sidebar';
import LeadTable from '@/components/Lead/LeadTable/LeadTable';
import MotivationalHomepage from '@/components/MotivationalHomepage/MotivationalHomepage';
import { SavedLeadsProvider } from '@/components/Lead/LeadTable/SavedLeadsProvider';

const LeadMap = dynamic(() => import('@/components/LeadMap/LeadMap'), { ssr: false });

const DEFAULT_CITY = 'Montreal';

export default function Home() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [cities, setCities] = useState<City[]>([]);
  const [citiesError, setCitiesError] = useState(false);
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  // Industry id to filter by, or null for All industries.
  const [selectedIndustry, setSelectedIndustry] = useState<number | null>(null);
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [industryTotal, setIndustryTotal] = useState(0);
  // Each industry request gets a number, so a slow response for an old city is ignored.
  const industryRequest = useRef(0);

  // Update the lead right after a call is logged, so no reload is needed.
  const onCalled = (businessId: string, status: LeadStatus) =>
    setLeads((current) => markCalled(current, businessId, status));

  const loadIndustries = useCallback(async (cityId: number) => {
    const requestId = ++industryRequest.current;
    try {
      const result = await getIndustries(cityId);
      if (requestId !== industryRequest.current) return;
      setIndustries(result.data);
      setIndustryTotal(result.total);
    } catch (error) {
      if (requestId !== industryRequest.current) return;
      console.error(error);
      setIndustries([]);
      setIndustryTotal(0);
    }
  }, []);

  // City change: select the city, reset the chip to All industries, and load that city's industries.
  const chooseCity = useCallback(
    (city: City) => {
      setSelectedCity(city);
      setSelectedIndustry(null);
      loadIndustries(city.id);
    },
    [loadIndustries]
  );

  // Load the cities once, and start on Montreal (or the first city if Montreal is missing).
  useEffect(() => {
    getCities()
      .then((list) => {
        setCities(list);
        const start = list.find((city) => city.name === DEFAULT_CITY) ?? list[0] ?? null;
        if (start) chooseCity(start);
      })
      .catch((error) => {
        console.error(error);
        setCitiesError(true);
      });
  }, [chooseCity]);

  // Leads for the chosen industry. All industries shows every lead.
  const visibleLeads = useMemo(
    () => (selectedIndustry === null ? leads : leads.filter((lead) => lead.industry_id === selectedIndustry)),
    [leads, selectedIndustry]
  );

  useEffect(() => {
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
      .catch(() => setError('Could not load business'));
  }, []);

  return (
    <SavedLeadsProvider>
      <main style={{ height: '100vh', display: 'flex' }}>
        <Sidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <MotivationalHomepage
            cities={cities}
            citiesError={citiesError}
            selectedCity={selectedCity}
            onSelectCity={chooseCity}
            industries={industries}
            industryTotal={industryTotal}
            selectedIndustry={selectedIndustry}
            onSelectIndustry={setSelectedIndustry}
          />

        <div className="flex min-h-0 min-w-0 flex-1 gap-4 p-4">
          <div className="relative isolate min-w-0 flex-1 overflow-hidden rounded-2xl border border-neutral-200">
            {error && <p>{error}</p>}
            <LeadMap leads={visibleLeads} onCalled={onCalled} selectedCity={selectedCity} />
          </div>
          <div className="flex min-h-0 w-[440px] shrink-0 flex-col">
            <Suspense fallback={null}>
              <LeadTable leads={visibleLeads} />
            </Suspense>
          </div>
        </div>
        </div>
      </main>
    </SavedLeadsProvider>
  );
}
