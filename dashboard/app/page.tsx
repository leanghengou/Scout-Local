'use client';

import dynamic from 'next/dynamic';
import { Suspense, useEffect, useState } from 'react';
import type { Lead } from '@/components/LeadMap';
import { apiFetch } from '@/lib/api';
import SignOutButton from '@/components/SignOutButton';
import Sidebar from '@/components/Sidebar';
import LeadTable from '@/components/LeadTable';
import { SavedLeadsProvider } from '@/components/SavedLeadsProvider';

const LeadMap = dynamic(() => import('@/components/LeadMap'), { ssr: false });

export default function Home() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [error, setError] = useState<string | null>(null);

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

        <div className="flex min-w-0 flex-1 gap-4 p-4">
          <div className="relative min-w-0 flex-1 overflow-hidden rounded-2xl border border-neutral-200">
            <div style={{ position: 'absolute', top: 16, right: 16, zIndex: 1000 }}>
              <SignOutButton />
            </div>
            {error && <p>{error}</p>}
            <LeadMap leads={leads} />
          </div>
          <div className="flex min-h-0 w-[440px] shrink-0 flex-col">
            <Suspense fallback={null}>
              <LeadTable leads={leads} />
            </Suspense>
          </div>
        </div>
      </main>
    </SavedLeadsProvider>
  );
}
