-- Lesson video views: records that a learner watched a lesson's video
-- (played to the end, or at least 80% of it), on the website or the app.
-- One row per learner per lesson; watching again does nothing.
-- Keys match lesson_slides / quiz_attempts: course_id and module_id (the module's position) as text.
--
-- Reads: a learner sees their own rows; admins see all (progress reports use the service role).
-- Writes: a signed-in learner can add only their own rows. No update/delete for users.
-- Rollback: supabase/rollbacks/20261224120000_lesson_video_views.down.sql

create table if not exists public.lesson_video_views (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  course_id text not null check (length(course_id) between 1 and 20),
  module_id text not null check (length(module_id) between 1 and 20),
  lesson_number integer not null check (lesson_number between 1 and 500),
  watched_at timestamptz not null default now(),
  primary key (user_id, course_id, module_id, lesson_number)
);
create index if not exists lesson_video_views_course_idx on public.lesson_video_views (course_id, user_id);

alter table public.lesson_video_views enable row level security;

revoke all on public.lesson_video_views from anon, authenticated;
grant select, insert on public.lesson_video_views to authenticated;

drop policy if exists lesson_video_views_read on public.lesson_video_views;
create policy lesson_video_views_read on public.lesson_video_views
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));

drop policy if exists lesson_video_views_insert on public.lesson_video_views;
create policy lesson_video_views_insert on public.lesson_video_views
  for insert to authenticated
  with check (user_id = (select auth.uid()) and watched_at > now() - interval '5 minutes');
