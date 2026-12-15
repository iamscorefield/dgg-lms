-- Rollback for 20261216120000_teen_programme.sql
-- Only safe while no parent/teen accounts exist (the role check would fail).
begin;
drop trigger if exists sync_teen_status on public.teen_profiles;
drop function if exists private.sync_teen_status();
drop view if exists public.teen_consents_current;
drop table if exists public.safeguarding_concerns;
drop table if exists public.data_requests;
drop table if exists public.teen_consents;
drop table if exists public.teen_profiles;
drop table if exists public.parent_settings;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  wanted_role text := case
    when meta ->> 'role' = 'pending_tutor' then 'pending_tutor'
    else 'student'
  end;
begin
  insert into public.profiles (
    id, full_name, email, role, status, membership_status,
    whatsapp_number, institution_name, discipline, education_level
  )
  values (
    new.id,
    coalesce(nullif(meta ->> 'full_name', ''), nullif(meta ->> 'name', ''), 'Unnamed student'),
    new.email, wanted_role, 'under_review', 'free',
    nullif(meta ->> 'whatsapp_number', ''), nullif(meta ->> 'institution_name', ''),
    nullif(meta ->> 'discipline', ''), nullif(meta ->> 'education_level', '')
  )
  on conflict (id) do update
    set email = excluded.email,
        full_name = coalesce(public.profiles.full_name, excluded.full_name);

  if wanted_role = 'pending_tutor'
     and not exists (select 1 from public.tutor_applications t where t.user_id = new.id) then
    insert into public.tutor_applications (user_id, experience, qualifications, motivation, status)
    values (new.id, coalesce(meta ->> 'experience', ''), coalesce(meta ->> 'qualifications', ''),
            coalesce(meta ->> 'motivation', ''), 'pending');
  end if;
  return new;
end;
$function$;

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role = any (array['student', 'pending_tutor', 'tutor', 'admin']));
commit;
