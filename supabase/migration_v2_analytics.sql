-- Velvet Sky — V2 Real-Time Session, Chapter, Interaction & Music Analytics Migration
-- Safe to run multiple times; preserves all existing visitor_logs records.

alter table if exists public.visitor_logs
  add column if not exists device_model text not null default 'Unknown Model';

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

-- Optional: enable Supabase Realtime replication for visitor_sessions
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.visitor_sessions;
    exception when duplicate_object then
      null;
    end;
  end if;
end $$;
