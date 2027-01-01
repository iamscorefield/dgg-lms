-- Undo 20270101130000_welcome_email_secret.sql: back to the built-in webhook trigger,
-- using the secret that is in the vault now.
begin;
drop trigger if exists "send-welcome-email" on public.profiles;
do $$
declare
  v_secret text;
begin
  select decrypted_secret into strict v_secret from vault.decrypted_secrets where name = 'welcome_webhook_secret';
  execute format(
    'create trigger "send-welcome-email" after insert on public.profiles for each row execute function supabase_functions.http_request(%L, %L, %L, %L, %L)',
    'https://learning.dglobalgrowthfield.com/api/webhook/welcome', 'POST',
    json_build_object('Content-type', 'application/json', 'x-webhook-secret', v_secret)::text, '{}', '5000');
end $$;
drop function if exists private.send_welcome_email();
commit;
