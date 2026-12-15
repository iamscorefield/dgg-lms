-- =====================================================================
-- Teen Programme (ages 7-17) with parent-managed accounts — Phase 2
-- ---------------------------------------------------------------------
-- Roles: adds 'parent' and 'teen' to profiles.role.
--   * parent: self sign-up (metadata role = 'parent'); active at once
--     (email still has to be confirmed by Supabase Auth).
--   * teen: created ONLY by the server (service role) with app_metadata
--     dgg_teen = true. app_metadata cannot be set by users, so nobody can
--     sign themselves up as a teen. Teens start 'under_review'.
-- Tables (all RLS; writes go through server routes using the service role,
-- which check that the caller is the child's parent):
--   teen_profiles      one row per child, linked to the parent
--   parent_settings    parent phone, hashed parent PIN, notification prefs
--   teen_consents      append-only consent history (never updated)
--   data_requests      download / deletion requests for admins to process
--   safeguarding_concerns  "Report a concern" (admin UI in Phase 3)
-- Dates of birth are visible only to the parent and admins (teen_profiles
-- has no tutor/other-learner access at all; tutors get a view in Phase 3).
-- Rollback: supabase/rollbacks/20261216120000_teen_programme.down.sql
-- =====================================================================
begin;

-- 1. Roles ------------------------------------------------------------------
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role = any (array['student', 'pending_tutor', 'tutor', 'admin', 'parent', 'teen']));

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  app_meta jsonb := coalesce(new.raw_app_meta_data, '{}'::jsonb);
  wanted_role text := case
    -- Teens: only accounts created by the server carry this app_metadata flag.
    when app_meta ->> 'dgg_teen' = 'true' then 'teen'
    when meta ->> 'role' = 'pending_tutor' then 'pending_tutor'
    when meta ->> 'role' = 'parent' then 'parent'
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
    (case when wanted_role = 'parent' then 'active' else 'under_review' end)::public.user_status_enum,
    'free',
    nullif(meta ->> 'whatsapp_number', ''),
    case when wanted_role = 'teen' then null else nullif(meta ->> 'institution_name', '') end,
    case when wanted_role = 'teen' then null else nullif(meta ->> 'discipline', '') end,
    case when wanted_role = 'teen' then null else nullif(meta ->> 'education_level', '') end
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

  -- Parents: phone saved unverified (SMS check can be added later via
  -- phone_verified_at). The parent PIN is set later, from the site.
  if wanted_role = 'parent' then
    insert into public.parent_settings (user_id, phone)
    values (
      new.id,
      case when length(coalesce(meta ->> 'parent_phone', '')) between 7 and 20
           then meta ->> 'parent_phone' end
    )
    on conflict (user_id) do nothing;
  end if;

  return new;
end;
$function$;

