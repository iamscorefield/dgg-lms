-- Undo 20270101120000_alerts.sql. Removes only what it added (alerts and the
-- browsers that turned on pop-ups); messages, submissions and payments are untouched.
begin;
do $$
declare t text;
begin
  foreach t in array array['mail_messages', 'chat_messages', 'teen_class_messages', 'community_comments', 'quiz_attempts',
    'peer_assessment_submissions', 'peer_assessment_sessions', 'group_study_sessions', 'one_on_one_sessions',
    'one_on_one_assignments', 'enrollments', 'profiles', 'tutor_applications', 'assessment_bookings',
    'consultation_requests', 'contact_messages', 'mentorship_requests', 'data_requests', 'safeguarding_concerns'] loop
    execute format('drop trigger if exists alert_new on public.%I', t);
  end loop;
end $$;
drop function if exists public.my_unread(), public.unread_for(uuid), public.read_my_alerts(text),
  public.save_push_subscription(text, text, text), public.remove_push_subscription(text);
drop table if exists public.alerts;
drop table if exists public.push_subscriptions;
drop function if exists private.unread_counts(uuid), private.push_alert(), private.alert_on_change(), private.students_of(uuid),
  private.tutors_of(uuid), private.alert_admins(text, text, text, text, uuid),
  private.add_alert(uuid, text, text, text, text, uuid), private.alert_name(uuid);
commit;
