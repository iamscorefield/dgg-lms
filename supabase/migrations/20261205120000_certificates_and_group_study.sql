-- =====================================================================
-- Certificates (Prep / Business / Main) + Group Study sessions
-- ---------------------------------------------------------------------
-- Certificates
--   * Students can no longer issue their own certificate from the browser.
--   * Completion is computed in the database from user_module_progress.
--   * Admin issues the real certificate (admin_ledgers) for a specific
--     student; the student can then see and download it.
-- Group study
--   * A student proposes a session; classmates under the same tutor join;
--     the tutor sees every name and approves or declines.
-- Rollback: supabase/rollbacks/20261205120000_certificates_and_group_study.down.sql
-- =====================================================================
begin;

-- ---------------------------------------------------------------------
-- 1. Certificates
-- ---------------------------------------------------------------------
drop policy if exists certifications_insert_own on public.certifications;

alter table public.admin_ledgers
  add column if not exists user_id uuid references public.profiles(id) on delete set null,
  add column if not exists certificate_type text,
  add column if not exists course_id bigint references public.courses(id) on delete set null;

alter table public.admin_ledgers
  drop constraint if exists admin_ledgers_certificate_type_check;
alter table public.admin_ledgers
  add constraint admin_ledgers_certificate_type_check
  check (certificate_type is null or certificate_type in ('prep', 'business', 'main', 'other'));

-- One official certificate per student per track (per course for main).
create unique index if not exists admin_ledgers_one_per_student_track
  on public.admin_ledgers (user_id, certificate_type, coalesce(course_id, 0))
  where user_id is not null and certificate_type in ('prep', 'business', 'main');

create index if not exists admin_ledgers_user_id_idx on public.admin_ledgers (user_id);

drop policy if exists admin_ledgers_read_own on public.admin_ledgers;
create policy admin_ledgers_read_own on public.admin_ledgers
  for select to authenticated
  using (user_id = (select auth.uid()));

-- Completion for one student. Module "done" = lessons and assessments completed.
--   prep / business: one row each; complete when every published course of
--                    that type (with at least one module) is fully done.
--   main:            one row per paid main enrollment; complete when the
--                    student is on the Advance tier and every module is done.
create or replace function private.certificate_progress(p_user uuid)
returns table (
  certificate_type text,
  course_id bigint,
  course_title text,
  tier text,
  has_access boolean,
  items_total integer,
  items_done integer,
  basic_done boolean,
  standard_done boolean,
  is_complete boolean,
  started_on date,
  completed_on date
)
language sql
stable
security definer
set search_path = ''
as $$
  with done_modules as (
    select p.module_id, p.updated_at
    from public.user_module_progress p
    where p.user_id = p_user and p.lessons_completed and p.assessments_completed
  ),
  course_stats as (
    select c.id, c.title, c.course_type,
           count(m.id)::int as modules_total,
           count(d.module_id)::int as modules_done,
           max(d.updated_at) as last_done
    from public.courses c
    left join public.course_modules m on m.course_id = c.id
    left join done_modules d on d.module_id = m.id
    where c.status = 'published'
    group by c.id, c.title, c.course_type
  ),
  prof as (
    select coalesce(pr.prep_paid, false) as prep_paid,
           coalesce(pr.business_paid, false) as business_paid,
           pr.created_at
    from public.profiles pr where pr.id = p_user
  ),
  bundles as (
    select t.kind,
           count(*) filter (where cs.modules_total > 0)::int as total,
           count(*) filter (where cs.modules_total > 0 and cs.modules_done = cs.modules_total)::int as done,
           max(cs.last_done) as last_done
    from (values ('prep'), ('business')) as t(kind)
    left join course_stats cs on cs.course_type = t.kind
    group by t.kind
  ),
  main_rows as (
    select e.course_id, c.title, lower(coalesce(e.access_tier, 'basic')) as tier,
           e.enrolled_at,
           count(m.id)::int as modules_total,
           count(d.module_id)::int as modules_done,
           -- modules done among the first N in course order
           count(d.module_id) filter (where m.rn <= 2)::int as first2_done,
           least(count(m.id), 2)::int as first2_total,
           count(d.module_id) filter (where m.rn <= 4)::int as first4_done,
           least(count(m.id), 4)::int as first4_total,
           max(d.updated_at) as last_done
    from public.enrollments e
    join public.courses c on c.id = e.course_id and c.course_type = 'main'
    left join (
      select cm.id, cm.course_id,
             row_number() over (partition by cm.course_id order by cm.sort_order, cm.id) as rn
      from public.course_modules cm
    ) m on m.course_id = e.course_id
    left join done_modules d on d.module_id = m.id
    where e.student_id = p_user and e.payment_status = 'paid'
    group by e.course_id, c.title, e.access_tier, e.enrolled_at
  )
  select b.kind,
         null::bigint,
         case b.kind when 'prep' then 'DGG Prep Programme' else 'DGG Business Startup Track' end,
         null::text,
         case b.kind when 'prep' then (select prep_paid from prof) else (select business_paid from prof) end,
         b.total,
         b.done,
         false,
         false,
         b.total > 0 and b.done = b.total,
         (select created_at::date from prof),
         case when b.total > 0 and b.done = b.total then b.last_done::date end
  from bundles b
  union all
  select 'main',
         mr.course_id,
         mr.title,
         mr.tier,
         true,
         mr.modules_total,
         mr.modules_done,
         mr.first2_total > 0 and mr.first2_done = mr.first2_total,
         mr.first4_total > 0 and mr.first4_done = mr.first4_total,
         mr.tier = 'advance' and mr.modules_total > 0 and mr.modules_done = mr.modules_total,
         mr.enrolled_at::date,
         case when mr.tier = 'advance' and mr.modules_total > 0 and mr.modules_done = mr.modules_total
              then mr.last_done::date end
  from main_rows mr;
