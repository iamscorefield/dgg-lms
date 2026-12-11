-- Rollback for 20261211120000_mobile_app_rpcs.sql
begin;

drop function if exists public.unregister_push_token(text);
drop function if exists public.register_push_token(text, text);
drop table if exists public.push_tokens;
drop function if exists public.enroll_free_course(bigint);
drop function if exists public.delete_my_account();

commit;
