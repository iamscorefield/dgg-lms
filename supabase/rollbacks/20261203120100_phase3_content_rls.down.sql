-- Rollback for 20261203120100_phase3_content_rls: restores RLS state and policies of these tables
-- exactly as captured in supabase/snapshots/2026-12-03_before_rls.sql.
begin;

do $$
declare r record;
begin
  for r in select policyname, tablename from pg_policies
    where schemaname = 'public' and tablename in ('courses', 'course_modules', 'course_outcomes', 'course_resources', 'module_lessons', 'module_assessments', 'lesson_slides', 'assessment_banks')
  loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

alter table public.assessment_banks disable row level security;
alter table public.course_modules enable row level security;
alter table public.course_outcomes enable row level security;
alter table public.course_resources enable row level security;
alter table public.courses enable row level security;
alter table public.lesson_slides disable row level security;
alter table public.module_assessments enable row level security;
alter table public.module_lessons enable row level security;
create policy "Authenticated read and write" on public.course_modules as PERMISSIVE for ALL to authenticated using (true) with check (true);
create policy "Authenticated read and write" on public.course_outcomes as PERMISSIVE for ALL to authenticated using (true) with check (true);
create policy "Authenticated read and write" on public.course_resources as PERMISSIVE for ALL to authenticated using (true) with check (true);
create policy "Authenticated read and write" on public.courses as PERMISSIVE for ALL to authenticated using (true) with check (true);
create policy "Public can read courses" on public.courses as PERMISSIVE for SELECT to public using (true);
create policy "Authenticated read and write" on public.module_assessments as PERMISSIVE for ALL to authenticated using (true) with check (true);
create policy "Authenticated read and write" on public.module_lessons as PERMISSIVE for ALL to authenticated using (true) with check (true);
create policy "Students can see module lessons" on public.module_lessons as PERMISSIVE for SELECT to public using (true);

commit;
