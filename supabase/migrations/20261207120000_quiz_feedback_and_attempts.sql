-- =====================================================================
-- Quiz feedback + saved attempts
-- ---------------------------------------------------------------------
-- 1. assessment_banks.explanation: shown to the student right after they
--    submit (why the right answer is right / a model answer for theory).
-- 2. quiz_attempts: every submitted quiz, with the student's answers, so
--    students keep their history and tutors can read theory answers.
--    Students may only insert/read their own; tutors read their assigned
--    students'; admins read all. Attempts can't be edited or deleted by users.
-- Rollback: supabase/rollbacks/20261207120000_quiz_feedback_and_attempts.down.sql
-- =====================================================================
begin;

alter table public.assessment_banks add column if not exists explanation text;

create table if not exists public.quiz_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  course_id text not null,
  module_id text not null,
  lesson_number integer not null,
  score integer not null check (score between 0 and 100),
  correct integer not null check (correct >= 0),
  total_objective integer not null check (total_objective >= 0),
  passed boolean not null,
  answers jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists quiz_attempts_user_idx
  on public.quiz_attempts (user_id, course_id, module_id, lesson_number, created_at desc);

alter table public.quiz_attempts enable row level security;

create policy quiz_attempts_insert_own on public.quiz_attempts
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy quiz_attempts_read on public.quiz_attempts
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or (select private.is_admin())
    or (select private.is_tutor_of(user_id))
  );

grant select, insert on public.quiz_attempts to authenticated;

commit;
