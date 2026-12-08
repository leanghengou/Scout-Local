'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import type { Lead } from '@/components/LeadMap';
import { apiFetch } from '@/lib/api';
import SignOutButton from '@/components/SignOutButton';
import Sidebar from '@/components/Sidebar';
import LeadTable from '@/components/LeadTable';

const LeadMap = dynamic(() => import('@/components/LeadMap'), { ssr: false });

export default function Home() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [error, setError] = useState<string | null>(null);




// useEffect(() => {
//   apiFetch("/api/testing", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({
//       texttest: "hair salons",
//       numbertest: 123 // Must be a number to match your SQL column
//     }),
//   })
//     .then((res) => res.json())
//     .then((data) => console.log(data)) // Or setLeads(data.data)
//     .catch(() => setError("Could not reach the APIdadas"));
// }, []);

useEffect(()=>{
  apiFetch("/api/scans", 
    { 
method: "POST",
body: JSON.stringify({
 industry: "hair salons", location: "Montreal"
})}).then((res) => res.json())
  .then((data) => setLeads(data.leads))
  .catch(() => setError("Could not reach the API"));
}, [])

  return (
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
          <LeadTable leads={leads} />
        </div>
      </div>
    </main>
  );
}