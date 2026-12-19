'use client';

import { useCallback, useRef, useState } from 'react';
import { getIndustries, type Industry } from '@/app/action/getIndustries';

// Industries in one city, with the city's total. Only the latest request for a city is applied.
export function useIndustries() {
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [industryTotal, setIndustryTotal] = useState(0);
  // Each request gets a number, so a slow response for an old city is ignored.
  const requestNumber = useRef(0);

  const loadIndustries = useCallback(async (cityId: number) => {
    const requestId = ++requestNumber.current;
    try {
      const result = await getIndustries(cityId);
      if (requestId !== requestNumber.current) return;
      setIndustries(result.data);
      setIndustryTotal(result.total);
    } catch (error) {
      if (requestId !== requestNumber.current) return;
      console.error(error);
      setIndustries([]);
      setIndustryTotal(0);
    }
  }, []);

  return { industries, industryTotal, loadIndustries };
}
