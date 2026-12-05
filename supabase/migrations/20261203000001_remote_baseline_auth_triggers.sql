-- Part of the remote baseline: triggers on auth.users that `supabase db dump`
-- does not include (it only dumps app schemas). Already present in production,
-- so this file gets marked as applied there (migration repair), never re-run.
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

drop trigger if exists on_user_sign_in on auth.users;
create trigger on_user_sign_in
  after update of last_sign_in_at on auth.users
  for each row execute function public.track_user_last_login();
