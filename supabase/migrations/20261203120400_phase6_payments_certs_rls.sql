-- =====================================================================
-- Phase 6: Payments (enrollments) and certificates.
--
-- Before: enrollments had RLS OFF (anyone could mark themselves paid),
-- admin_ledgers allowed any signed-in user to insert certificates and
-- anyone to read them, certifications was wide open.
-- After:  only the server (service role, after verifying with Paystack)
--         or an admin can grant paid access or issue ledger certificates.
--         Public verification goes through /api/verify-certificate.
--
-- Depends on: Phase 1 code (api/enroll, api/paystack/verify, webhook on
--             the service-role client) and Phase 2 helpers.
-- Rollback:   supabase/rollbacks/20261203120400_phase6_payments_certs_rls.down.sql
-- =====================================================================
begin;

do $$
declare r record;
begin
  for r in
    select policyname, tablename from pg_policies
    where schemaname = 'public'
      and tablename in ('enrollments','certifications','admin_ledgers')
  loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- Enrollments: read own / assigned / all (admin). No browser writes
-- except admins; students enroll via /api/enroll and pay via Paystack.
-- ---------------------------------------------------------------------
alter table public.enrollments enable row level security;

create policy enrollments_read on public.enrollments
  for select to authenticated
  using (
    student_id = (select auth.uid())
    or (select private.is_admin())
    or private.is_tutor_of(student_id)
  );
create policy enrollments_admin_write on public.enrollments
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- ---------------------------------------------------------------------
-- LMS certifications: issued by the learning player for the student
-- themself; cannot be edited/deleted by the student afterwards.
-- ---------------------------------------------------------------------
alter table public.certifications enable row level security;

create policy certifications_read on public.certifications
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy certifications_insert_own on public.certifications
  for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy certifications_admin_write on public.certifications
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- ---------------------------------------------------------------------
-- Admin-issued certificate ledger: admins only (the deploy-certificate API
-- uses the service role after an admin check).
-- ---------------------------------------------------------------------
alter table public.admin_ledgers enable row level security;

create policy admin_ledgers_admin on public.admin_ledgers
  for all to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

commit;
