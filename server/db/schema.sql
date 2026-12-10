-- Scoutly database schema (Supabase / Postgres)
-- Users come from Supabase Auth (auth.users), so there is no user table here.
-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run.

-- ---------- Lookup tables ----------

create table cities (
  id            bigint generated always as identity primary key,
  name          text not null,
  region        text not null,               -- province, state, etc.
  country_code  char(2) not null,            -- e.g. CA, US
  lat           double precision not null,   -- map centre
  lng           double precision not null,
  zoom          smallint not null default 12,
  unique (name, region, country_code)
);

create table industries (
  id           bigint generated always as identity primary key,
  name         text not null unique,         -- label shown in the app
  search_term  text not null                 -- text sent to Google
);

-- ---------- Shared Google data (the cache) ----------

create table businesses (
  id               uuid primary key default gen_random_uuid(),
  google_place_id  text not null unique,
  city_id          bigint not null references cities (id),
  industry_id      bigint not null references industries (id),
  name             text not null,
  address          text,
  phone            text,
  website          text,
  email            text,                     -- optional, Google doesn't provide it
  maps_url         text,
  rating           numeric(2, 1),
  review_count     integer not null default 0,
  has_hours        boolean not null default false,
  business_status  text,
  lat              double precision not null,
  lng              double precision not null,
  lead_score       smallint not null default 0 check (lead_score between 0 and 100),
  last_fetched_at  timestamptz not null default now(),
  created_at       timestamptz not null default now()
);

create table fetch_log (
  id            uuid primary key default gen_random_uuid(),
  city_id       bigint not null references cities (id),
  industry_id   bigint not null references industries (id),
  fetched_at    timestamptz not null default now(),
  result_count  integer not null default 0
);

-- ---------- Per-user data ----------

-- Which city + industry combos each user works on
create table user_markets (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users (id) on delete cascade,
  city_id      bigint not null references cities (id),
  industry_id  bigint not null references industries (id),
  created_at   timestamptz not null default now(),
  unique (user_id, city_id, industry_id)
);

-- Each user's private progress on a business
create table user_leads (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users (id) on delete cascade,
  business_id     uuid not null references businesses (id) on delete cascade,
  status          text not null default 'not_contacted'
                  check (status in ('not_contacted', 'called', 'interested', 'not_interested', 'closed')),
  notes           text,
  follow_up_date  date,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (user_id, business_id)
);

-- Every call, email or visit
create table contact_logs (
  id            uuid primary key default gen_random_uuid(),
  user_lead_id  uuid not null references user_leads (id) on delete cascade,
  user_id       uuid not null references auth.users (id) on delete cascade,
  contacted_at  timestamptz not null default now(),
  method        text not null check (method in ('call', 'email', 'visit')),
  outcome       text,
  notes         text
);

-- Version 2: Stripe subscriptions
create table subscriptions (
  id                      uuid primary key default gen_random_uuid(),
  user_id                 uuid not null unique references auth.users (id) on delete cascade,
  stripe_customer_id      text unique,
  stripe_subscription_id  text unique,
  plan                    text not null default 'free',
  status                  text not null default 'active',
  current_period_end      timestamptz
);

-- ---------- Lock down the public Data API ----------
-- Express talks to the database directly, so the browser never needs table access.
-- RLS with no policies blocks the public API completely; Express is unaffected.

alter table cities        enable row level security;
alter table industries    enable row level security;
alter table businesses    enable row level security;
alter table fetch_log     enable row level security;
alter table user_markets  enable row level security;
alter table user_leads    enable row level security;
alter table contact_logs  enable row level security;
alter table subscriptions enable row level security;



















--------Connect profile with Auth supabase -------------------

  create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (user_id, name, phone)
  values (
    new.id,
    new.raw_user_meta_data ->> 'display_name',
    new.raw_user_meta_data ->> 'phone'
  );
  return new;
end;
$$;