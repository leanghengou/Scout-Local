-- Per city and industry, plus an "All cities" block (city_id IS NULL) that adds up each industry across cities,
-- for the signed-in user's Overview "My markets" table.
-- security_invoker means the businesses/industries/user_leads RLS applies, and auth.uid() limits the leads to the signed-in user.
-- Businesses with no industry are grouped as 'Unknown', as the old route did.

CREATE OR REPLACE VIEW overview_market_stats WITH (security_invoker = true) AS
WITH per_market AS (
  SELECT
    b.city_id,
    COALESCE(i.name, 'Unknown') AS industry,
    count(DISTINCT b.id) AS businesses,
    count(ul.id) FILTER (WHERE ul.status IS NOT NULL AND ul.status <> 'not_contacted') AS contacted,
    count(ul.id) FILTER (WHERE ul.status = 'called') AS called,
    count(ul.id) FILTER (WHERE ul.status = 'interested') AS interested,
    count(ul.id) FILTER (WHERE ul.status = 'not_interested') AS not_interested,
    count(ul.id) FILTER (WHERE ul.status = 'closed') AS closed
  FROM businesses b
  LEFT JOIN industries i ON i.id = b.industry_id
  LEFT JOIN user_leads ul ON ul.business_id = b.id AND ul.user_id = auth.uid()
  GROUP BY b.city_id, COALESCE(i.name, 'Unknown')
)
-- contact_rate: contacted as a percent of businesses. success_rate: interested as a percent of contacted. Whole numbers, NULL when the divisor is 0.
SELECT city_id, industry, businesses, contacted, called, interested, not_interested, closed,
  round(100.0 * contacted / nullif(businesses, 0))::int AS contact_rate,
  round(100.0 * interested / nullif(contacted, 0))::int AS success_rate
FROM per_market
UNION ALL
-- All cities: each industry added up across the cities. city_id is NULL for these rows.
SELECT
  NULL::bigint AS city_id,
  industry,
  sum(businesses)::bigint,
  sum(contacted)::bigint,
  sum(called)::bigint,
  sum(interested)::bigint,
  sum(not_interested)::bigint,
  sum(closed)::bigint,
  round(100.0 * sum(contacted) / nullif(sum(businesses), 0))::int,
  round(100.0 * sum(interested) / nullif(sum(contacted), 0))::int
FROM per_market
GROUP BY industry;

-- Same grant as the other overview views: signed-in users can read it, anonymous users cannot.
GRANT SELECT ON overview_market_stats TO authenticated;
