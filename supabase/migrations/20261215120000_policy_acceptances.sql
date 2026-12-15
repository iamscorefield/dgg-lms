-- =====================================================================
-- Policy acceptances (Terms, Privacy, Refund, Safeguarding)
-- ---------------------------------------------------------------------
-- One row each time a user agrees to a version of a policy, with the time
-- set by the database (not the browser). Rows are never updated, so the
-- history stays complete.
--
-- How rows are written:
-- 1. Email sign-up: the browser sends accepted_policies in the sign-up
--    metadata (e.g. {"terms":"2.0","privacy":"2.0"}). The trigger below
--    copies it when the profile row is created. It never blocks sign-up.
-- 2. Google sign-up and the pending page's "Accept terms": the signed-in
--    user inserts their own rows (RLS allows only user_id = auth.uid()).
-- Admins can read everything; users can read their own rows.
-- Rollback: supabase/rollbacks/20261215120000_policy_acceptances.down.sql
-- =====================================================================
begin;

create table if not exists public.policy_acceptances (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  policy text not null check (policy in ('terms', 'privacy', 'refund', 'safeguarding')),
  version text not null check (length(version) between 1 and 20),
  accepted_at timestamptz not null default now(),
  source text not null default 'web' check (source in ('signup', 'oauth_signup', 'pending_page', 'web', 'parent'))
);

create index if not exists policy_acceptances_user_idx on public.policy_acceptances (user_id, policy);

alter table public.policy_acceptances enable row level security;
revoke all on public.policy_acceptances from anon;
grant select, insert on public.policy_acceptances to authenticated;

drop policy if exists "policy_acceptances: own or admin read" on public.policy_acceptances;
create policy "policy_acceptances: own or admin read"
  on public.policy_acceptances for select to authenticated
  using (user_id = (select auth.uid()) or private.is_admin());

drop policy if exists "policy_acceptances: insert own" on public.policy_acceptances;
create policy "policy_acceptances: insert own"
  on public.policy_acceptances for insert to authenticated
  with check (user_id = (select auth.uid()) and accepted_at > now() - interval '1 minute');

-- Copy accepted_policies from sign-up metadata when the profile is created.
create or replace function private.record_signup_policy_acceptances()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb;
  k text;
  v text;
begin
  select u.raw_user_meta_data -> 'accepted_policies'
    into meta
    from auth.users u
   where u.id = new.id;

  if meta is not null and jsonb_typeof(meta) = 'object' then
    for k, v in select key, value from jsonb_each_text(meta) loop
      if k in ('terms', 'privacy', 'refund', 'safeguarding') and length(v) between 1 and 20 then
        insert into public.policy_acceptances (user_id, policy, version, source)
        values (new.id, k, v, 'signup');
      end if;
    end loop;
  end if;
  return new;
exception when others then
  -- Never block account creation because of this record.
  raise warning 'record_signup_policy_acceptances failed for %: %', new.id, sqlerrm;
  return new;
end;
$$;

revoke all on function private.record_signup_policy_acceptances() from public, anon, authenticated;

drop trigger if exists record_signup_policy_acceptances on public.profiles;
create trigger record_signup_policy_acceptances
  after insert on public.profiles
  for each row execute function private.record_signup_policy_acceptances();

commit;
