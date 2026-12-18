-- Non-destructive migration to add device_model to existing visitor_logs table
-- Run this once in Supabase Project -> SQL Editor
alter table public.visitor_logs
  add column if not exists device_model text not null default 'Unknown Model';
