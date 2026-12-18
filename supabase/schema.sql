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

-- V2 Real-Time Session, Chapter, Interaction & Music Analytics
create table if not exists public.visitor_sessions (
  session_id text primary key,
  started_at timestamptz not null default now(),
  last_active_at timestamptz not null default now(),
  ended_at timestamptz,
  duration_sec integer not null default 0,
  is_returning boolean not null default false,
  device_type text not null check (device_type in ('Mobile', 'Tablet', 'Desktop')),
  manufacturer text not null default 'Unknown',
  device_model text not null default 'Unknown Model',
  os text not null default 'Unknown',
  browser text not null default 'Unknown',
  screen_resolution text not null default 'Not Available',
  language text not null default 'Not Available',
  timezone text not null default 'Not Available',
  connection_type text not null default 'Not Available',
  country text not null default 'Unknown',
  region text not null default 'Unknown',
  city text not null default 'Unknown',
  referrer text not null default 'Direct',
  entry_page text not null default '/',
  current_chapter text not null default 'gate',
  chapters_opened jsonb not null default '[]'::jsonb,
  chapters_completed integer not null default 0,
  completion_pct integer not null default 0,
  music_status text not null default 'not_started',
  music_duration_sec integer not null default 0,
  events jsonb not null default '[]'::jsonb
);

create index if not exists idx_visitor_sessions_started_at
  on public.visitor_sessions (started_at desc);

create index if not exists idx_visitor_sessions_last_active
  on public.visitor_sessions (last_active_at desc);

create index if not exists idx_visitor_sessions_device_type
  on public.visitor_sessions (device_type);

create index if not exists idx_visitor_sessions_country
  on public.visitor_sessions (country);

alter table public.visitor_sessions enable row level security;
