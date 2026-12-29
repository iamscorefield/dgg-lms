-- Assessment bookings: a pending student or tutor picks a short assessment call
-- (10-15 mins) from the times the team has set aside, and leaves a WhatsApp/phone
-- number so the team can reach them.
-- One booking per person (changing the time replaces it); one person per time slot.
--
-- Reads: a person sees their own booking; admins see all.
-- Writes: only the server (/api/assessment, service role) after checking the time
-- is one of the open slots. No direct writes for users.
-- Rollback: supabase/rollbacks/20261229120000_assessment_bookings.down.sql

create table if not exists public.assessment_bookings (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  slot_start timestamptz not null unique,
  phone text not null check (length(phone) between 7 and 25),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.assessment_bookings enable row level security;

revoke all on public.assessment_bookings from anon, authenticated;
grant select on public.assessment_bookings to authenticated;

drop policy if exists assessment_bookings_read on public.assessment_bookings;
create policy assessment_bookings_read on public.assessment_bookings
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