$$;
revoke all on function private.certificate_progress(uuid) from public;

-- The signed-in student's own progress plus any official certificate issued.
create or replace function public.get_my_certificate_status()
returns table (
  certificate_type text,
  course_id bigint,
  course_title text,
  tier text,
  has_access boolean,
  items_total integer,
  items_done integer,
  basic_done boolean,
  standard_done boolean,
  is_complete boolean,
  started_on date,
  completed_on date,
  ledger_id text,
  ledger_track_name text,
  ledger_course_scope text,
  ledger_completion_date text,
  ledger_average_score numeric,
  ledger_full_name text
)
language sql
stable
security definer
set search_path = ''
as $$
  select p.*, l.id, l.track_name, l.course_scope, l.completion_date, l.average_score, l.full_name
  from private.certificate_progress(auth.uid()) p
  left join public.admin_ledgers l
    on l.user_id = auth.uid()
   and l.certificate_type = p.certificate_type
   and coalesce(l.course_id, 0) = coalesce(p.course_id, 0)
  where auth.uid() is not null;
$$;
revoke all on function public.get_my_certificate_status() from public, anon;
grant execute on function public.get_my_certificate_status() to authenticated;

-- Admin queue: students who finished a track and have no official certificate yet.
create or replace function public.admin_certificate_candidates()
returns table (
  user_id uuid,
  full_name text,
  email text,
  certificate_type text,
  course_id bigint,
  course_title text,
  tier text,
  started_on date,
  completed_on date,
  average_score numeric
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'Admins only' using errcode = '42501';
  end if;

  return query
  select pr.id, pr.full_name, pr.email,
         cp.certificate_type, cp.course_id, cp.course_title, cp.tier,
         cp.started_on, cp.completed_on,
         (select round(avg(s.earned_score), 2)
            from public.assessment_submissions s
           where s.user_id = pr.id
             and (cp.course_id is null or s.course_id = cp.course_id::text))
  from public.profiles pr
  cross join lateral private.certificate_progress(pr.id) cp
  where pr.role = 'student'
    and cp.is_complete
    and not exists (
      select 1 from public.admin_ledgers l
      where l.user_id = pr.id
        and l.certificate_type = cp.certificate_type
        and coalesce(l.course_id, 0) = coalesce(cp.course_id, 0)
    )
  order by cp.completed_on desc nulls last;
end;
$$;
revoke all on function public.admin_certificate_candidates() from public, anon;
grant execute on function public.admin_certificate_candidates() to authenticated;

-- ---------------------------------------------------------------------
-- 2. Group study sessions
-- ---------------------------------------------------------------------
create table if not exists public.group_study_sessions (
  id uuid primary key default gen_random_uuid(),
  tutor_id uuid not null references public.profiles(id) on delete cascade,
  created_by uuid not null references public.profiles(id) on delete cascade,
  course_id bigint references public.courses(id) on delete set null,
  title text not null check (char_length(title) between 3 and 150),
  notes text check (notes is null or char_length(notes) <= 1000),
  scheduled_date date not null,
  start_time time not null,
  duration_hours integer not null default 1 check (duration_hours between 1 and 4),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'declined', 'cancelled')),
  tutor_note text check (tutor_note is null or char_length(tutor_note) <= 500),
  decided_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists group_study_sessions_tutor_idx on public.group_study_sessions (tutor_id, scheduled_date);

