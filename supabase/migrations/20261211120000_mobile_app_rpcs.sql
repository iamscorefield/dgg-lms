-- =====================================================================
-- Mobile app (DGG Academy, iOS + Android) support
-- ---------------------------------------------------------------------
-- 1. delete_my_account(): in-app account deletion (required by Apple and
--    Google). A signed-in STUDENT deletes their own login and learning data.
--    Staff (tutor/admin) accounts are refused; an admin removes those.
--    Kept: payment records (no foreign key to the user; needed for the
--    books) and issued certificate ledgers (user_id is set to null so the
--    credential ID can still be verified).
-- 2. enroll_free_course(course_id): same rule as the web POST /api/enroll
--    mode "free" (that route only accepts browser cookies, not the app's
--    token). Only free, non-main courses; a paid row is never changed.
-- 3. push_tokens + register/unregister: Expo push tokens per device so the
--    app can receive notifications. Users only manage their own tokens.
-- Rollback: supabase/rollbacks/20261211120000_mobile_app_rpcs.down.sql
-- =====================================================================
begin;

-- 1. In-app account deletion -------------------------------------------
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  r text;
begin
  if uid is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;

  select role::text into r from public.profiles where id = uid;
  if r in ('admin', 'tutor') then
    raise exception 'Staff accounts are removed by an admin' using errcode = '42501';
  end if;

  -- Rows that point at the profile without ON DELETE CASCADE.
  delete from public.one_on_one_assignments
   where enrollment_id in (select id from public.enrollments where student_id = uid);
  delete from public.batch_enrollments where student_id = uid;
  delete from public.enrollments where student_id = uid;

  -- Everything else that references the profile or auth user cascades
  -- (progress, quiz attempts, chats, schedules...) or is set to null.
  delete from public.profiles where id = uid;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- 2. Free course enrolment ----------------------------------------------
create or replace function public.enroll_free_course(p_course_id bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  c record;
begin
  if uid is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;

  select id, is_free, price, course_type into c from public.courses where id = p_course_id;
  if not found then
    raise exception 'Course not found' using errcode = 'P0002';
  end if;
  if not (coalesce(c.is_free, false) or coalesce(c.price, 0) <= 0)
     or lower(coalesce(c.course_type, '')) = 'main' then
    raise exception 'This course is not free' using errcode = '42501';
  end if;

  insert into public.enrollments (student_id, course_id, payment_status, enrolled_at)
  values (uid, p_course_id, 'paid', now())
  on conflict (student_id, course_id) do update
    set payment_status = 'paid', enrolled_at = now()
    where public.enrollments.payment_status is distinct from 'paid';
end;
$$;

revoke all on function public.enroll_free_course(bigint) from public, anon;
grant execute on function public.enroll_free_course(bigint) to authenticated;

-- 3. Push notification tokens ---------------------------------------------
create table if not exists public.push_tokens (
  token text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  platform text not null check (platform in ('ios', 'android')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists push_tokens_user_idx on public.push_tokens (user_id);

alter table public.push_tokens enable row level security;

create policy push_tokens_read_own on public.push_tokens
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));

grant select on public.push_tokens to authenticated;

-- A phone can change hands: registering moves the token to whoever is signed in.
create or replace function public.register_push_token(p_token text, p_platform text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;
  if p_token is null or p_token !~ '^Expo(nent)?PushToken\[.+\]$' then
    raise exception 'Invalid push token' using errcode = '22023';
  end if;

  insert into public.push_tokens (token, user_id, platform)
  values (p_token, uid, p_platform)
  on conflict (token) do update
    set user_id = excluded.user_id, platform = excluded.platform, updated_at = now();
end;
$$;

create or replace function public.unregister_push_token(p_token text)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.push_tokens where token = p_token and user_id = (select auth.uid());
$$;

revoke all on function public.register_push_token(text, text) from public, anon;
revoke all on function public.unregister_push_token(text) from public, anon;
grant execute on function public.register_push_token(text, text) to authenticated;
grant execute on function public.unregister_push_token(text) to authenticated;

commit;
