-- =====================================================================
-- "Your account is approved" email
-- ---------------------------------------------------------------------
-- When a student or tutor becomes approved (status -> active, or a
-- pending tutor is promoted to tutor while active), the database calls
-- /api/webhook/account-approved, which sends the email via Resend.
-- Works no matter which admin screen made the change.
--
-- Settings live in Supabase Vault (encrypted, never in git):
--   app_base_url            e.g. https://learning.dglobalgrowthfield.com
--   welcome_webhook_secret  same value as WELCOME_WEBHOOK_SECRET on Vercel
-- If either is missing, nothing is sent and the update still succeeds.
-- Rollback: supabase/rollbacks/20261206120000_account_approved_email.down.sql
-- =====================================================================
begin;

create or replace function private.notify_account_approved()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url text;
  v_secret text;
begin
  if new.status = 'active'
     and new.role in ('student', 'tutor')
     and not (old.status is not distinct from 'active' and old.role is not distinct from new.role) then

    select decrypted_secret into v_url
      from vault.decrypted_secrets where name = 'app_base_url' limit 1;
    select decrypted_secret into v_secret
      from vault.decrypted_secrets where name = 'welcome_webhook_secret' limit 1;

    if v_url is null or v_secret is null then
      return new;
    end if;

    perform net.http_post(
      url := rtrim(v_url, '/') || '/api/webhook/account-approved',
      body := jsonb_build_object('user_id', new.id),
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-webhook-secret', v_secret
      ),
      timeout_milliseconds := 5000
    );
  end if;
  return new;
exception when others then
  -- Never block an approval because of email problems.
  raise warning 'Approval email not queued: %', sqlerrm;
  return new;
end;
$$;
revoke all on function private.notify_account_approved() from public;

drop trigger if exists notify_account_approved on public.profiles;
create trigger notify_account_approved
  after update of status, role on public.profiles
  for each row execute function private.notify_account_approved();

commit;
