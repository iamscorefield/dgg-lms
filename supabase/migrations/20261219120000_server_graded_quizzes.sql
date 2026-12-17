-- =====================================================================
-- Server-graded quizzes
-- ---------------------------------------------------------------------
-- Before: the browser/app downloaded each question's correct_option_index and
-- explanation, scored the quiz itself, inserted its own quiz_attempts row and
-- moved its own user_module_progress forward. Anyone with devtools could read
-- the answers or mark a quiz as passed.
--
-- After:
--   1. Students can no longer read assessment_banks.correct_option_index or
--      .explanation (column privileges). The question, options and ids stay
--      readable.
--   2. public.submit_quiz(module, lesson_number, answers) grades on the
--      server, saves the attempt and, if the student passed the quiz they are
--      on, moves the module's quiz progress forward. It returns the right
--      answers and explanations only when the attempt passed, so failing on
--      purpose no longer reveals the answers.
--   3. Students can no longer insert quiz_attempts directly, nor write
--      user_module_progress.current_assessment_index / assessments_completed.
--      Lesson progress (current_lesson_index, lessons_completed) stays
--      student-writable as before.
-- No existing rows are changed.
-- Rollback: supabase/rollbacks/20261219120000_server_graded_quizzes.down.sql
-- =====================================================================
begin;

-- 1. Hide answers ---------------------------------------------------------
revoke select on public.assessment_banks from anon, authenticated;
grant select (id, course_id, module_id, lesson_number, question_index,
              question_type, question_text, options_array)
  on public.assessment_banks to authenticated;

-- 2. Attempts only through submit_quiz ---------------------------------------
drop policy if exists quiz_attempts_insert_own on public.quiz_attempts;
revoke insert, update, delete on public.quiz_attempts from anon, authenticated;

-- 3. Quiz progress only through submit_quiz ----------------------------------
revoke insert, update on public.user_module_progress from anon, authenticated;
grant insert (user_id, module_id, current_lesson_index, lessons_completed)
  on public.user_module_progress to authenticated;
grant update (current_lesson_index, lessons_completed, updated_at)
  on public.user_module_progress to authenticated;

-- 4. Grader ----------------------------------------------------------------
create or replace function public.submit_quiz(
  p_module_id uuid,
  p_lesson_number integer,
  p_answers jsonb
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_course bigint;
  v_course_text text;
  v_pos text;
  v_quizzes integer[];
  v_quiz_index integer;
  v_total integer;
  v_correct integer;
  v_score integer;
  v_passed boolean;
  v_stored jsonb;
  v_review jsonb;
  v_progress public.user_module_progress;
  v_advanced boolean := false;
  v_finished boolean := false;
begin
  if v_uid is null then
    raise exception 'Not signed in' using errcode = '28000';
  end if;
  if p_answers is null or jsonb_typeof(p_answers) <> 'object' then
    p_answers := '{}'::jsonb;
  end if;
  if octet_length(p_answers::text) > 200000 then
    raise exception 'Answers too long' using errcode = '22001';
  end if;

  -- Module -> course and 1-based position (same order the apps use).
  select m.course_id, m.pos::text
    into v_course, v_pos
  from (
    select id, course_id,
           row_number() over (partition by course_id order by sort_order, id) as pos
    from public.course_modules
    where course_id = (select course_id from public.course_modules where id = p_module_id)
  ) m
  where m.id = p_module_id;
  if v_course is null then
    raise exception 'Module not found' using errcode = 'P0002';
  end if;
  v_course_text := v_course::text;

  select array_agg(distinct b.lesson_number order by b.lesson_number)
    into v_quizzes
  from public.assessment_banks b
  where b.course_id = v_course_text and b.module_id = v_pos;
  v_quiz_index := array_position(v_quizzes, p_lesson_number) - 1;
  if v_quiz_index is null then
    raise exception 'Quiz not found' using errcode = 'P0002';
  end if;

  -- Grade.
  with q as (
    select b.id, b.question_index, b.correct_option_index, b.explanation,
           case when b.question_type = 'theory' then 'theory' else 'objective' end as qtype,
           p_answers -> (b.id::text) as ans
    from public.assessment_banks b
    where b.course_id = v_course_text and b.module_id = v_pos and b.lesson_number = p_lesson_number
  ), g as (
    select q.*,
           case
             when qtype = 'theory' then null
             else coalesce(
               (case when jsonb_typeof(ans) = 'number' and (ans #>> '{}') ~ '^[0-9]{1,6}$'
                     then (ans #>> '{}')::integer end) = correct_option_index,
               false)
           end as is_correct
    from q
  )
  select count(*) filter (where qtype = 'objective'),
         count(*) filter (where is_correct),
         jsonb_agg(jsonb_build_object('question_id', id, 'type', qtype,
                                      'answer', coalesce(ans, 'null'::jsonb),
                                      'correct', is_correct)
                   order by question_index, id),
         jsonb_agg(jsonb_build_object('question_id', id, 'correct', is_correct,
                                      'correct_option_index', correct_option_index,
                                      'explanation', explanation)
                   order by question_index, id)
    into v_total, v_correct, v_stored, v_review
  from g;

  v_score := case when v_total > 0 then round(v_correct * 100.0 / v_total)::integer else 100 end;
  v_passed := v_score >= 80;

  insert into public.quiz_attempts
    (user_id, course_id, module_id, lesson_number, score, correct, total_objective, passed, answers)
  values
    (v_uid, v_course_text, v_pos, p_lesson_number, v_score, v_correct, v_total, v_passed, v_stored);

  -- Only passing the student's current quiz (with its lesson read) moves progress.
  select * into v_progress
  from public.user_module_progress
  where user_id = v_uid and module_id = p_module_id
  order by created_at
  limit 1
  for update;

  if v_passed and v_progress.id is not null
     and not v_progress.assessments_completed
     and v_progress.current_assessment_index = v_quiz_index
     and (v_progress.lessons_completed or v_progress.current_lesson_index > v_quiz_index) then
    v_advanced := true;
    v_finished := v_quiz_index + 1 >= coalesce(array_length(v_quizzes, 1), 0);
    update public.user_module_progress
       set current_assessment_index = case when v_finished then greatest(array_length(v_quizzes, 1) - 1, 0)
                                           else v_quiz_index + 1 end,
           assessments_completed = v_finished,
           updated_at = now()
     where id = v_progress.id
    returning * into v_progress;
  end if;

  return jsonb_build_object(
    'score', v_score,
    'correct', v_correct,
    'total', v_total,
    'passed', v_passed,
    'pass_mark', 80,
    'advanced', v_advanced,
    'finished_module', v_finished,
    'progress', case when v_progress.id is null then null else to_jsonb(v_progress) end,
    -- Right answers and explanations only after a pass.
    'review', case when v_passed then v_review
                   else (select coalesce(jsonb_agg(jsonb_build_object('question_id', r->'question_id',
                                                                      'correct', r->'correct')), '[]'::jsonb)
                         from jsonb_array_elements(v_review) r) end
  );
end;
$$;

revoke all on function public.submit_quiz(uuid, integer, jsonb) from public, anon;
grant execute on function public.submit_quiz(uuid, integer, jsonb) to authenticated;

commit;
