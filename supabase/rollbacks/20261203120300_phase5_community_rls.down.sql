-- Rollback for 20261203120300_phase5_community_rls: restores RLS state and policies of these tables
-- exactly as captured in supabase/snapshots/2026-12-03_before_rls.sql.
begin;

do $$
declare r record;
begin
  for r in select policyname, tablename from pg_policies
    where schemaname = 'public' and tablename in ('community_topics', 'community_comments', 'chat_rooms', 'chat_messages', 'one_on_one_assignments', 'one_on_one_sessions', 'peer_assessment_sessions', 'peer_assessment_submissions', 'batches', 'batch_enrollments', 'mentorship_requests', 'contact_messages', 'tutor_applications', 'tutor_resources', 'tutor_resource_modules', 'tutor_resource_items')
  loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

drop trigger if exists guard_assignment_update on public.one_on_one_assignments;
drop function if exists private.guard_assignment_update();
drop function if exists public.get_my_peer_group();

alter table public.batch_enrollments enable row level security;
alter table public.batches enable row level security;
alter table public.chat_messages disable row level security;
alter table public.chat_rooms disable row level security;
alter table public.community_comments enable row level security;
alter table public.community_topics enable row level security;
alter table public.contact_messages enable row level security;
alter table public.mentorship_requests disable row level security;
alter table public.one_on_one_assignments disable row level security;
alter table public.one_on_one_sessions enable row level security;
alter table public.peer_assessment_sessions enable row level security;
alter table public.peer_assessment_submissions enable row level security;
alter table public.tutor_applications enable row level security;
alter table public.tutor_resource_items enable row level security;
alter table public.tutor_resource_modules enable row level security;
alter table public.tutor_resources enable row level security;
create policy "Allow insert from anon" on public.contact_messages as PERMISSIVE for INSERT to anon with check (true);
create policy "Admins can view all tutor applications" on public.tutor_applications as PERMISSIVE for SELECT to authenticated using ((EXISTS ( SELECT 1
   FROM profiles p
  WHERE ((p.id = auth.uid()) AND (p.role = 'admin'::text)))));
create policy "Users can insert own tutor application" on public.tutor_applications as PERMISSIVE for INSERT to authenticated with check ((auth.uid() = user_id));
create policy "Users can view their own tutor applications" on public.tutor_applications as PERMISSIVE for SELECT to authenticated using ((user_id = auth.uid()));
create policy "Students read items for assigned tutors" on public.tutor_resource_items as PERMISSIVE for SELECT to authenticated using ((EXISTS ( SELECT 1
   FROM (((tutor_resource_modules m
     JOIN tutor_resources tr ON ((tr.id = m.resource_id)))
     JOIN one_on_one_assignments a ON ((a.tutor_id = tr.tutor_id)))
     JOIN enrollments e ON ((e.id = a.enrollment_id)))
  WHERE ((m.id = tutor_resource_items.module_id) AND (e.student_id = auth.uid())))));
create policy "Tutors manage own items" on public.tutor_resource_items as PERMISSIVE for ALL to authenticated using ((EXISTS ( SELECT 1
   FROM (tutor_resource_modules m
     JOIN tutor_resources tr ON ((tr.id = m.resource_id)))
  WHERE ((m.id = tutor_resource_items.module_id) AND (tr.tutor_id = auth.uid()))))) with check ((EXISTS ( SELECT 1
   FROM (tutor_resource_modules m
     JOIN tutor_resources tr ON ((tr.id = m.resource_id)))
  WHERE ((m.id = tutor_resource_items.module_id) AND (tr.tutor_id = auth.uid())))));
create policy tutor_owns_resource_items_manage on public.tutor_resource_items as PERMISSIVE for ALL to public using ((EXISTS ( SELECT 1
   FROM (tutor_resource_modules m
     JOIN tutor_resources tr ON ((tr.id = m.resource_id)))
  WHERE ((m.id = tutor_resource_items.module_id) AND (tr.tutor_id = auth.uid()))))) with check ((EXISTS ( SELECT 1
   FROM (tutor_resource_modules m
     JOIN tutor_resources tr ON ((tr.id = m.resource_id)))
  WHERE ((m.id = tutor_resource_items.module_id) AND (tr.tutor_id = auth.uid())))));
create policy "Students read modules for assigned tutors" on public.tutor_resource_modules as PERMISSIVE for SELECT to authenticated using ((EXISTS ( SELECT 1
   FROM ((tutor_resources tr
     JOIN one_on_one_assignments a ON ((a.tutor_id = tr.tutor_id)))
     JOIN enrollments e ON ((e.id = a.enrollment_id)))
  WHERE ((tr.id = tutor_resource_modules.resource_id) AND (e.student_id = auth.uid())))));
create policy "Tutors manage own modules" on public.tutor_resource_modules as PERMISSIVE for ALL to authenticated using ((EXISTS ( SELECT 1
   FROM tutor_resources tr
  WHERE ((tr.id = tutor_resource_modules.resource_id) AND (tr.tutor_id = auth.uid()))))) with check ((EXISTS ( SELECT 1
   FROM tutor_resources tr
  WHERE ((tr.id = tutor_resource_modules.resource_id) AND (tr.tutor_id = auth.uid())))));
create policy tutor_owns_resource_modules_manage on public.tutor_resource_modules as PERMISSIVE for ALL to public using ((EXISTS ( SELECT 1
   FROM tutor_resources tr
  WHERE ((tr.id = tutor_resource_modules.resource_id) AND (tr.tutor_id = auth.uid()))))) with check ((EXISTS ( SELECT 1
   FROM tutor_resources tr
  WHERE ((tr.id = tutor_resource_modules.resource_id) AND (tr.tutor_id = auth.uid())))));
create policy "Students see resources from their assigned tutors" on public.tutor_resources as PERMISSIVE for SELECT to authenticated using ((EXISTS ( SELECT 1
   FROM (enrollments e
     JOIN one_on_one_assignments a ON ((a.enrollment_id = e.id)))
  WHERE ((e.student_id = auth.uid()) AND (a.tutor_id = tutor_resources.tutor_id)))));
create policy "Tutors can delete own resources" on public.tutor_resources as PERMISSIVE for DELETE to public using ((auth.uid() = tutor_id));
create policy "Tutors can insert own resources" on public.tutor_resources as PERMISSIVE for INSERT to public with check ((auth.uid() = tutor_id));
create policy "Tutors can update own resources" on public.tutor_resources as PERMISSIVE for UPDATE to public using ((auth.uid() = tutor_id)) with check ((auth.uid() = tutor_id));
create policy "Tutors can view own resources" on public.tutor_resources as PERMISSIVE for SELECT to public using ((auth.uid() = tutor_id));
create policy "Tutors can view their own resources" on public.tutor_resources as PERMISSIVE for SELECT to authenticated using ((auth.uid() = tutor_id));
create policy tutor_owns_resources_manage on public.tutor_resources as PERMISSIVE for ALL to public using ((tutor_id = auth.uid())) with check ((tutor_id = auth.uid()));

commit;
