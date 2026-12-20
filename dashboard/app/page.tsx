'use client';

import dynamic from 'next/dynamic';
import { Suspense, useCallback, useMemo, useState } from 'react';
import type { City } from '@/app/action/getCities';
import Sidebar from '@/components/Sidebar/Sidebar';
import LeadTable from '@/components/Lead/LeadTable/LeadTable';
import MotivationalHomepage from '@/components/MotivationalHomepage/MotivationalHomepage';
import { SavedLeadsProvider } from '@/components/Lead/LeadTable/SavedLeadsProvider';
import { useCitySelection } from '@/hooks/useCitySelection';
import { useIndustries } from '@/hooks/useIndustries';
import { useLeads } from '@/hooks/useLeads';

const LeadMap = dynamic(() => import('@/components/LeadMap/LeadMap'), { ssr: false });

export default function Home() {
  // Industry id to filter by, or null for All industries.
  const [selectedIndustry, setSelectedIndustry] = useState<number | null>(null);
  const { industries, industryTotal, loadIndustries } = useIndustries();
  const { leads, visibleLeads, error, loadLeads, onCalled } = useLeads(selectedIndustry);

  // City change: reset the industry chip to All industries and load that city's industries.
  const onCityChosen = useCallback(
    (city: City) => {
      setSelectedIndustry(null);
      loadIndustries(city.id);
    },
    [loadIndustries]
  );
  const { cities, citiesError, selectedCity, chooseCityFromMenu } = useCitySelection(onCityChosen);

  // The lead table shows only the selected city's businesses (and the industry chip narrows them further).
  // cityBusinessIds covers every industry in the city, so follow-ups and history are filtered by city only.
  const cityId = selectedCity?.id ?? null;
  const tableLeads = useMemo(
    () => visibleLeads.filter((lead) => lead.city_id === cityId),
    [visibleLeads, cityId]
  );
  const cityBusinessIds = useMemo(
    () => new Set(leads.filter((lead) => lead.city_id === cityId).map((lead) => lead.business_id)),
    [leads, cityId]
  );

  // After a market is scanned: reload the city's industry counts and the businesses list.
  const onMarketAdded = useCallback(() => {
    if (selectedCity) loadIndustries(selectedCity.id);
    loadLeads();
  }, [selectedCity, loadIndustries, loadLeads]);

  return (
    <SavedLeadsProvider>
      <main style={{ height: '100vh', display: 'flex' }}>
        <Sidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <MotivationalHomepage
            cities={cities}
            citiesError={citiesError}
            selectedCity={selectedCity}
            onSelectCity={chooseCityFromMenu}
            industries={industries}
            industryTotal={industryTotal}
            selectedIndustry={selectedIndustry}
            onSelectIndustry={setSelectedIndustry}
            onMarketAdded={onMarketAdded}
          />

          <div className="flex min-h-0 min-w-0 flex-1 gap-4 p-4">
            <div className="relative isolate min-w-0 flex-1 overflow-hidden rounded-2xl border border-neutral-200">
              {error && <p>{error}</p>}
              <LeadMap
                leads={visibleLeads}
                onCalled={onCalled}
                selectedCity={selectedCity}
                onZoneScanned={onMarketAdded}
              />
            </div>
            <div className="flex min-h-0 w-[520px] shrink-0 flex-col">
              <Suspense fallback={null}>
                <LeadTable
                  leads={tableLeads}
                  city={selectedCity}
                  cities={cities}
                  onSelectCity={chooseCityFromMenu}
                  cityBusinessIds={cityBusinessIds}
                />
              </Suspense>
            </div>
          </div>
        </div>
      </main>
    </SavedLeadsProvider>
  );
}