-- 2. Parent settings ----------------------------------------------------------
create table if not exists public.parent_settings (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  phone text check (phone is null or length(phone) between 7 and 20),
  phone_verified_at timestamptz,            -- for SMS verification later
  pin_hash text,                            -- scrypt, set via server only
  pin_failed_attempts int not null default 0,
  pin_locked_until timestamptz,
  weekly_progress_email boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Teen profiles --------------------------------------------------------------
create table if not exists public.teen_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  parent_id uuid not null references public.profiles (id) on delete restrict,
  first_name text not null check (length(first_name) between 1 and 60),
  last_name text not null check (length(last_name) between 1 and 60),
  date_of_birth date not null,
  gender text check (gender is null or gender in ('female', 'male', 'other', 'prefer_not_to_say')),
  school text check (school is null or length(school) <= 120),
  state text not null check (length(state) between 2 and 40),
  track text check (track is null or length(track) <= 60),
  interests text check (interests is null or length(interests) <= 300),
  username text not null unique check (username ~ '^[a-z0-9_]{4,20}$'),
  pin_hash text not null,
  pin_failed_attempts int not null default 0,
  pin_locked_until timestamptz,
  avatar text not null default 'owl' check (length(avatar) <= 20),
  status text not null default 'pending'
    check (status in ('pending', 'active', 'suspended', 'graduated', 'rejected', 'removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists teen_profiles_parent_idx on public.teen_profiles (parent_id);

-- 4. Consents (append-only history) ---------------------------------------------
create table if not exists public.teen_consents (
  id bigint generated always as identity primary key,
  teen_id uuid not null references public.teen_profiles (user_id) on delete cascade,
  parent_id uuid not null references public.profiles (id) on delete restrict,
  consent_type text not null check (consent_type in ('learning', 'live_classes', 'recording', 'publicity')),
  granted boolean not null,
  policy_version text not null,
  created_at timestamptz not null default now()
);
create index if not exists teen_consents_teen_idx on public.teen_consents (teen_id, consent_type, created_at desc);

-- Latest choice per teen and consent type.
create or replace view public.teen_consents_current
with (security_invoker = true) as
select distinct on (teen_id, consent_type)
  teen_id, parent_id, consent_type, granted, policy_version, created_at
from public.teen_consents
order by teen_id, consent_type, created_at desc;

-- 5. Data requests --------------------------------------------------------------
create table if not exists public.data_requests (
  id bigint generated always as identity primary key,
  requested_by uuid not null references public.profiles (id) on delete cascade,
  subject_id uuid references public.profiles (id) on delete set null,
  request_type text not null check (request_type in ('download', 'deletion')),
  status text not null default 'open' check (status in ('open', 'in_progress', 'done', 'rejected')),
  notes text,
  processed_by uuid references public.profiles (id) on delete set null,
  processed_at timestamptz,
  created_at timestamptz not null default now()
);

-- 6. Safeguarding concerns ------------------------------------------------------
create table if not exists public.safeguarding_concerns (
  id bigint generated always as identity primary key,
  reporter_id uuid references public.profiles (id) on delete set null,
  reporter_role text,
  teen_id uuid references public.profiles (id) on delete set null,
  description text not null check (length(description) between 5 and 4000),
  status text not null default 'open' check (status in ('open', 'in_review', 'closed')),
  notes text,
  actions_taken text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. Row Level Security ---------------------------------------------------------
alter table public.parent_settings enable row level security;
alter table public.teen_profiles enable row level security;
alter table public.teen_consents enable row level security;
alter table public.data_requests enable row level security;
alter table public.safeguarding_concerns enable row level security;

revoke all on public.parent_settings, public.teen_profiles, public.teen_consents,
  public.data_requests, public.safeguarding_concerns, public.teen_consents_current from anon;
revoke insert, update, delete on public.parent_settings, public.teen_profiles, public.teen_consents,
  public.data_requests, public.safeguarding_concerns from authenticated;
-- Supabase grants table-wide SELECT by default, which would include the PIN
-- hashes; take it away so only the column grants below apply.
revoke select on public.parent_settings, public.teen_profiles from authenticated;
grant select on public.teen_consents, public.data_requests, public.safeguarding_concerns,
  public.teen_consents_current to authenticated;
-- PIN hashes are never readable through the API: grant every other column.
grant select (user_id, phone, phone_verified_at, pin_failed_attempts, pin_locked_until,
  weekly_progress_email, created_at, updated_at) on public.parent_settings to authenticated;
grant select (user_id, parent_id, first_name, last_name, date_of_birth, gender, school, state,
  track, interests, username, pin_failed_attempts, pin_locked_until, avatar, status,
  created_at, updated_at) on public.teen_profiles to authenticated;
-- Admins manage these from the admin pages.
grant update on public.teen_profiles, public.data_requests, public.safeguarding_concerns to authenticated;

-- parent_settings: the parent and admins (PIN hash column not granted).
drop policy if exists "parent_settings: own or admin" on public.parent_settings;
create policy "parent_settings: own or admin" on public.parent_settings
  for select to authenticated
  using (user_id = (select auth.uid()) or private.is_admin());

-- teen_profiles: the parent, the teen themself, admins. No tutor access here.
drop policy if exists "teen_profiles: parent, self or admin" on public.teen_profiles;
create policy "teen_profiles: parent, self or admin" on public.teen_profiles
  for select to authenticated
  using (parent_id = (select auth.uid()) or user_id = (select auth.uid()) or private.is_admin());
drop policy if exists "teen_profiles: admin update" on public.teen_profiles;
create policy "teen_profiles: admin update" on public.teen_profiles
  for update to authenticated
  using (private.is_admin()) with check (private.is_admin());

drop policy if exists "teen_consents: parent or admin" on public.teen_consents;
create policy "teen_consents: parent or admin" on public.teen_consents
  for select to authenticated
  using (parent_id = (select auth.uid()) or private.is_admin());

drop policy if exists "data_requests: own or admin" on public.data_requests;
create policy "data_requests: own or admin" on public.data_requests
  for select to authenticated
  using (requested_by = (select auth.uid()) or private.is_admin());
drop policy if exists "data_requests: admin update" on public.data_requests;
create policy "data_requests: admin update" on public.data_requests
  for update to authenticated
  using (private.is_admin()) with check (private.is_admin());

drop policy if exists "safeguarding_concerns: admin" on public.safeguarding_concerns;
create policy "safeguarding_concerns: admin" on public.safeguarding_concerns
  for select to authenticated
  using (private.is_admin());
drop policy if exists "safeguarding_concerns: admin update" on public.safeguarding_concerns;
create policy "safeguarding_concerns: admin update" on public.safeguarding_concerns
  for update to authenticated
  using (private.is_admin()) with check (private.is_admin());

-- Keep teen_profiles.status and the profile status in step when an admin
-- approves / suspends from either place.
create or replace function private.sync_teen_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status is distinct from old.status then
    update public.profiles
       set status = case new.status
                      when 'active' then 'active'
                      when 'pending' then 'under_review'
                      else 'disabled'
                    end::public.user_status_enum
     where id = new.user_id;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function private.sync_teen_status() from public, anon, authenticated;

drop trigger if exists sync_teen_status on public.teen_profiles;
create trigger sync_teen_status
  before update on public.teen_profiles
  for each row execute function private.sync_teen_status();

commit;
