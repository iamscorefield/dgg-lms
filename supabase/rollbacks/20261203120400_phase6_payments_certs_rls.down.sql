-- Rollback for 20261203120400_phase6_payments_certs_rls: restores RLS state and policies of these tables
-- exactly as captured in supabase/snapshots/2026-12-03_before_rls.sql.
begin;

do $$
declare r record;
begin
  for r in select policyname, tablename from pg_policies
    where schemaname = 'public' and tablename in ('enrollments', 'certifications', 'admin_ledgers')
  loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

alter table public.admin_ledgers enable row level security;
alter table public.certifications disable row level security;
alter table public.enrollments disable row level security;
create policy "Allow authenticated insert access to admin ledgers" on public.admin_ledgers as PERMISSIVE for INSERT to authenticated with check (true);
create policy "Allow public read access to admin ledgers" on public.admin_ledgers as PERMISSIVE for SELECT to public using (true);
create policy "Students can insert own enrollments" on public.enrollments as PERMISSIVE for INSERT to public with check ((auth.uid() = student_id));
create policy "Students can view own enrollments" on public.enrollments as PERMISSIVE for SELECT to public using ((auth.uid() = student_id));
create policy "Users can view own enrollments" on public.enrollments as PERMISSIVE for SELECT to public using ((auth.uid() = student_id));

commit;
