-- Undo 20261207120000_quiz_feedback_and_attempts.sql
begin;
drop table if exists public.quiz_attempts;
alter table public.assessment_banks drop column if exists explanation;
commit;
