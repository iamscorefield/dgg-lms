-- Rollback for 20261212120000_onboarding_tracker.sql
-- WARNING: deletes all consultation requests and follow-up notes.
begin;
drop table if exists public.onboarding_followups;
drop table if exists public.consultation_requests;
commit;
