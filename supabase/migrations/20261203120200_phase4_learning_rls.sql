-- =====================================================================
-- Phase 4: Learning data (progress, submissions, schedules, analytics).
--
-- Rule of thumb: a student owns their own rows; their assigned tutor can
-- read them; admins can read/manage everything.
--
-- Depends on: Phase 2 helpers.
-- Rollback:   supabase/rollbacks/20261203120200_phase4_learning_rls.down.sql
-- =====================================================================
begin;

do $$
declare r record;
begin
  for r in
    select policyname, tablename from pg_policies
    where schemaname = 'public'
      and tablename in ('user_enrollments','user_module_progress','assessment_submissions',
                        'student_learning_schedules','structural_engagement_counters',
                        'student_analytics_logs')
  loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- Owner-managed tables (written by the learning player / calendar in the
-- browser): owner full access, assigned tutor + admin read, admin manage.
-- ---------------------------------------------------------------------
alter table public.user_enrollments           enable row level security;
alter table public.user_module_progress       enable row level security;
alter table public.student_learning_schedules enable row level security;

-- user_enrollments
create policy user_enrollments_owner on public.user_enrollments
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy user_enrollments_staff_read on public.user_enrollments
  for select to authenticated
  using ((select private.is_admin()) or private.is_tutor_of(user_id));
create policy user_enrollments_admin_write on public.user_enrollments
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- user_module_progress
create policy user_module_progress_owner on public.user_module_progress
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy user_module_progress_staff_read on public.user_module_progress
  for select to authenticated
  using ((select private.is_admin()) or private.is_tutor_of(user_id));
create policy user_module_progress_admin_write on public.user_module_progress
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- student_learning_schedules
create policy schedules_owner on public.student_learning_schedules
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy schedules_staff_read on public.student_learning_schedules
  for select to authenticated
  using ((select private.is_admin()) or private.is_tutor_of(user_id));

-- ---------------------------------------------------------------------
-- Graded / analytics data: students may submit and read their own, but
-- never edit or delete it afterwards.
-- ---------------------------------------------------------------------
alter table public.assessment_submissions         enable row level security;
alter table public.structural_engagement_counters enable row level security;
alter table public.student_analytics_logs         enable row level security;

create policy assessment_submissions_read on public.assessment_submissions
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or (select private.is_admin())
    or private.is_tutor_of(user_id)
  );
create policy assessment_submissions_insert_own on public.assessment_submissions
  for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy assessment_submissions_admin_write on public.assessment_submissions
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy engagement_counters_read on public.structural_engagement_counters
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or (select private.is_admin())
    or private.is_tutor_of(user_id)
  );
create policy engagement_counters_owner_write on public.structural_engagement_counters
  for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy engagement_counters_owner_update on public.structural_engagement_counters
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy analytics_logs_read on public.student_analytics_logs
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or (select private.is_admin())
    or private.is_tutor_of(user_id)
  );
create policy analytics_logs_owner_write on public.student_analytics_logs
  for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy analytics_logs_owner_update on public.student_analytics_logs
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

commit;
