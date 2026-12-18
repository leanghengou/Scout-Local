// Lead score, 0 to 100, calculated in the dashboard from the raw business fields.
// Higher = better lead: weaker website, fewer reviews, lower rating, no opening hours, no phone.
// Pure function: no database, no side effects.

export type ScorableBusiness = {
  website?: string | null;
  review_count?: number | null;
  rating?: number | null;
  phone?: string | null;
  // true = has opening hours, false = missing. Null/undefined = the API did not say (see hours below).
  has_hours?: boolean | null;
};

const SOCIAL_DOMAINS = ['facebook.com', 'fb.com', 'instagram.com', 'linktr.ee'];

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

// Website, up to 35: none = 35, Facebook/Instagram/Linktree = 25, http:// = 15, https = 0.
function websitePoints(website: string | null | undefined): number {
  const url = website?.trim();
  if (!url) return 35;

  const withScheme = /^https?:\/\//i.test(url) ? url : `https://${url}`;
  let host: string;
  try {
    host = new URL(withScheme).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    host = '';
  }
  if (SOCIAL_DOMAINS.some((domain) => host === domain || host.endsWith(`.${domain}`))) return 25;

  if (/^http:\/\//i.test(url)) return 15;
  return 0;
}

// Reviews, up to 25: 0 reviews = 25, 500 or more = 0 (log scale).
function reviewPoints(reviews: number | null | undefined): number {
  const count = Math.max(0, reviews ?? 0);
  return Math.round(25 * Math.max(0, 1 - Math.log10(count + 1) / Math.log10(501)));
}

// Rating, up to 20: 5 stars = 0, 3 stars or less = 20. A missing rating counts as 3.
function ratingPoints(rating: number | null | undefined): number {
  const value = rating ?? 3;
  return Math.round(20 * clamp((5 - value) / 2, 0, 1));
}

// Hours, 10 if opening hours are missing (has_hours === false).
// has_hours is not returned by every route. When it is null/undefined the hours part is
// scored as 0 instead of guessing, so the score can be up to 10 points low for those leads.
function hoursPoints(hasHours: boolean | null | undefined): number {
  return hasHours === false ? 10 : 0;
}

// Phone, 10 if the phone number is missing.
function phonePoints(phone: string | null | undefined): number {
  return phone?.trim() ? 0 : 10;
}

export function scoreLead(business: ScorableBusiness): number {
  const total =
    websitePoints(business.website) +
    reviewPoints(business.review_count) +
    ratingPoints(business.rating) +
    hoursPoints(business.has_hours) +
    phonePoints(business.phone);

  return Math.min(100, total);
}
