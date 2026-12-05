-- Snapshot of public schema security BEFORE RLS hardening (2026-12-03)
-- Rollback reference. Read-only export; not a migration.

alter table public.admin_ledgers enable row level security;

alter table public.assessment_banks disable row level security;

alter table public.assessment_submissions disable row level security;

alter table public.batch_enrollments enable row level security;

alter table public.batches enable row level security;

alter table public.certifications disable row level security;

alter table public.chat_messages disable row level security;

alter table public.chat_rooms disable row level security;

alter table public.community_comments enable row level security;

alter table public.community_topics enable row level security;

alter table public.contact_messages enable row level security;

alter table public.course_modules enable row level security;

alter table public.course_outcomes enable row level security;

alter table public.course_resources enable row level security;

alter table public.courses enable row level security;

alter table public.enrollments disable row level security;

alter table public.lesson_slides disable row level security;

alter table public.mentorship_requests disable row level security;

alter table public.module_assessments enable row level security;

alter table public.module_lessons enable row level security;

alter table public.one_on_one_assignments disable row level security;

alter table public.one_on_one_sessions enable row level security;

alter table public.peer_assessment_sessions enable row level security;

alter table public.peer_assessment_submissions enable row level security;

alter table public.profiles disable row level security;

alter table public.structural_engagement_counters disable row level security;

alter table public.student_analytics_logs disable row level security;

alter table public.student_learning_schedules enable row level security;

alter table public.tutor_applications enable row level security;

alter table public.tutor_resource_items enable row level security;

alter table public.tutor_resource_modules enable row level security;

alter table public.tutor_resources enable row level security;

alter table public.user_enrollments enable row level security;

alter table public.user_module_progress enable row level security;

create policy "Allow authenticated insert access to admin ledgers" on public.admin_ledgers as PERMISSIVE for INSERT to authenticated with check (true);

create policy "Allow public read access to admin ledgers" on public.admin_ledgers as PERMISSIVE for SELECT to public using (true);

create policy "Allow insert from anon" on public.contact_messages as PERMISSIVE for INSERT to anon with check (true);

create policy "Authenticated read and write" on public.course_modules as PERMISSIVE for ALL to authenticated using (true) with check (true);

create policy "Authenticated read and write" on public.course_outcomes as PERMISSIVE for ALL to authenticated using (true) with check (true);

create policy "Authenticated read and write" on public.course_resources as PERMISSIVE for ALL to authenticated using (true) with check (true);

create policy "Authenticated read and write" on public.courses as PERMISSIVE for ALL to authenticated using (true) with check (true);

create policy "Public can read courses" on public.courses as PERMISSIVE for SELECT to public using (true);

create policy "Students can insert own enrollments" on public.enrollments as PERMISSIVE for INSERT to public with check ((auth.uid() = student_id));

create policy "Students can view own enrollments" on public.enrollments as PERMISSIVE for SELECT to public using ((auth.uid() = student_id));

create policy "Users can view own enrollments" on public.enrollments as PERMISSIVE for SELECT to public using ((auth.uid() = student_id));

create policy "Authenticated read and write" on public.module_assessments as PERMISSIVE for ALL to authenticated using (true) with check (true);

create policy "Authenticated read and write" on public.module_lessons as PERMISSIVE for ALL to authenticated using (true) with check (true);

create policy "Students can see module lessons" on public.module_lessons as PERMISSIVE for SELECT to public using (true);

create policy "Users can modify their own learning tracks" on public.student_learning_schedules as PERMISSIVE for ALL to public using ((auth.uid() = user_id));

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

create policy "Allow students to update their own lesson checkmarks" on public.user_enrollments as PERMISSIVE for UPDATE to public using ((auth.uid() = user_id));

create policy "Allow students to view their own progress mapping" on public.user_enrollments as PERMISSIVE for SELECT to public using ((auth.uid() = user_id));

create policy "Allow system to register new course rows" on public.user_enrollments as PERMISSIVE for INSERT to public with check ((auth.uid() = user_id));

create policy "Owner can read/write progress" on public.user_module_progress as PERMISSIVE for ALL to authenticated using ((auth.uid() = user_id)) with check ((auth.uid() = user_id));

CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role, membership_status)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', 'Unnamed student'),
    new.email,
    'student', -- defaults role assignment
    'free'     -- defaults tier parameters
  )
  ON CONFLICT (id) DO UPDATE
  SET email = excluded.email,
      full_name = COALESCE(public.profiles.full_name, excluded.full_name);
  RETURN new;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.set_profile_tracking_id()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
  IF NEW.tracking_id IS NULL THEN
    -- Takes the first 8 characters of their Supabase Auth UUID, capitalized
    NEW.tracking_id := UPPER(SUBSTRING(NEW.id::text FROM 1 FOR 8));
  END IF;
  RETURN NEW;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.track_user_last_login()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  UPDATE public.profiles
  SET last_login_at = NEW.last_sign_in_at
  WHERE id = NEW.id;
  RETURN NEW;
END;
$function$
;
