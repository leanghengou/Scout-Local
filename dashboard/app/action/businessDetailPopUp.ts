import { useEffect, useState } from "react";
import { apiFetch } from "../../lib/api";

export type BusinessDetail = {
  id: string;
  google_place_id: string;
  name: string;
  address: string | null;
  phone: string | null;
  website: string | null;
  rating: number | null;
  review_count: number;
  lead_score: number;
};

// Custom hook: call from a component. Reads businessId from the route.
export function businessDetailPopUp(businessId: string){
  const [data, setData] = useState<BusinessDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!businessId) return;

    let cancelled = false;
    setData(null);
    setError(null);

    apiFetch(`/api/business/${businessId}`, { method: "GET" })
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to fetch data");
        const body = await res.json();
        if (!cancelled) setData(body.data);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to fetch data");
      });

    return () => {
      cancelled = true;
    };
  }, [businessId]);

  return { data, error };
}