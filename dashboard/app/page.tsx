'use client';

import dynamic from 'next/dynamic';
import { Suspense, useEffect, useState } from 'react';
import type { Lead, LeadStatus } from '@/components/LeadMap/types';
import { apiFetch } from '@/lib/api';
import { markCalled } from '@/app/action/local/markCalled';
import { getCities, type City } from '@/app/action/getCities';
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

  // Update the lead right after a call is logged, so no reload is needed.
  const onCalled = (businessId: string, status: LeadStatus) =>
    setLeads((current) => markCalled(current, businessId, status));

  // Load the cities once, and start on Montreal (or the first city if Montreal is missing).
  useEffect(() => {
    getCities()
      .then((list) => {
        setCities(list);
        setSelectedCity(list.find((city) => city.name === DEFAULT_CITY) ?? list[0] ?? null);
      })
      .catch((error) => {
        console.error(error);
        setCitiesError(true);
      });
  }, []);

  useEffect(() => {
    apiFetch('/api/businesses')
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed ${res.status}`);
        return res.json();
      })
      .then(({ data }) => {
        // The API returns the business id as `id`; the dashboard uses `business_id`.
        setLeads(data.map((b: { id: string }) => ({ ...b, business_id: b.id })));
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
            onSelectCity={setSelectedCity}
          />

        <div className="flex min-h-0 min-w-0 flex-1 gap-4 p-4">
          <div className="relative isolate min-w-0 flex-1 overflow-hidden rounded-2xl border border-neutral-200">
            {error && <p>{error}</p>}
            <LeadMap leads={leads} onCalled={onCalled} selectedCity={selectedCity} />
          </div>
          <div className="flex min-h-0 w-[440px] shrink-0 flex-col">
            <Suspense fallback={null}>
              <LeadTable leads={leads} />
            </Suspense>
          </div>
        </div>
        </div>
      </main>
    </SavedLeadsProvider>
  );
}
