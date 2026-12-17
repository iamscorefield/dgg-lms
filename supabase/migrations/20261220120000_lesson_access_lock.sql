-- =====================================================================
-- Lesson access lock (server-side payment gating)
-- ---------------------------------------------------------------------
-- Before: lesson_slides was readable by every signed-in user. Payment and
-- tier checks only lived in the apps, so a free account could open paid
-- lessons straight from the API (and, on the web, Prep/Business courses
-- were treated as free because their price column is 0).
--
-- After:
--   private.can_study(course_id, module_position) decides, in the database,
--   whether the signed-in user may study a module. Same rules as the apps:
--     admin                -> everything
--     draft course         -> admins only
--     teen course          -> teens: teen_free, or paid + active (in_teen_class);
--                             cleared tutors of a teen in that course
--     teen user            -> teen courses only
--     free course          -> everyone (is_free, or type contains free/resource)
--     prep                 -> profiles.prep_paid or a paid enrollment
--     business             -> profiles.business_paid or a paid enrollment
--     main                 -> paid enrollment, module position within the tier
--                             (unlocked_modules if set; advance all, standard 4, basic 2)
--   lesson_slides rows are readable only where can_study is true.
--   public.lesson_outline(course) gives lesson numbers/titles (no content)
--   so course pages can still list locked modules' lessons.
--   public.my_course_access(module) tells the module page whether to open.
--   submit_quiz refuses modules the student can't study.
-- No rows are changed.
-- Rollback: supabase/rollbacks/20261220120000_lesson_access_lock.down.sql
-- =====================================================================
begin;

create or replace function private.can_study(p_course text, p_pos text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_role text;
  v_prep boolean;
  v_business boolean;
  c record;
  e record;
  v_pos integer;
  v_total integer;
  v_unlocked integer;
begin
  if v_uid is null or p_course !~ '^[0-9]{1,12}$' then
    return false;
  end if;

  select pr.role::text, coalesce(pr.prep_paid, false), coalesce(pr.business_paid, false)
    into v_role, v_prep, v_business
  from public.profiles pr where pr.id = v_uid;

  if v_role = 'admin' then
    return true;
  end if;

  select co.id, lower(coalesce(co.course_type, '')) as t, coalesce(co.is_free, false) as is_free, co.status
    into c
  from public.courses co where co.id = p_course::bigint;
  if c.id is null or c.status is distinct from 'published' then
    return false;
  end if;

  -- Teen Programme
  if c.t like 'teen\_%' then
    if v_role = 'teen' and c.t = 'teen_free' then
      return true;
    end if;
    return private.in_teen_class(c.id);
  end if;
  if v_role = 'teen' then
    return false;
  end if;

  if c.is_free or c.t like '%free%' or c.t like '%resource%' then
    return true;
  end if;

  select en.access_tier, en.unlocked_modules
    into e
  from public.enrollments en
  where en.student_id = v_uid and en.course_id = c.id and en.payment_status = 'paid'
  order by en.id
  limit 1;

  if c.t in ('prep', 'prep_course', 'precourse') then
    return v_prep or found;
  end if;
  if c.t like '%business%' then
    return v_business or found;
  end if;

  -- Main (tiered)
  if not found then
    return false;
  end if;
  v_pos := case when p_pos ~ '^[0-9]{1,4}$' then p_pos::integer else null end;
  if v_pos is null then
    return false;
  end if;
  select count(*) into v_total from public.course_modules m where m.course_id = c.id;
  v_unlocked := case
    when coalesce(e.unlocked_modules, 0) > 0 then e.unlocked_modules
    when lower(coalesce(e.access_tier, '')) = 'advance' then greatest(7, v_total)
    when lower(coalesce(e.access_tier, '')) = 'standard' then 4
    else 2
  end;
  return v_pos <= v_unlocked;
end;
$$;
revoke all on function private.can_study(text, text) from public, anon;
grant execute on function private.can_study(text, text) to authenticated;

-- Lesson content: only for modules the user may study.
drop policy if exists lesson_slides_read on public.lesson_slides;
create policy lesson_slides_read on public.lesson_slides
  for select to authenticated
  using ((select private.is_admin()) or private.can_study(course_id, module_id));

-- Outline (no content) for course pages.
create or replace function public.lesson_outline(p_course_id bigint)
returns table (module_id text, lesson_number integer, slide_index integer, slide_title text)
language sql
stable
security definer
set search_path = ''
as $$
  select s.module_id, s.lesson_number, s.slide_index, s.slide_title
  from public.lesson_slides s
  join public.courses c on c.id = p_course_id
  where s.course_id = p_course_id::text
    and (select auth.uid()) is not null
    and (c.status = 'published' or (select private.is_admin()))
  order by s.module_id, s.lesson_number, s.slide_index;
$$;
revoke all on function public.lesson_outline(bigint) from public, anon;
grant execute on function public.lesson_outline(bigint) to authenticated;

-- Module page gate.
create or replace function public.my_module_access(p_module_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select private.can_study(m.course_id::text, m.pos::text)
    from (
      select id, course_id,
             row_number() over (partition by course_id order by sort_order, id) as pos
      from public.course_modules
      where course_id = (select course_id from public.course_modules where id = p_module_id)
    ) m
    where m.id = p_module_id
  ), false);
$$;
revoke all on function public.my_module_access(uuid) from public, anon;
grant execute on function public.my_module_access(uuid) to authenticated;

-- Quizzes: only for modules the student may study (same function as before plus this check).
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
  if not private.can_study(v_course_text, v_pos) then
    raise exception 'You don''t have access to this module yet' using errcode = '42501';
  end if;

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


commit;
