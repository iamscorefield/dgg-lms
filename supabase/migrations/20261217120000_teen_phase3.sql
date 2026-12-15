-- Teen Programme — Phase 3: safeguarding controls
--
-- 1. staff_permissions      extra staff powers; 'safeguarding_lead' opens
--                           concern details. Granted by SQL only (not from
--                           the site), so an admin can't grant it to themself.
-- 2. tutor_safeguarding     each tutor's safeguarding check. Only cleared,
--                           unexpired tutors can be assigned to a teen.
-- 3. audit_log              who did what in the Teen Programme (admins read).
-- 4. Assignment guard       on one_on_one_assignments: teen enrolments need a
--                           cleared tutor (every assignment path), and only
--                           admins may move an assignment to another learner.
-- 5. No private chat with teens (chat_rooms): teens and tutors talk only in
--                           the class channel.
-- 6. teen_class_messages    one channel per course for teens and their tutors.
--                           Parents can't read it; admins can.
-- 7. tutor_teen_roster()    a tutor's assigned teens: first name + age band only.
--
-- Writes to the new tables go through server routes (service role), except
-- class messages, which members post directly under RLS.

begin;

-- 1. Staff permissions ----------------------------------------------------------
create table if not exists public.staff_permissions (
  user_id uuid not null references public.profiles (id) on delete cascade,
  permission text not null check (permission in ('safeguarding_lead')),
  granted_by uuid references public.profiles (id) on delete set null,
  granted_at timestamptz not null default now(),
  primary key (user_id, permission)
);

create or replace function private.has_permission(p text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.staff_permissions s
    join public.profiles pr on pr.id = s.user_id
    where s.user_id = (select auth.uid())
      and s.permission = p
      and pr.role = 'admin'
  );
$$;
revoke all on function private.has_permission(text) from public, anon;
grant execute on function private.has_permission(text) to authenticated;

-- 2. Tutor safeguarding checks -------------------------------------------------
create table if not exists public.tutor_safeguarding (
  tutor_id uuid primary key references public.profiles (id) on delete cascade,
  cleared boolean not null default false,
  check_type text,
  checked_on date,
  expires_on date,
  notes text,
  updated_by uuid references public.profiles (id) on delete set null,
  updated_at timestamptz not null default now()
);

create or replace function private.tutor_is_cleared(t uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.tutor_safeguarding s
    join public.profiles p on p.id = s.tutor_id
    where s.tutor_id = t
      and s.cleared
      and (s.expires_on is null or s.expires_on >= current_date)
      and p.role = 'tutor'
  );
$$;
revoke all on function private.tutor_is_cleared(uuid) from public, anon;
grant execute on function private.tutor_is_cleared(uuid) to authenticated;

-- 3. Audit log ----------------------------------------------------------------------
create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null,
  subject_type text,
  subject_id text,
  details jsonb,
  created_at timestamptz not null default now()
);
create index if not exists audit_log_created_idx on public.audit_log (created_at desc);

-- 4. Assignment guard -------------------------------------------------------------
create or replace function private.guard_teen_assignment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  learner uuid;
  trusted boolean := (select auth.uid()) is null
                     or coalesce(auth.jwt() ->> 'role', '') = 'service_role'
                     or private.is_admin();
begin
  if tg_op = 'UPDATE'
     and (new.enrollment_id is distinct from old.enrollment_id or new.tutor_id is distinct from old.tutor_id)
     and not trusted then
    raise exception 'Only admins can change a tutor assignment' using errcode = '42501';
  end if;

  select e.student_id into learner from public.enrollments e where e.id = new.enrollment_id;
  if exists (select 1 from public.profiles p where p.id = learner and p.role = 'teen')
     and not private.tutor_is_cleared(new.tutor_id) then
    raise exception 'This tutor is not safeguarding-cleared for the Teen Programme' using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke all on function private.guard_teen_assignment() from public, anon, authenticated;

drop trigger if exists guard_teen_assignment on public.one_on_one_assignments;
create trigger guard_teen_assignment
  before insert or update on public.one_on_one_assignments
  for each row execute function private.guard_teen_assignment();

-- 5. No private chat rooms with teens -------------------------------------------
create or replace function private.block_teen_private_chat()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.profiles p where p.id = new.student_id and p.role = 'teen') then
    raise exception 'Teen Programme learners use their class channel, not private chat' using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke all on function private.block_teen_private_chat() from public, anon, authenticated;

drop trigger if exists block_teen_private_chat on public.chat_rooms;
create trigger block_teen_private_chat
  before insert or update on public.chat_rooms
  for each row execute function private.block_teen_private_chat();

-- 6. Teen class channel -----------------------------------------------------------
create table if not exists public.teen_class_messages (
  id bigint generated always as identity primary key,
  course_id bigint not null references public.courses (id) on delete cascade,
  sender_id uuid references public.profiles (id) on delete set null,
  sender_name text not null default '',
  sender_role text not null default '',
  body text not null check (length(btrim(body)) between 1 and 1000),
  hidden_at timestamptz,
  hidden_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists teen_class_messages_course_idx on public.teen_class_messages (course_id, created_at);

-- Member of a course's teen channel: an active teen with a paid enrolment, or
-- a cleared tutor assigned to a teen in that course.
create or replace function private.in_teen_class(c bigint)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.enrollments e
    join public.teen_profiles t on t.user_id = e.student_id
    where e.course_id = c
      and e.student_id = (select auth.uid())
      and e.payment_status = 'paid'
      and t.status = 'active'
  )
  or (
    private.tutor_is_cleared((select auth.uid()))
    and exists (
      select 1
      from public.one_on_one_assignments a
      join public.enrollments e on e.id = a.enrollment_id
      join public.profiles p on p.id = e.student_id
      where a.tutor_id = (select auth.uid())
        and e.course_id = c
        and p.role = 'teen'
    )
  );
