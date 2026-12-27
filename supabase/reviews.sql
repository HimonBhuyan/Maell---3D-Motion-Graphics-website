-- Run this once in your Supabase SQL Editor to enable shared global reviews on Vercel.
-- Then add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel Project Settings -> Environment Variables.

create table if not exists public.maello_reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  business text default '' check (char_length(business) <= 70),
  service text not null,
  rating smallint not null check (rating between 1 and 5),
  comment text not null check (char_length(comment) between 10 and 500),
  published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.maello_reviews enable row level security;

create policy "Public can read published Maello reviews"
  on public.maello_reviews
  for select
  using (published = true);
