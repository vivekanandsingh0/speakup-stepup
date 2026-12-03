-- Speak Up Step Up: Supabase Schema for Homepage & Website Pages
-- Note: The interactive game (/game.html) remains 100% offline-first and independent.
-- Run this script once in your Supabase Dashboard -> SQL Editor.

create extension if not exists pgcrypto;

-- 1. Demo / Institution signups from the homepage form (#signup)
create table if not exists public.demo_signups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 120),
  school_or_institute text not null check (char_length(trim(school_or_institute)) between 1 and 200),
  city text not null check (char_length(trim(city)) between 1 and 120),
  phone text not null check (char_length(trim(phone)) between 6 and 40),
  source text not null default 'homepage',
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create index if not exists idx_demo_signups_created_at on public.demo_signups (created_at desc);

alter table public.demo_signups enable row level security;

drop policy if exists "Allow public demo signup inserts" on public.demo_signups;
create policy "Allow public demo signup inserts"
  on public.demo_signups
  for insert
  to anon, authenticated
  with check (
    char_length(trim(name)) > 0
    and char_length(trim(school_or_institute)) > 0
    and char_length(trim(city)) > 0
    and char_length(trim(phone)) >= 6
  );

-- 2. User guide PDF download tracking (homepage / marketing pages)
create table if not exists public.guide_downloads (
  id uuid primary key default gen_random_uuid(),
  asset_name text not null,
  page text not null default 'homepage',
  created_at timestamptz not null default now()
);

create index if not exists idx_guide_downloads_created_at on public.guide_downloads (created_at desc);

alter table public.guide_downloads enable row level security;

drop policy if exists "Allow public guide download inserts" on public.guide_downloads;
create policy "Allow public guide download inserts"
  on public.guide_downloads
  for insert
  to anon, authenticated
  with check (char_length(trim(asset_name)) > 0);

-- 3. Optional CMS / dynamic site content for homepage & other pages
create table if not exists public.site_content (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

drop policy if exists "Allow public site content reads" on public.site_content;
create policy "Allow public site content reads"
  on public.site_content
  for select
  to anon, authenticated
  using (true);
