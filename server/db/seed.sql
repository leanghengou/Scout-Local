-- Scoutly starter data. Run after schema.sql. Safe to run more than once.

insert into cities (name, region, country_code, lat, lng, zoom) values
  ('Montreal',  'QC', 'CA', 45.5019, -73.5674,  12),
  ('Toronto',   'ON', 'CA', 43.6532, -79.3832,  12),
  ('Vancouver', 'BC', 'CA', 49.2827, -123.1207, 12)
on conflict (name, region, country_code) do nothing;

insert into industries (name, search_term) values
  ('Bike shops',   'bike shop'),
  ('Restaurants',  'restaurant'),
  ('Music stores', 'music store'),
  ('Hair salons',  'hair salon'),
  ('Fashion',      'clothing store'),
  ('Electronics',  'electronics store')
on conflict (name) do nothing;