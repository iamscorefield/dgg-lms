-- Rollback for 20261222120000_admin_mail.sql (removes admin mail and all its messages).
drop table if exists public.mail_messages;
drop table if exists public.mail_threads;
