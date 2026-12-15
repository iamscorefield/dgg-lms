-- Rollback for 20261215120000_policy_acceptances.sql
begin;
drop trigger if exists record_signup_policy_acceptances on public.profiles;
drop function if exists private.record_signup_policy_acceptances();
drop table if exists public.policy_acceptances;
commit;
