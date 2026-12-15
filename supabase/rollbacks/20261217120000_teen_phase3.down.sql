-- Rollback for 20261217120000_teen_phase3.sql
begin;
drop function if exists public.tutor_teen_roster();
drop table if exists public.teen_class_messages;
drop function if exists private.stamp_class_message();
drop function if exists private.in_teen_class(bigint);
drop trigger if exists block_teen_private_chat on public.chat_rooms;
drop function if exists private.block_teen_private_chat();
drop trigger if exists guard_teen_assignment on public.one_on_one_assignments;
drop function if exists private.guard_teen_assignment();
drop table if exists public.audit_log;
drop table if exists public.tutor_safeguarding;
drop function if exists private.tutor_is_cleared(uuid);
drop table if exists public.staff_permissions;
drop function if exists private.has_permission(text);

-- Restore the Phase 2 admin access to concerns.
drop policy if exists "safeguarding_concerns: lead" on public.safeguarding_concerns;
create policy "safeguarding_concerns: admin" on public.safeguarding_concerns
  for select to authenticated using (private.is_admin());
create policy "safeguarding_concerns: admin update" on public.safeguarding_concerns
  for update to authenticated using (private.is_admin()) with check (private.is_admin());
grant update on public.safeguarding_concerns to authenticated;
commit;
