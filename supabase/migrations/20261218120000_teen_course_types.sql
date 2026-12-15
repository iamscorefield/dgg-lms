-- Teen Programme course types (separate from adult courses):
--   teen_free  free taster courses
--   teen_prep  the Prep package (4 courses, one price)
--   teen_main  the 10 specialisation tracks (Basic / Standard / Advance)
begin;
alter table public.courses drop constraint if exists check_course_type;
alter table public.courses add constraint check_course_type check (course_type = any (array[
  'prep', 'business', 'main', 'free', 'self-paced', 'cohort-based', 'live',
  'teen_free', 'teen_prep', 'teen_main'
]));
commit;
