'use client';

import { Suspense, useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import Sidebar from '@/components/Sidebar/Sidebar';
import { contactBox } from '@/app/action/contactBox';
import { contactMessageDetail, type ThreadBusiness } from '@/app/action/contactMessageDetail';
import type { Business, CallEntry } from './constants';
import { CONTACT_LOG_TEXT } from './constants';
import { buildBusinesses, threadLogToCallEntry } from './mapData';
import BusinessFilter from './components/BusinessFilter';
import BusinessHeader from './components/BusinessHeader';
import CallHistory from './components/CallHistory';
import GmailConnectCard from './components/GmailConnectCard';

function ContactLogContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [allBusinesses, setAllBusinesses] = useState<Business[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [thread, setThread] = useState<CallEntry[]>([]);
  const [details, setDetails] = useState<ThreadBusiness>(null);

  // The lead id in the URL (?lead=...), if any.
  const leadParam = searchParams.get(CONTACT_LOG_TEXT.leadParam);

  // Business list from /api/contact-box (contact_threads view, sorted in SQL).
  useEffect(() => {
    contactBox()
      .then((threads) => {
        setAllBusinesses(buildBusinesses(threads));
        setLoadState('ready');
      })
      .catch(() => setLoadState('error'));
  }, []);

  // Opening the page with ?lead=... or using back/forward selects the business that lead belongs to.
  useEffect(() => {
    if (!leadParam) return;
    const match = allBusinesses.find((business) => business.leadId === leadParam);
    if (match) setSelectedId(match.id);
  }, [leadParam, allBusinesses]);

  // Clicking a business puts its lead id in the URL. A business with no lead clears the parameter.
  function selectBusiness(id: string) {
    const business = allBusinesses.find((b) => b.id === id);
    if (!business) return;
    setSelectedId(id);
    const url = business.leadId
      ? `${pathname}?${CONTACT_LOG_TEXT.leadParam}=${encodeURIComponent(business.leadId)}`
      : pathname;
    router.replace(url, { scroll: false });
  }

  const selectedBusiness = allBusinesses.find((business) => business.id === selectedId) ?? allBusinesses[0];
  const selectedLeadId = selectedBusiness?.leadId ?? null;

  // Calls, emails and contact details for the selected business, from /api/contact-box/:userLeadId.
  useEffect(() => {
    setThread([]);
    setDetails(null);
    if (!selectedLeadId) return;

    let active = true;
    contactMessageDetail(selectedLeadId)
      .then((body) => {
        if (!active) return;
        setThread(body.logs.map(threadLogToCallEntry));
        setDetails(body.business);
      })
      .catch(() => {
        if (active) setThread([]);
      });
    return () => {
      active = false;
    };
  }, [selectedLeadId]);

  const statusMessage =
    loadState === 'loading'
      ? CONTACT_LOG_TEXT.loading
      : loadState === 'error'
        ? CONTACT_LOG_TEXT.loadError
        : allBusinesses.length === 0
          ? CONTACT_LOG_TEXT.noBusinesses
          : null;

  return (
    <main style={{ height: '100vh', display: 'flex' }}>
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col p-6">
        <h1 className="mb-4 text-xl font-semibold tracking-tight text-neutral-900">{CONTACT_LOG_TEXT.pageTitle}</h1>

        <div className="flex min-h-0 flex-1 overflow-hidden rounded-2xl border border-neutral-200 bg-white">
          <BusinessFilter
            businesses={allBusinesses}
            selectedId={selectedBusiness?.id ?? ''}
            onSelect={selectBusiness}
          />

          <section className="flex min-w-0 flex-1 flex-col">
            {selectedBusiness ? (
              <>
                <BusinessHeader business={selectedBusiness} details={details} />
                <CallHistory calls={thread} />
                <GmailConnectCard />
              </>
            ) : (
              <p className="pt-10 text-center text-xs text-neutral-400">{statusMessage}</p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

// useSearchParams needs a Suspense boundary (see the Next.js docs for useSearchParams).
export default function ContactLogPage() {
  return (
    <Suspense fallback={null}>
      <ContactLogContent />
    </Suspense>
  );
}
