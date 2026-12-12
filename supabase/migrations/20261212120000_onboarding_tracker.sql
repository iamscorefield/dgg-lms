-- =====================================================================
-- Onboarding tracker + free consultation calls
-- ---------------------------------------------------------------------
-- 1. consultation_requests: the "Book a FREE consultation call" form on
--    the sign-up page (WhatsApp call or Google Meet). Written only by the
--    server (/api/consultation, service role); admins read and update.
-- 2. onboarding_followups: one row per new sign-up, so the team can track
--    New -> Contacted -> Consultation done -> Approved. Written by the
--    welcome webhook (service role) and by admins from the tracker page.
-- Both tables are admin-only through RLS; students and the public have no
-- direct access.
-- Rollback: supabase/rollbacks/20261212120000_onboarding_tracker.down.sql
-- =====================================================================
begin;

-- 1. Consultation call requests ------------------------------------------
create table if not exists public.consultation_requests (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  full_name text not null,
  email text not null,
  phone text not null,
  call_method text not null check (call_method in ('whatsapp_call', 'google_meet')),
  preferred_date date not null,
  preferred_time text not null,
  discipline text,
  education_level text,
  institution text,
  interested_skill text not null,
  existing_skills text,
  goals text,
  heard_from text,
  status text not null default 'new'
    check (status in ('new', 'contacted', 'scheduled', 'completed', 'converted', 'no_show', 'closed')),
  assigned_email text,
  staff_notes text,
  contacted_at timestamptz
);

create index if not exists consultation_requests_status_idx on public.consultation_requests (status, created_at desc);
create index if not exists consultation_requests_email_idx on public.consultation_requests (lower(email), created_at desc);

alter table public.consultation_requests enable row level security;

drop policy if exists consultation_requests_admin_all on public.consultation_requests;
create policy consultation_requests_admin_all on public.consultation_requests
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

revoke all on public.consultation_requests from anon;
grant select, update, delete on public.consultation_requests to authenticated;

-- 2. Sign-up follow-ups --------------------------------------------------
create table if not exists public.onboarding_followups (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status text not null default 'new'
    check (status in ('new', 'contacted', 'consultation_done', 'approved', 'not_interested')),
  assigned_email text,
  heard_from text,
  notes text,
  contacted_at timestamptz
);

create index if not exists onboarding_followups_status_idx on public.onboarding_followups (status, created_at desc);

alter table public.onboarding_followups enable row level security;

drop policy if exists onboarding_followups_admin_all on public.onboarding_followups;
create policy onboarding_followups_admin_all on public.onboarding_followups
  for all to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

revoke all on public.onboarding_followups from anon;
grant select, insert, update, delete on public.onboarding_followups to authenticated;

commit;
