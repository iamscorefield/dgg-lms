-- Undo 20261206120000_account_approved_email.sql
begin;
drop trigger if exists notify_account_approved on public.profiles;
drop function if exists private.notify_account_approved();
commit;
