-- Rollback for 20261219120000_server_graded_quizzes.sql
-- Restores the previous privileges (students read answers, insert their own
-- attempts and write all progress columns) and removes submit_quiz.
-- Attempts saved through submit_quiz stay; they are normal quiz_attempts rows.
begin;

drop function if exists public.submit_quiz(uuid, integer, jsonb);

revoke select on public.assessment_banks from authenticated;
grant all on public.assessment_banks to anon, authenticated;

grant all on public.quiz_attempts to anon, authenticated;
drop policy if exists quiz_attempts_insert_own on public.quiz_attempts;
create policy quiz_attempts_insert_own on public.quiz_attempts
  for insert to authenticated
  with check (user_id = (select auth.uid()));

revoke insert, update on public.user_module_progress from authenticated;
grant all on public.user_module_progress to anon, authenticated;

commit;
