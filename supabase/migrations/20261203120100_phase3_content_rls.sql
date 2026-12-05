-- =====================================================================
-- Phase 3: Course catalogue & learning content.
--
-- Before: any signed-in user could INSERT/UPDATE/DELETE courses, modules,
-- lessons and assessments ("Authenticated read and write" = true/true).
-- After:  catalogue is readable; only admins can change it.
--
-- Depends on: Phase 2 (private.is_admin()).
-- Rollback:   supabase/rollbacks/20261203120100_phase3_content_rls.down.sql
-- =====================================================================
begin;

-- Drop every existing policy on these tables so we start from a known state.
do $$
declare r record;
begin
  for r in
    select policyname, tablename from pg_policies
    where schemaname = 'public'
      and tablename in ('courses','course_modules','course_outcomes','course_resources',
                        'module_lessons','module_assessments','lesson_slides','assessment_banks')
  loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- Public catalogue (landing page, navbar, course pages): readable by all.
-- ---------------------------------------------------------------------
alter table public.courses         enable row level security;
alter table public.course_modules  enable row level security;
alter table public.course_outcomes enable row level security;

create policy courses_read on public.courses
  for select to anon, authenticated using (true);
create policy courses_admin_write on public.courses
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy course_modules_read on public.course_modules
  for select to anon, authenticated using (true);
create policy course_modules_admin_write on public.course_modules
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy course_outcomes_read on public.course_outcomes
  for select to anon, authenticated using (true);
create policy course_outcomes_admin_write on public.course_outcomes
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- ---------------------------------------------------------------------
-- Learning content: signed-in users only (no anonymous scraping of
-- lesson videos/PDFs, slides or question banks); admins manage it.
-- ---------------------------------------------------------------------
alter table public.course_resources   enable row level security;
alter table public.module_lessons     enable row level security;
alter table public.module_assessments enable row level security;
alter table public.lesson_slides      enable row level security;
alter table public.assessment_banks   enable row level security;

create policy course_resources_read on public.course_resources
  for select to authenticated using (true);
create policy course_resources_admin_write on public.course_resources
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy module_lessons_read on public.module_lessons
  for select to authenticated using (true);
create policy module_lessons_admin_write on public.module_lessons
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy module_assessments_read on public.module_assessments
  for select to authenticated using (true);
create policy module_assessments_admin_write on public.module_assessments
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy lesson_slides_read on public.lesson_slides
  for select to authenticated using (true);
create policy lesson_slides_admin_write on public.lesson_slides
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- NOTE: correct_option_index is still readable by signed-in students.
-- Moving grading server-side is a pending product decision (see plan #10).
create policy assessment_banks_read on public.assessment_banks
  for select to authenticated using (true);
create policy assessment_banks_admin_write on public.assessment_banks
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

commit;
