-- Run this once in Supabase Dashboard > SQL Editor.
create table if not exists public.site_content (
  id integer primary key check (id = 1),
  data jsonb not null,
  updated_at timestamptz not null default now()
);
create table if not exists public.site_projects (
  slug text primary key,
  data jsonb not null,
  created_at timestamptz not null default now()
);
create table if not exists public.site_meta (
  key text primary key,
  value jsonb not null
);
create table if not exists public.admin_users (
  username text primary key,
  password_hash text not null,
  is_default boolean not null default true
);
-- Keep all tables private. The service role key is used only by Vercel server-side functions.
alter table public.site_content enable row level security;
alter table public.site_projects enable row level security;
alter table public.site_meta enable row level security;
alter table public.admin_users enable row level security;
-- Do not create public policies for these tables.
-- In Supabase Storage, create a bucket named: portfolio-images
-- Set the bucket to Public so portfolio image URLs can be displayed.