$$;
revoke all on function private.in_teen_class(bigint) from public, anon;
grant execute on function private.in_teen_class(bigint) to authenticated;

-- Name and role come from the profile, never from the sender.
create or replace function private.stamp_class_message()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  select split_part(coalesce(p.full_name, ''), ' ', 1), coalesce(p.role, '')
    into new.sender_name, new.sender_role
    from public.profiles p where p.id = new.sender_id;
  new.hidden_at := null;
  new.hidden_by := null;
  new.created_at := now();
  new.body := btrim(new.body);
  return new;
end;
$$;
revoke all on function private.stamp_class_message() from public, anon, authenticated;

drop trigger if exists stamp_class_message on public.teen_class_messages;
create trigger stamp_class_message
  before insert on public.teen_class_messages
  for each row execute function private.stamp_class_message();

-- 7. Tutor's teen roster ---------------------------------------------------------
create or replace function public.tutor_teen_roster()
returns table (teen_id uuid, first_name text, age_band text, course_id bigint, course_title text, enrollment_id bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select t.user_id,
         t.first_name,
         case
           when extract(year from age(t.date_of_birth)) <= 9 then '7–9'
           when extract(year from age(t.date_of_birth)) <= 12 then '10–12'
           when extract(year from age(t.date_of_birth)) <= 15 then '13–15'
           else '16–17'
         end,
         c.id,
         c.title,
         e.id
  from public.one_on_one_assignments a
  join public.enrollments e on e.id = a.enrollment_id
  join public.teen_profiles t on t.user_id = e.student_id
  join public.courses c on c.id = e.course_id
  where a.tutor_id = (select auth.uid())
    and t.status = 'active'
    and private.tutor_is_cleared((select auth.uid()))
  order by c.title, t.first_name;
$$;
revoke all on function public.tutor_teen_roster() from public, anon;
grant execute on function public.tutor_teen_roster() to authenticated;

-- Track holds a course title (up to ~110 characters): widen the Phase 2 limit.
alter table public.teen_profiles drop constraint if exists teen_profiles_track_check;
alter table public.teen_profiles add constraint teen_profiles_track_check
  check (track is null or length(track) <= 150);

-- Row Level Security ----------------------------------------------------------------
alter table public.staff_permissions enable row level security;
alter table public.tutor_safeguarding enable row level security;
alter table public.audit_log enable row level security;
alter table public.teen_class_messages enable row level security;

revoke all on public.staff_permissions, public.tutor_safeguarding, public.audit_log,
  public.teen_class_messages from anon;
revoke insert, update, delete on public.staff_permissions, public.tutor_safeguarding,
  public.audit_log from authenticated;
revoke update, delete on public.teen_class_messages from authenticated;
grant select on public.staff_permissions, public.tutor_safeguarding, public.audit_log to authenticated;
grant select, insert on public.teen_class_messages to authenticated;

drop policy if exists "staff_permissions: own or admin" on public.staff_permissions;
create policy "staff_permissions: own or admin" on public.staff_permissions
  for select to authenticated
  using (user_id = (select auth.uid()) or private.is_admin());

drop policy if exists "tutor_safeguarding: own or admin" on public.tutor_safeguarding;
create policy "tutor_safeguarding: own or admin" on public.tutor_safeguarding
  for select to authenticated
  using (tutor_id = (select auth.uid()) or private.is_admin());

drop policy if exists "audit_log: admin" on public.audit_log;
create policy "audit_log: admin" on public.audit_log
  for select to authenticated
  using (private.is_admin());

drop policy if exists "teen_class_messages: members read" on public.teen_class_messages;
create policy "teen_class_messages: members read" on public.teen_class_messages
  for select to authenticated
  using ((hidden_at is null and private.in_teen_class(course_id)) or private.is_admin());

drop policy if exists "teen_class_messages: members post" on public.teen_class_messages;
create policy "teen_class_messages: members post" on public.teen_class_messages
  for insert to authenticated
  with check (sender_id = (select auth.uid()) and private.in_teen_class(course_id));

-- Concern details: safeguarding leads only (admins without it see counts via
-- the server). Replaces the Phase 2 admin-wide policies.
drop policy if exists "safeguarding_concerns: admin" on public.safeguarding_concerns;
drop policy if exists "safeguarding_concerns: admin update" on public.safeguarding_concerns;
drop policy if exists "safeguarding_concerns: lead" on public.safeguarding_concerns;
create policy "safeguarding_concerns: lead" on public.safeguarding_concerns
  for select to authenticated
  using (private.has_permission('safeguarding_lead'));
revoke update on public.safeguarding_concerns from authenticated;

commit;
