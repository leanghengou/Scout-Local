'use client';

import { Suspense, useEffect, useRef, useState, type RefObject } from 'react';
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
import MessageComposer from './components/MessageComposer';
import { getGmailStatus } from '@/app/action/gmailConnection'

// Scrollable message list in the thread pane. It takes the space the composer leaves.
function ThreadMessages({ calls, listRef }: { calls: CallEntry[]; listRef: RefObject<HTMLDivElement | null> }) {
  return (
    // column-reverse pins the scroll to the bottom (newest message), so the newest
    // message stays just above the composer when it expands. The grey background lives
    // on the list so it fills the space above the composer; CallHistory's own background
    // is made transparent so the two don't stack.
    <div ref={listRef} className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto bg-neutral-100 [&>div>*]:bg-transparent">
      <div className="flex w-full flex-col">
        <CallHistory calls={calls} />
      </div>
    </div>
  );
}

function ContactLogContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [allBusinesses, setAllBusinesses] = useState<Business[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [thread, setThread] = useState<CallEntry[]>([]);
  const [details, setDetails] = useState<ThreadBusiness>(null);
  const [isConnected, setIsConnected] = useState<boolean | null>(null)
  const threadListRef = useRef<HTMLDivElement | null>(null);

  // Keep the thread on the newest message when the composer opens. The list is
  // flex-col-reverse, so the bottom (newest) is scrollTop 0.
  function scrollThreadToNewest() {
    const list = threadListRef.current;
    if (list) list.scrollTop = 0;
  }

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

  // Whether the user has connected Gmail. A failed check counts as not connected.
  useEffect(() => {
    getGmailStatus()
      .then(setIsConnected)
      .catch(() => setIsConnected(false));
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

          <section className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
            {selectedBusiness ? (
              <>
                <BusinessHeader business={selectedBusiness} details={details} />
                <ThreadMessages calls={thread} listRef={threadListRef} />
                {isConnected ?  <MessageComposer leadId={selectedBusiness.leadId ?? ''} subject={`Re: ${selectedBusiness.name}`} onOpen={scrollThreadToNewest} /> : <GmailConnectCard />}
            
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
      <ContactLogContent  />
    </Suspense>
  );
}
