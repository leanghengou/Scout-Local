'use client';

import { useEffect, useState } from 'react';
import { getAllIndustries, type MarketIndustry } from '@/app/action/getAllIndustries';

// Loads the industries from the database once, for the Add market popup.
export function useMarketIndustries() {
  const [industries, setIndustries] = useState<MarketIndustry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getAllIndustries()
      .then((list) => {
        if (!cancelled) setIndustries(list);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load industries');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { industries, loading, error };
}
