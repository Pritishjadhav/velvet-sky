-- Velvet Sky — Privacy-Friendly Visitor Tracking Schema
-- Run this in your Supabase Project -> SQL Editor

create table if not exists public.visitor_logs (
  id bigint generated always as identity primary key,
  visited_at timestamptz not null default now(),
  session_id text,
  device_type text not null check (device_type in ('Mobile', 'Tablet', 'Desktop')),
  device_model text not null default 'Unknown Model',
  browser text not null default 'Unknown',
  os text not null default 'Unknown',
  country text not null default 'Unknown',
  city text not null default 'Unknown',
  page_path text not null default '/',
  referrer text not null default 'Direct'
);

-- Indexes for fast dashboard queries & filtering
create index if not exists idx_visitor_logs_visited_at
  on public.visitor_logs (visited_at desc);

create index if not exists idx_visitor_logs_device_type
  on public.visitor_logs (device_type);

create index if not exists idx_visitor_logs_page_path
  on public.visitor_logs (page_path);

-- Enable Row Level Security with NO public policies.
-- Only Vercel Serverless Functions using SUPABASE_SERVICE_ROLE_KEY can read/write.
alter table public.visitor_logs enable row level security;