create table if not exists public.group_study_participants (
  session_id uuid not null references public.group_study_sessions(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (session_id, student_id)
);
create index if not exists group_study_participants_student_idx on public.group_study_participants (student_id);

alter table public.group_study_sessions enable row level security;
alter table public.group_study_participants enable row level security;

-- Sessions: visible to admin, the tutor, and students assigned to that tutor.
create policy group_study_sessions_read on public.group_study_sessions
  for select to authenticated
  using (
    (select private.is_admin())
    or tutor_id = (select auth.uid())
    or private.is_student_of(tutor_id)
  );

create policy group_study_sessions_insert on public.group_study_sessions
  for insert to authenticated
  with check (
    created_by = (select auth.uid())
    and private.is_student_of(tutor_id)
    and status = 'pending'
    and tutor_note is null
    and decided_at is null
    and scheduled_date >= current_date
  );

create policy group_study_sessions_update on public.group_study_sessions
  for update to authenticated
  using (
    (select private.is_admin())
    or tutor_id = (select auth.uid())
    or created_by = (select auth.uid())
  );

create policy group_study_sessions_delete on public.group_study_sessions
  for delete to authenticated
  using (
    (select private.is_admin())
    or (created_by = (select auth.uid()) and status <> 'approved')
  );

-- Column-level rules for updates.
create or replace function private.guard_group_study_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null
     or coalesce(auth.jwt() ->> 'role', '') = 'service_role'
     or private.is_admin() then
    return new;
  end if;

  if new.id is distinct from old.id
     or new.tutor_id is distinct from old.tutor_id
     or new.created_by is distinct from old.created_by
     or new.created_at is distinct from old.created_at then
    raise exception 'These session fields cannot be changed' using errcode = '42501';
  end if;

  if auth.uid() = old.tutor_id then
    -- Tutor decides: status + note only.
    if new.course_id is distinct from old.course_id
       or new.title is distinct from old.title
       or new.notes is distinct from old.notes
       or new.scheduled_date is distinct from old.scheduled_date
       or new.start_time is distinct from old.start_time
       or new.duration_hours is distinct from old.duration_hours then
      raise exception 'Tutors can only approve, decline or add a note' using errcode = '42501';
    end if;
    if new.status not in ('pending', 'approved', 'declined') then
      raise exception 'Invalid status' using errcode = '42501';
    end if;
    if new.status is distinct from old.status then
      new.decided_at := case when new.status = 'pending' then null else now() end;
    end if;
    return new;
  end if;

  if auth.uid() = old.created_by then
    -- Proposer: may cancel, or edit details while still pending.
    if new.tutor_note is distinct from old.tutor_note
       or new.decided_at is distinct from old.decided_at then
      raise exception 'Only the tutor can add a decision note' using errcode = '42501';
    end if;
    if new.status is distinct from old.status and new.status <> 'cancelled' then
      raise exception 'You can only cancel your session' using errcode = '42501';
    end if;
    if old.status <> 'pending'
       and (new.course_id is distinct from old.course_id
            or new.title is distinct from old.title
            or new.notes is distinct from old.notes
            or new.scheduled_date is distinct from old.scheduled_date
            or new.start_time is distinct from old.start_time
            or new.duration_hours is distinct from old.duration_hours) then
      raise exception 'Only pending sessions can be edited' using errcode = '42501';
    end if;
    return new;
  end if;

  raise exception 'Not allowed' using errcode = '42501';
end;
$$;

drop trigger if exists guard_group_study_update on public.group_study_sessions;
create trigger guard_group_study_update
  before update on public.group_study_sessions
  for each row execute function private.guard_group_study_update();

-- The proposer automatically joins their own session.
create or replace function private.group_study_add_creator()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.group_study_participants (session_id, student_id)
  values (new.id, new.created_by)
  on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists group_study_add_creator on public.group_study_sessions;
create trigger group_study_add_creator
  after insert on public.group_study_sessions
  for each row execute function private.group_study_add_creator();

-- Participants: visible to whoever can see the session.
create policy group_study_participants_read on public.group_study_participants
  for select to authenticated
  using (exists (select 1 from public.group_study_sessions s where s.id = session_id));

-- Join: only yourself, only pending sessions of your own tutor.
create policy group_study_participants_join on public.group_study_participants
  for insert to authenticated
  with check (
    student_id = (select auth.uid())
    and exists (
      select 1 from public.group_study_sessions s
      where s.id = session_id
        and s.status = 'pending'
        and private.is_student_of(s.tutor_id)
    )
  );

-- Leave: yourself (not the proposer of a still-open session), or admin.
create policy group_study_participants_leave on public.group_study_participants
  for delete to authenticated
  using (
    (select private.is_admin())
    or (
      student_id = (select auth.uid())
      and not exists (
        select 1 from public.group_study_sessions s
        where s.id = session_id and s.created_by = (select auth.uid())
      )
    )
  );

grant select, insert, update, delete on public.group_study_sessions to authenticated;
grant select, insert, delete on public.group_study_participants to authenticated;
revoke all on public.group_study_sessions from anon;
revoke all on public.group_study_participants from anon;

commit;
