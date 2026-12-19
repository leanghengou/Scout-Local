'use client';

import { useState } from 'react';
import type { ScanRequest } from '@/app/action/scanMarket';

// Runs the scan requests one after another. Tracks the busy state and any error message.
// onDone runs after every request has succeeded.
export function useScanRunner(onSearch: (requests: ScanRequest[]) => Promise<void>, onDone: () => void) {
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  async function run(requests: ScanRequest[]) {
    setSearching(true);
    setSearchError(null);
    try {
      await onSearch(requests);
      onDone();
    } catch (error) {
      setSearchError(error instanceof Error ? error.message : 'Search failed');
      setSearching(false);
    }
  }

  return { searching, searchError, run };
}
