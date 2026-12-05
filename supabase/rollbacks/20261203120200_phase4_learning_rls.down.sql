-- Rollback for 20261203120200_phase4_learning_rls: restores RLS state and policies of these tables
-- exactly as captured in supabase/snapshots/2026-12-03_before_rls.sql.
begin;

do $$
declare r record;
begin
  for r in select policyname, tablename from pg_policies
    where schemaname = 'public' and tablename in ('user_enrollments', 'user_module_progress', 'assessment_submissions', 'student_learning_schedules', 'structural_engagement_counters', 'student_analytics_logs')
  loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

alter table public.assessment_submissions disable row level security;
alter table public.structural_engagement_counters disable row level security;
alter table public.student_analytics_logs disable row level security;
alter table public.student_learning_schedules enable row level security;
alter table public.user_enrollments enable row level security;
alter table public.user_module_progress enable row level security;
create policy "Users can modify their own learning tracks" on public.student_learning_schedules as PERMISSIVE for ALL to public using ((auth.uid() = user_id));
create policy "Allow students to update their own lesson checkmarks" on public.user_enrollments as PERMISSIVE for UPDATE to public using ((auth.uid() = user_id));
create policy "Allow students to view their own progress mapping" on public.user_enrollments as PERMISSIVE for SELECT to public using ((auth.uid() = user_id));
create policy "Allow system to register new course rows" on public.user_enrollments as PERMISSIVE for INSERT to public with check ((auth.uid() = user_id));
create policy "Owner can read/write progress" on public.user_module_progress as PERMISSIVE for ALL to authenticated using ((auth.uid() = user_id)) with check ((auth.uid() = user_id));

commit;
