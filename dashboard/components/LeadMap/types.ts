export type LeadStatus = 'not_contacted' | 'called' | 'interested' | 'not_interested' | 'closed';

export type Lead = {
  business_id: string;
  google_place_id: string;
  name: string;
  address: string;
  website: string | null;
  rating: number | null;
  review_count: number;
  lat: number;
  lng: number;
  phone?: string | null;
  industry_id?: number | null;
  city_id?: number | null;
  has_hours?: boolean | null;
  status?: LeadStatus;
  open_time?: string | null;
  close_time?: string | null;
  saved?: boolean | null;
  called?: boolean | null;
  call_count?: number;
  last_called_at?: string | null;
};
