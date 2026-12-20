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
  // Optional until the API provides them. Missing = unknown, so nothing is shown.
  phone?: string | null;
  // The business's industry (industries.id), used by the industry chips to filter leads.
  industry_id?: number | null;
  // The city the business was scanned in (cities.id). Comes with GET /api/businesses.
  city_id?: number | null;
  // True if the business has opening hours. Only GET /api/businesses returns it. Used by scoreLead.
  has_hours?: boolean | null;
  status?: LeadStatus;
  // Opening and closing time as "HH:MM". Not stored yet, so they're usually missing.
  open_time?: string | null;
  close_time?: string | null;
  // Whether the lead is in the Saved list. Not returned by the API yet.
  saved?: boolean | null;
  // True once this user has logged a call to the lead (from the API, or after a save).
  called?: boolean | null;
  // Number of logged calls, and ISO time of the newest one (or null).
  call_count?: number;
  last_called_at?: string | null;
};
