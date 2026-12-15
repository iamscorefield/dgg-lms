-- Rollback for 20261218120000_teen_course_types.sql (only works while no teen_* courses exist).
begin;
alter table public.courses drop constraint if exists check_course_type;
alter table public.courses add constraint check_course_type check (course_type = any (array[
  'prep', 'business', 'main', 'free', 'self-paced', 'cohort-based', 'live'
]));
commit;
