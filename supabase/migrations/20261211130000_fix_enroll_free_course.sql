-- =====================================================================
-- Fix: enroll_free_course must only accept courses explicitly marked free.
-- Prep and Business courses have price 0 in public.courses (they are paid
-- through their own flow), so the old "price <= 0" check let any signed-in
-- user unlock them for free. Same rule as the web POST /api/enroll.
-- Rollback: re-run section 2 of 20261211120000_mobile_app_rpcs.sql
-- =====================================================================
begin;

create or replace function public.enroll_free_course(p_course_id bigint)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  c record;
  t text;
begin
  if uid is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;

  select id, is_free, course_type into c from public.courses where id = p_course_id;
  if not found then
    raise exception 'Course not found' using errcode = 'P0002';
  end if;

  t := lower(coalesce(c.course_type, ''));
  if coalesce(c.is_free, false) is not true
     or t in ('main', 'prep') or t like '%business%' then
    raise exception 'This course is not free' using errcode = '42501';
  end if;

  insert into public.enrollments (student_id, course_id, payment_status, enrolled_at)
  values (uid, p_course_id, 'paid', now())
  on conflict (student_id, course_id) do update
    set payment_status = 'paid', enrolled_at = now()
    where public.enrollments.payment_status is distinct from 'paid';
end;
$$;

revoke all on function public.enroll_free_course(bigint) from public, anon;
grant execute on function public.enroll_free_course(bigint) to authenticated;

commit;
