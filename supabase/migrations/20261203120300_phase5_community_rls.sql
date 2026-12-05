-- =====================================================================
-- Phase 5: Community, chat, peer sessions, 1-to-1 and batches.
--
-- Before: 7 of these tables had RLS on with NO policies (features showed
-- nothing for students/tutors) and chat/assignments/mentorship were
-- wide open to anyone with the anon key.
-- After:  each row is visible only to the people involved + admins.
--
-- Scoping model (matches the app): a student belongs to the "group" of
-- each tutor they are assigned to via one_on_one_assignments.
--
-- Depends on: Phase 2 helpers.
-- Rollback:   supabase/rollbacks/20261203120300_phase5_community_rls.down.sql
-- =====================================================================
begin;

do $$
declare r record;
begin
  for r in
    select policyname, tablename from pg_policies
    where schemaname = 'public'
      and tablename in ('community_topics','community_comments','chat_rooms','chat_messages',
                        'one_on_one_assignments','one_on_one_sessions',
                        'peer_assessment_sessions','peer_assessment_submissions',
                        'batches','batch_enrollments','mentorship_requests',
                        'contact_messages','tutor_applications',
                        'tutor_resources','tutor_resource_modules','tutor_resource_items')
  loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 1-to-1 assignments: admin assigns; tutor sees own (and edits notes);
-- student sees their own via their enrollment.
-- ---------------------------------------------------------------------
alter table public.one_on_one_assignments enable row level security;

create policy assignments_read on public.one_on_one_assignments
  for select to authenticated
  using (
    tutor_id = (select auth.uid())
    or (select private.is_admin())
    or exists (
      select 1 from public.enrollments e
      where e.id = one_on_one_assignments.enrollment_id
        and e.student_id = (select auth.uid())
    )
  );
create policy assignments_tutor_update on public.one_on_one_assignments
  for update to authenticated
  using (tutor_id = (select auth.uid()))
  with check (tutor_id = (select auth.uid()));
create policy assignments_admin_write on public.one_on_one_assignments
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Tutors may only change the notes on an assignment, never re-point it.
create or replace function private.guard_assignment_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or private.is_admin() then
    return new;
  end if;
  if new.enrollment_id is distinct from old.enrollment_id
     or new.tutor_id is distinct from old.tutor_id
     or new.assigned_at is distinct from old.assigned_at then
    raise exception 'Only assignment notes can be changed' using errcode = '42501';
  end if;
  return new;
end;
$$;
drop trigger if exists guard_assignment_update on public.one_on_one_assignments;
create trigger guard_assignment_update
  before update on public.one_on_one_assignments
  for each row execute function private.guard_assignment_update();

-- Peer group for the current student: everyone assigned to the same
-- tutor(s). Returns only ids, never payment or note fields, so students
-- don't need read access to each other's enrollments/assignments.
create or replace function public.get_my_peer_group()
returns table (student_id uuid, course_id bigint, tutor_id uuid)
language sql
stable
security definer
set search_path = ''
as $$
  select distinct e.student_id, e.course_id, a.tutor_id
  from public.one_on_one_assignments a
  join public.enrollments e on e.id = a.enrollment_id
  where a.tutor_id in (
    select a2.tutor_id
    from public.one_on_one_assignments a2
    join public.enrollments e2 on e2.id = a2.enrollment_id
    where e2.student_id = auth.uid()
  );
$$;
revoke all on function public.get_my_peer_group() from public, anon;
grant execute on function public.get_my_peer_group() to authenticated;

-- ---------------------------------------------------------------------
-- 1-to-1 sessions: tutor schedules for their own students.
-- ---------------------------------------------------------------------
alter table public.one_on_one_sessions enable row level security;

create policy sessions_read on public.one_on_one_sessions
  for select to authenticated
  using (
    tutor_id = (select auth.uid())
    or student_id = (select auth.uid())
    or (select private.is_admin())
  );
create policy sessions_tutor_insert on public.one_on_one_sessions
  for insert to authenticated
  with check (tutor_id = (select auth.uid()) and private.is_tutor_of(student_id));
create policy sessions_tutor_update on public.one_on_one_sessions
  for update to authenticated
  using (tutor_id = (select auth.uid()))
  with check (tutor_id = (select auth.uid()));
create policy sessions_tutor_delete on public.one_on_one_sessions
  for delete to authenticated
  using (tutor_id = (select auth.uid()));
