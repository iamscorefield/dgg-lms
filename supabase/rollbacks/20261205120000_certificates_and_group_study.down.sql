-- Undo 20261205120000_certificates_and_group_study.sql
begin;

drop table if exists public.group_study_participants;
drop table if exists public.group_study_sessions;
drop function if exists private.group_study_add_creator();
drop function if exists private.guard_group_study_update();

drop function if exists public.admin_certificate_candidates();
drop function if exists public.get_my_certificate_status();
drop function if exists private.certificate_progress(uuid);

drop policy if exists admin_ledgers_read_own on public.admin_ledgers;
drop index if exists public.admin_ledgers_one_per_student_track;
drop index if exists public.admin_ledgers_user_id_idx;
alter table public.admin_ledgers drop constraint if exists admin_ledgers_certificate_type_check;
alter table public.admin_ledgers
  drop column if exists course_id,
  drop column if exists certificate_type,
  drop column if exists user_id;

-- Restore the phase-6 student self-insert policy.
create policy certifications_insert_own on public.certifications
  for insert to authenticated
  with check (user_id = (select auth.uid()));

commit;
