-- Rollback for Phase 2 (profiles RLS). Restores the pre-Phase-2 behaviour
-- captured in supabase/snapshots/2026-12-03_before_rls.sql.
begin;

alter table public.profiles disable row level security;

drop policy if exists profiles_select on public.profiles;
drop policy if exists profiles_update_own on public.profiles;
drop policy if exists profiles_update_admin on public.profiles;
drop policy if exists profiles_delete_admin on public.profiles;

drop trigger if exists guard_profile_update on public.profiles;
drop function if exists private.guard_profile_update();

drop view if exists public.profile_cards;

-- Original handle_new_user()
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $function$
begin
  insert into public.profiles (id, full_name, email, role, membership_status)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'Unnamed student'),
    new.email,
    'student',
    'free'
  )
  on conflict (id) do update
  set email = excluded.email,
      full_name = coalesce(public.profiles.full_name, excluded.full_name);
  return new;
end;
$function$;

-- Helper functions are kept (later phases depend on them); drop explicitly if needed:
-- drop function if exists private.my_role(), private.is_admin(),
--   private.is_tutor_of(uuid), private.is_student_of(uuid);

commit;