create policy sessions_admin_write on public.one_on_one_sessions
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- ---------------------------------------------------------------------
-- Peer assessment: tutor creates sessions for their group; students in
-- that group see the sessions and each other's submissions.
-- ---------------------------------------------------------------------
alter table public.peer_assessment_sessions    enable row level security;
alter table public.peer_assessment_submissions enable row level security;

create policy peer_sessions_read on public.peer_assessment_sessions
  for select to authenticated
  using (
    created_by_tutor_id = (select auth.uid())
    or private.is_student_of(created_by_tutor_id)
    or (select private.is_admin())
  );
create policy peer_sessions_tutor_write on public.peer_assessment_sessions
  for all to authenticated
  using (created_by_tutor_id = (select auth.uid()))
  with check (created_by_tutor_id = (select auth.uid()) and private.my_role() = 'tutor');
create policy peer_sessions_admin_write on public.peer_assessment_sessions
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy peer_submissions_read on public.peer_assessment_submissions
  for select to authenticated
  using (
    student_id = (select auth.uid())
    or (select private.is_admin())
    or exists (
      select 1 from public.peer_assessment_sessions s
      where s.id = peer_assessment_submissions.session_id
        and (s.created_by_tutor_id = (select auth.uid())
             or private.is_student_of(s.created_by_tutor_id))
    )
  );
create policy peer_submissions_student_insert on public.peer_assessment_submissions
  for insert to authenticated
  with check (
    student_id = (select auth.uid())
    and exists (
      select 1 from public.peer_assessment_sessions s
      where s.id = peer_assessment_submissions.session_id
        and private.is_student_of(s.created_by_tutor_id)
    )
  );
create policy peer_submissions_owner_update on public.peer_assessment_submissions
  for update to authenticated
  using (student_id = (select auth.uid()))
  with check (student_id = (select auth.uid()));
create policy peer_submissions_admin_write on public.peer_assessment_submissions
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- ---------------------------------------------------------------------
-- Community forum: admin manages topics; comments are scoped to a
-- tutor's group (tutor_id). Authors and admins may delete comments.
-- ---------------------------------------------------------------------
alter table public.community_topics   enable row level security;
alter table public.community_comments enable row level security;

create policy topics_read on public.community_topics
  for select to authenticated using (true);
create policy topics_admin_write on public.community_topics
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy comments_read on public.community_comments
  for select to authenticated
  using (
    tutor_id = (select auth.uid())
    or private.is_student_of(tutor_id)
    or author_id = (select auth.uid())
    or (select private.is_admin())
  );
create policy comments_insert on public.community_comments
  for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and (tutor_id = (select auth.uid()) or private.is_student_of(tutor_id))
  );
create policy comments_delete on public.community_comments
  for delete to authenticated
  using (author_id = (select auth.uid()) or (select private.is_admin()));

-- ---------------------------------------------------------------------
-- Chat: only the student and tutor of a room (who must be assigned).
-- ---------------------------------------------------------------------
alter table public.chat_rooms    enable row level security;
alter table public.chat_messages enable row level security;

create policy chat_rooms_read on public.chat_rooms
  for select to authenticated
  using (
    student_id = (select auth.uid())
    or tutor_id = (select auth.uid())
    or (select private.is_admin())
  );
create policy chat_rooms_insert on public.chat_rooms
  for insert to authenticated
  with check (
    (student_id = (select auth.uid()) and private.is_student_of(tutor_id))
    or (tutor_id = (select auth.uid()) and private.is_tutor_of(student_id))
  );

create policy chat_messages_read on public.chat_messages
  for select to authenticated
  using (
    exists (
      select 1 from public.chat_rooms r
      where r.id = chat_messages.room_id
        and (r.student_id = (select auth.uid()) or r.tutor_id = (select auth.uid()))
    )
    or (select private.is_admin())
  );
create policy chat_messages_insert on public.chat_messages
  for insert to authenticated
  with check (
    sender_id = (select auth.uid())
    and exists (
      select 1 from public.chat_rooms r
      where r.id = chat_messages.room_id
        and (r.student_id = (select auth.uid()) or r.tutor_id = (select auth.uid()))
    )
  );
-- Participants can mark messages read.
create policy chat_messages_mark_read on public.chat_messages
  for update to authenticated
  using (
    exists (
      select 1 from public.chat_rooms r
      where r.id = chat_messages.room_id
        and (r.student_id = (select auth.uid()) or r.tutor_id = (select auth.uid()))
    )
  )
  with check (
    exists (
      select 1 from public.chat_rooms r
      where r.id = chat_messages.room_id
        and (r.student_id = (select auth.uid()) or r.tutor_id = (select auth.uid()))
    )
  );

