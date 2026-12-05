-- =====================================================================
-- Phase 2: Secure `profiles` with RLS without breaking role routing.
--
-- Fixes:
--   * profiles had RLS OFF: anyone with the public anon key could read
--     every user's email/phone and set their own role to 'admin' or
--     mark themselves as paid.
--   * Turning RLS on previously broke dashboard routing (users could not
--     read their own row / admin policies recursed into profiles).
--   * Email-signup details and tutor applications were written by the
--     browser before the user was logged in (only worked while RLS was off).
--
-- Design:
--   * Role checks live in SECURITY DEFINER helpers in a non-exposed
--     `private` schema, so policies never recurse into profiles.
--   * A BEFORE UPDATE trigger stops non-admins changing protected columns
--     (role, status, payment flags, faculty flags...).
--   * `public.profile_cards` exposes ONLY safe public fields (name, photo,
--     role, bio...) for community, peer sessions and tutor listings.
--   * handle_new_user() now stores signup details from auth metadata and
--     creates the tutor application server-side.
--
-- Rollback: supabase/rollbacks/20261203120000_phase2_profiles_rls.down.sql
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Private helper schema (not exposed through the API)
-- ---------------------------------------------------------------------
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated, service_role;

create or replace function private.my_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select p.role from public.profiles p where p.id = auth.uid();
$$;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select p.role = 'admin' from public.profiles p where p.id = auth.uid()),
    false
  );
$$;

-- Is the current user the 1-to-1 tutor assigned to this student?
create or replace function private.is_tutor_of(p_student uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.one_on_one_assignments a
    join public.enrollments e on e.id = a.enrollment_id
    where a.tutor_id = auth.uid()
      and e.student_id = p_student
  );
$$;

-- Is this tutor assigned to the current (student) user?
create or replace function private.is_student_of(p_tutor uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.one_on_one_assignments a
    join public.enrollments e on e.id = a.enrollment_id
    where a.tutor_id = p_tutor
      and e.student_id = auth.uid()
  );
$$;

revoke all on function private.my_role() from public;
revoke all on function private.is_admin() from public;
revoke all on function private.is_tutor_of(uuid) from public;
revoke all on function private.is_student_of(uuid) from public;
grant execute on function private.my_role() to anon, authenticated, service_role;
grant execute on function private.is_admin() to anon, authenticated, service_role;
grant execute on function private.is_tutor_of(uuid) to anon, authenticated, service_role;
grant execute on function private.is_student_of(uuid) to anon, authenticated, service_role;

-- ---------------------------------------------------------------------
-- 2. Guard protected columns on self-updates
-- ---------------------------------------------------------------------
create or replace function private.guard_profile_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Trusted contexts: service role / server code, DB triggers, SQL editor
  -- (no end-user JWT), and admins.
  if auth.uid() is null
     or coalesce(auth.jwt() ->> 'role', '') = 'service_role'
     or private.is_admin() then
    return new;
  end if;

  if new.id is distinct from old.id then
    raise exception 'Profile id cannot be changed' using errcode = '42501';
  end if;

  -- Only allowed role change: a student applying to become a tutor.
  if new.role is distinct from old.role
     and not (old.role = 'student' and new.role = 'pending_tutor') then
    raise exception 'You are not allowed to change your role' using errcode = '42501';
  end if;

  -- Only allowed status change: moving yourself into review (never out of 'disabled').
  if new.status is distinct from old.status
     and not (new.status = 'under_review' and old.status is distinct from 'disabled') then
    raise exception 'You are not allowed to change your account status' using errcode = '42501';
  end if;

  if new.membership_status     is distinct from old.membership_status
     or new.prep_paid             is distinct from old.prep_paid
     or new.business_paid         is distinct from old.business_paid
     or new.paid_enrollment_count is distinct from old.paid_enrollment_count
     or new.is_approved_faculty   is distinct from old.is_approved_faculty
     or new.faculty_badge_id      is distinct from old.faculty_badge_id
     or new.tracking_id           is distinct from old.tracking_id
     or new.status_reason         is distinct from old.status_reason
     or new.email                 is distinct from old.email
     or new.last_login_at         is distinct from old.last_login_at
     or new.created_at            is distinct from old.created_at then
    raise exception 'You are not allowed to change protected profile fields' using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists guard_profile_update on public.profiles;
create trigger guard_profile_update
  before update on public.profiles
  for each row execute function private.guard_profile_update();

-- ---------------------------------------------------------------------
-- 3. Signup: store details + tutor application server-side
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  wanted_role text := case
    when meta ->> 'role' = 'pending_tutor' then 'pending_tutor'
    else 'student'          -- never trust anything else (e.g. 'admin')
  end;
begin
  insert into public.profiles (
    id, full_name, email, role, status, membership_status,
    whatsapp_number, institution_name, discipline, education_level
  )
  values (
    new.id,
    coalesce(nullif(meta ->> 'full_name', ''), nullif(meta ->> 'name', ''), 'Unnamed student'),
    new.email,
    wanted_role,
    'under_review',
    'free',
    nullif(meta ->> 'whatsapp_number', ''),
    nullif(meta ->> 'institution_name', ''),
    nullif(meta ->> 'discipline', ''),
    nullif(meta ->> 'education_level', '')
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(public.profiles.full_name, excluded.full_name);

  if wanted_role = 'pending_tutor'
     and not exists (select 1 from public.tutor_applications t where t.user_id = new.id) then
    insert into public.tutor_applications (user_id, experience, qualifications, motivation, status)
    values (
      new.id,
      coalesce(meta ->> 'experience', ''),
      coalesce(meta ->> 'qualifications', ''),
      coalesce(meta ->> 'motivation', ''),
      'pending'
    );
  end if;

  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- 4. RLS on profiles
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;

drop policy if exists profiles_select on public.profiles;
drop policy if exists profiles_update_own on public.profiles;
drop policy if exists profiles_update_admin on public.profiles;
drop policy if exists profiles_delete_admin on public.profiles;

-- Read: yourself, admins, your assigned tutor / your assigned students.
create policy profiles_select on public.profiles
  for select to authenticated
  using (
    id = (select auth.uid())
    or (select private.is_admin())
    or private.is_tutor_of(id)
    or private.is_student_of(id)
  );

-- Update: your own row (protected columns guarded by trigger) ...
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- ... or any row if you are an admin.
create policy profiles_update_admin on public.profiles
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy profiles_delete_admin on public.profiles
  for delete to authenticated
  using ((select private.is_admin()));

-- No INSERT policy: rows are created only by handle_new_user().

-- ---------------------------------------------------------------------
-- 5. Safe public profile cards
-- ---------------------------------------------------------------------
-- Runs with the view owner's rights (bypasses profiles RLS) but exposes only
-- non-sensitive columns. Tutors/admins are visible to everyone (landing page,
-- mentorship); students are visible only to signed-in users (community).
create or replace view public.profile_cards
with (security_invoker = false) as
select
  p.id,
  p.full_name,
  p.avatar_url,
  p.role,
  p.role_title,
  p.expertise,
  p.bio,
  p.location,
  p.track_slug,
  p.discipline,
  p.school_institution,
  p.institution_name,
  -- public faculty bio fields (landing page tutor cards)
  p.years_experience,
  p.qualifications,
  p.highlights,
  p.modules_taught,
  p.faculty_badge_id,
  p.is_approved_faculty,
  p.created_at
from public.profiles p
where p.role in ('tutor', 'admin')
   or auth.uid() is not null;

revoke all on public.profile_cards from public, anon, authenticated;
grant select on public.profile_cards to anon, authenticated;

commit;
