-- Per city, plus one "All cities" row (city_id IS NULL), for the signed-in user's Overview city cards.
-- The city rows are the same as before. The All cities row adds up the city rows in SQL, so the app does no sums.
-- security_invoker means the businesses/cities/industries/user_leads RLS applies, and auth.uid() limits the leads to the signed-in user.

CREATE OR REPLACE VIEW overview_city_stats WITH (security_invoker = true) AS
WITH per_industry AS (
  SELECT b_1.city_id, i.name AS industry, count(*) AS businesses
  FROM businesses b_1
  JOIN industries i ON i.id = b_1.industry_id
  GROUP BY b_1.city_id, i.name
),
per_city AS (
  SELECT
    b.city_id,
    c.name AS city_name,
    count(*) AS businesses,
    count(*) FILTER (WHERE ul.status IS NOT NULL AND ul.status <> 'not_contacted') AS contacted,
    count(*) FILTER (WHERE ul.status = 'called') AS called,
    count(*) FILTER (WHERE lower(ul.status) = 'interested') AS interested,
    count(*) FILTER (WHERE ul.status = 'not_interested') AS not_interested,
    count(*) FILTER (WHERE ul.status = 'closed') AS closed,
    (SELECT jsonb_agg(jsonb_build_object('name', p.industry, 'businesses', p.businesses) ORDER BY p.businesses DESC)
       FROM per_industry p
      WHERE p.city_id = b.city_id) AS industries
  FROM businesses b
  JOIN cities c ON c.id = b.city_id
  LEFT JOIN user_leads ul ON ul.business_id = b.id AND ul.user_id = auth.uid()
  GROUP BY b.city_id, c.name
)
SELECT city_id, city_name, businesses, contacted, called, interested, not_interested, closed, industries
FROM per_city
UNION ALL
-- All cities: totals of the city rows. Industries are the distinct industry names across all cities,
-- with their business counts added up, so the length of this array is the distinct industry count.
SELECT
  NULL::bigint AS city_id,
  'All cities'::text AS city_name,
  sum(businesses)::bigint,
  sum(contacted)::bigint,
  sum(called)::bigint,
  sum(interested)::bigint,
  sum(not_interested)::bigint,
  sum(closed)::bigint,
  (SELECT jsonb_agg(jsonb_build_object('name', t.name, 'businesses', t.businesses) ORDER BY t.businesses DESC)
     FROM (
       SELECT i.name, count(*) AS businesses
       FROM businesses b
       JOIN industries i ON i.id = b.industry_id
       GROUP BY i.name
     ) t) AS industries
FROM per_city;