-- ---------------------------------------------------------------------
-- Tutor resources (consolidates 13 overlapping policies into 3 per table)
-- ---------------------------------------------------------------------
alter table public.tutor_resources        enable row level security;
alter table public.tutor_resource_modules enable row level security;
alter table public.tutor_resource_items   enable row level security;

create policy tutor_resources_read on public.tutor_resources
  for select to authenticated
  using (
    tutor_id = (select auth.uid())
    or private.is_student_of(tutor_id)
    or (select private.is_admin())
  );
create policy tutor_resources_owner_write on public.tutor_resources
  for all to authenticated
  using (tutor_id = (select auth.uid()))
  with check (tutor_id = (select auth.uid()));
create policy tutor_resources_admin_write on public.tutor_resources
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy tutor_resource_modules_read on public.tutor_resource_modules
  for select to authenticated
  using (
    exists (
      select 1 from public.tutor_resources tr
      where tr.id = tutor_resource_modules.resource_id
        and (tr.tutor_id = (select auth.uid())
             or private.is_student_of(tr.tutor_id)
             or (select private.is_admin()))
    )
  );
create policy tutor_resource_modules_owner_write on public.tutor_resource_modules
  for all to authenticated
  using (
    exists (select 1 from public.tutor_resources tr
            where tr.id = tutor_resource_modules.resource_id and tr.tutor_id = (select auth.uid()))
  )
  with check (
    exists (select 1 from public.tutor_resources tr
            where tr.id = tutor_resource_modules.resource_id and tr.tutor_id = (select auth.uid()))
  );
create policy tutor_resource_modules_admin_write on public.tutor_resource_modules
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy tutor_resource_items_read on public.tutor_resource_items
  for select to authenticated
  using (
    exists (
      select 1
      from public.tutor_resource_modules m
      join public.tutor_resources tr on tr.id = m.resource_id
      where m.id = tutor_resource_items.module_id
        and (tr.tutor_id = (select auth.uid())
             or private.is_student_of(tr.tutor_id)
             or (select private.is_admin()))
    )
  );
create policy tutor_resource_items_owner_write on public.tutor_resource_items
  for all to authenticated
  using (
    exists (select 1 from public.tutor_resource_modules m
            join public.tutor_resources tr on tr.id = m.resource_id
            where m.id = tutor_resource_items.module_id and tr.tutor_id = (select auth.uid()))
  )
  with check (
    exists (select 1 from public.tutor_resource_modules m
            join public.tutor_resources tr on tr.id = m.resource_id
            where m.id = tutor_resource_items.module_id and tr.tutor_id = (select auth.uid()))
  );
create policy tutor_resource_items_admin_write on public.tutor_resource_items
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- ---------------------------------------------------------------------
-- Tutor applications: applicant inserts/reads own; admin reviews.
-- ---------------------------------------------------------------------
alter table public.tutor_applications enable row level security;

create policy tutor_applications_read on public.tutor_applications
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy tutor_applications_insert_own on public.tutor_applications
  for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'pending');
create policy tutor_applications_admin_write on public.tutor_applications
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- ---------------------------------------------------------------------
-- Public forms: anyone may submit; only staff can read.
-- ---------------------------------------------------------------------
alter table public.contact_messages    enable row level security;
alter table public.mentorship_requests enable row level security;

create policy contact_messages_submit on public.contact_messages
  for insert to anon, authenticated with check (true);
create policy contact_messages_admin on public.contact_messages
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy mentorship_requests_submit on public.mentorship_requests
  for insert to anon, authenticated
  with check (coalesce(status, 'pending') = 'pending');
create policy mentorship_requests_read on public.mentorship_requests
  for select to authenticated
  using (tutor_id = (select auth.uid()) or (select private.is_admin()));
create policy mentorship_requests_staff_update on public.mentorship_requests
  for update to authenticated
  using (tutor_id = (select auth.uid()) or (select private.is_admin()))
  with check (tutor_id = (select auth.uid()) or (select private.is_admin()));

-- ---------------------------------------------------------------------
-- Batches (not used by the app yet): admin manages; students read their own.
-- ---------------------------------------------------------------------
alter table public.batches           enable row level security;
alter table public.batch_enrollments enable row level security;

create policy batches_read on public.batches
  for select to authenticated using (true);
create policy batches_admin_write on public.batches
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy batch_enrollments_read on public.batch_enrollments
  for select to authenticated
  using (student_id = (select auth.uid()) or (select private.is_admin()));
create policy batch_enrollments_admin_write on public.batch_enrollments
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

commit;
