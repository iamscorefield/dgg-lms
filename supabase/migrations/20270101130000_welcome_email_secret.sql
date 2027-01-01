-- The welcome-email trigger held its webhook secret in plain text. It now reads it
-- from the vault (welcome_webhook_secret), like the account-approved email does.
-- Same call, same moment (a new profile). The value itself is never in this file.
-- Rollback: supabase/rollbacks/20270101130000_welcome_email_secret.down.sql
begin;

create or replace function private.send_welcome_email()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_url text;
  v_secret text;
begin
  select decrypted_secret into v_url from vault.decrypted_secrets where name = 'app_base_url' limit 1;
  select decrypted_secret into v_secret from vault.decrypted_secrets where name = 'welcome_webhook_secret' limit 1;
  if v_url is null or v_secret is null then
    raise warning 'Welcome email not queued: app_base_url or welcome_webhook_secret is missing';
    return null;
  end if;
  perform net.http_post(
    url := rtrim(v_url, '/') || '/api/webhook/welcome',
    body := jsonb_build_object('type', tg_op, 'table', tg_table_name, 'schema', tg_table_schema,
                               'record', to_jsonb(new) - 'totp_secret', 'old_record', null),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-webhook-secret', v_secret),
    timeout_milliseconds := 5000
  );
  return null;
exception when others then
  -- Never block a sign-up because of email problems.
  raise warning 'Welcome email not queued: %', sqlerrm;
  return null;
end;
$$;
revoke execute on function private.send_welcome_email() from public, anon, authenticated;

drop trigger if exists "send-welcome-email" on public.profiles;
create trigger "send-welcome-email" after insert on public.profiles
  for each row execute function private.send_welcome_email();

commit;
