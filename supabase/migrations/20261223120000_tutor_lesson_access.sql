-- Tutors can read lessons: approved tutors (role tutor, status active, Tutor
-- Terms accepted) may read every published adult course, to prepare and teach.
-- Teen Programme courses keep their own rule (private.in_teen_class).
-- Only private.can_study changes; it guards lesson_slides, my_module_access and submit_quiz.
-- Rollback: supabase/rollbacks/20261223120000_tutor_lesson_access.down.sql

CREATE OR REPLACE FUNCTION private.can_study(p_course text, p_pos text)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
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

  -- Approved tutors (active, Tutor Terms accepted) read every published adult course.
  if v_role = 'tutor' and exists (
    select 1 from public.profiles tp
    where tp.id = v_uid
      and coalesce(tp.status::text, 'active') = 'active'
      and tp.terms_accepted_at is not null
  ) then
    return true;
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
$function$;
