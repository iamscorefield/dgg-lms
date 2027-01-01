-- Alerts: a bell, a red number and pop-ups on the phone or computer whenever a
-- message, submission, booking, enquiry or payment arrives for someone.
--
-- 1. alerts              one row per person per event (people only see their own)
-- 2. push_subscriptions  browsers that turned on pop-ups (server and functions only)
-- 3. triggers            add alerts when things happen; they never block the action
-- 4. unread numbers      my_unread() for the signed-in person, unread_for() for the server
--
-- Messages and tutor chat keep using their own read marks (mail_threads, chat_messages),
-- so the number is right for messages that arrived before this change too.
-- Admins are shown only as "Admin". Teen class alerts never carry the message or a name.
-- Pop-ups are sent by the site (/api/push): the database sends it only the alert id.
-- Rollback: supabase/rollbacks/20270101120000_alerts.down.sql
begin;

-- 1. Alerts ---------------------------------------------------------------
create table if not exists public.alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- Who it is about: when they delete their account, alerts naming them go too.
  actor_id uuid references auth.users (id) on delete cascade,
  kind text not null,
  title text not null,
  body text not null default '',
  link text not null check (link like '/%' and link not like '//%'),
  created_at timestamptz not null default now(),
  read_at timestamptz,
  pushed_at timestamptz
);
create index if not exists alerts_user_idx on public.alerts (user_id, created_at desc);
create index if not exists alerts_unread_idx on public.alerts (user_id, link) where read_at is null;
create index if not exists alerts_actor_idx on public.alerts (actor_id);

alter table public.alerts enable row level security;
revoke all on public.alerts from anon, authenticated;
grant select on public.alerts to authenticated;
create policy alerts_read_own on public.alerts
  for select to authenticated using (user_id = (select auth.uid()));

-- 2. Browsers that turned on pop-ups --------------------------------------
create table if not exists public.push_subscriptions (
  endpoint text primary key check (length(endpoint) <= 1000
    and endpoint ~ '^https://([a-z0-9-]+\.)*(googleapis\.com|google\.com|mozilla\.com|windows\.com|apple\.com)/'),
  user_id uuid not null references auth.users (id) on delete cascade,
  p256dh text not null check (length(p256dh) <= 200),
  auth text not null check (length(auth) <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists push_subscriptions_user_idx on public.push_subscriptions (user_id);
alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from anon, authenticated;

-- A phone can change hands (or a family can share one): saving moves it to whoever is signed in.
create or replace function public.save_push_subscription(p_endpoint text, p_p256dh text, p_auth text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null then
    raise exception 'Not signed in' using errcode = '28000';
  end if;
  insert into public.push_subscriptions (endpoint, user_id, p256dh, auth)
  values (p_endpoint, uid, p_p256dh, p_auth)
  on conflict (endpoint) do update
    set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, updated_at = now();
end;
$$;

create or replace function public.remove_push_subscription(p_endpoint text)
returns void language sql security definer set search_path = '' as $$
  delete from public.push_subscriptions where endpoint = p_endpoint and user_id = (select auth.uid());
$$;

-- 3. Adding alerts --------------------------------------------------------
create or replace function private.alert_name(p_user uuid)
returns text language sql stable security definer set search_path = '' as $$
  select coalesce((
    select case
      when p.role = 'admin' then 'Admin'
      when p.role = 'teen' then (select t.first_name from public.teen_profiles t where t.user_id = p.id)
      else nullif(btrim(p.full_name), '')
    end
    from public.profiles p where p.id = p_user), 'A learner');
$$;

create or replace function private.add_alert(p_user uuid, p_kind text, p_title text, p_body text, p_link text, p_actor uuid default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
  -- Nobody is alerted about what they did themselves.
  if p_user is null or p_user = p_actor or p_user = (select auth.uid()) then
    return;
  end if;
  -- Quiz retries, and one payment that opens several courses, stay one alert.
  if p_kind in ('quiz', 'payment') then
    update public.alerts a
       set title = left(p_title, 150), body = left(coalesce(p_body, ''), 300), created_at = now()
     where a.id = (
       select x.id from public.alerts x
       where x.user_id = p_user and x.kind = p_kind and x.link = p_link and x.read_at is null
         and x.actor_id is not distinct from p_actor and x.created_at > now() - interval '15 minutes'
       order by x.created_at desc limit 1);
    if found then
      return;
    end if;
  end if;
  insert into public.alerts (user_id, actor_id, kind, title, body, link)
  values (p_user, p_actor, p_kind, left(p_title, 150), left(coalesce(p_body, ''), 300), p_link);
end;
$$;

create or replace function private.alert_admins(p_kind text, p_title text, p_body text, p_link text, p_actor uuid default null)
returns void language sql security definer set search_path = '' as $$
  select private.add_alert(p.id, p_kind, p_title, p_body, p_link, p_actor)
  from public.profiles p where p.role = 'admin';
$$;

-- A learner's tutors. For teens, only tutors cleared for the Teen Programme.
create or replace function private.tutors_of(p_student uuid)
returns setof uuid language sql stable security definer set search_path = '' as $$
  select distinct a.tutor_id
  from public.one_on_one_assignments a
  join public.enrollments e on e.id = a.enrollment_id
  join public.profiles s on s.id = e.student_id
  where e.student_id = p_student and a.tutor_id is not null
    and (s.role is distinct from 'teen' or private.tutor_is_cleared(a.tutor_id));
$$;

-- A tutor's learners (teens use their class channel, so they are left out here).
create or replace function private.students_of(p_tutor uuid)
returns setof uuid language sql stable security definer set search_path = '' as $$
  select distinct e.student_id
  from public.one_on_one_assignments a
  join public.enrollments e on e.id = a.enrollment_id
  join public.profiles s on s.id = e.student_id
  where a.tutor_id = p_tutor and s.role is distinct from 'teen';
$$;

create or replace function private.alert_on_change()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid;
  v_other uuid;
  v_name text;
  v_text text;
  v_found boolean := false;
begin
  case tg_table_name

  when 'mail_messages' then
    select t.student_id, t.subject into v_id, v_text from public.mail_threads t where t.id = new.thread_id;
    if new.from_admin then
      perform private.add_alert(v_id, 'mail', 'New message from Admin', v_text, '/dashboard/student/messages');
    else
      perform private.alert_admins('mail', 'New reply from ' || private.alert_name(v_id), v_text, '/dashboard/admin/messages', v_id);
    end if;

  when 'chat_messages' then
    select r.student_id, r.tutor_id into v_id, v_other from public.chat_rooms r where r.id = new.room_id;
    v_name := 'New message from ' || private.alert_name(new.sender_id);
    if new.sender_id = v_id then
      perform private.add_alert(v_other, 'chat', v_name, new.message_text, '/dashboard/tutor?chat=' || v_id, new.sender_id);
    else
      perform private.add_alert(v_id, 'chat', v_name, new.message_text, '/dashboard/student?chat=' || new.sender_id, new.sender_id);
    end if;

  when 'teen_class_messages' then
    select c.title into v_text from public.courses c where c.id = new.course_id;
    perform private.add_alert(e.student_id, 'class', 'New class message', v_text, '/dashboard/teen/class/' || new.course_id, new.sender_id)
      from public.enrollments e join public.teen_profiles t on t.user_id = e.student_id
      where e.course_id = new.course_id and e.payment_status = 'paid' and t.status = 'active';
    perform private.add_alert(x.tutor_id, 'class', 'New class message', v_text, '/dashboard/tutor/teens/class/' || new.course_id, new.sender_id)
      from (select distinct a.tutor_id
            from public.one_on_one_assignments a
            join public.enrollments e on e.id = a.enrollment_id
            join public.profiles p on p.id = e.student_id
            where e.course_id = new.course_id and p.role = 'teen' and private.tutor_is_cleared(a.tutor_id)) x;

  when 'community_comments' then
    v_name := 'New forum post from ' || private.alert_name(new.author_id);
    perform private.add_alert(new.tutor_id, 'forum', v_name, new.body, '/dashboard/tutor/community', new.author_id);
    perform private.add_alert(s, 'forum',
        case when s = new.tagged_student_id then private.alert_name(new.author_id) || ' tagged you in the forum' else v_name end,
        new.body, '/dashboard/student/community', new.author_id)
      from private.students_of(new.tutor_id) s;

  when 'quiz_attempts' then
    select c.title into v_text from public.courses c where c.id::text = new.course_id;
    v_text := coalesce(v_text || ': ', '') || new.score || '%, ' || case when new.passed then 'passed' else 'not passed yet' end;
    v_name := private.alert_name(new.user_id) || ' submitted a quiz';
    for v_other in select private.tutors_of(new.user_id) loop
      v_found := true;
      perform private.add_alert(v_other, 'quiz', v_name, v_text, '/dashboard/tutor/students', new.user_id);
    end loop;
    -- Learners without a tutor: Admin sees it instead.
    if not v_found then
      perform private.alert_admins('quiz', v_name, v_text, '/dashboard/admin/progress', new.user_id);
    end if;

  when 'peer_assessment_submissions' then
    select s.created_by_tutor_id, s.title into v_id, v_text from public.peer_assessment_sessions s where s.id = new.session_id;
    perform private.add_alert(v_id, 'submission', private.alert_name(new.student_id) || ' submitted prep work', v_text, '/dashboard/tutor/peer-sessions', new.student_id);

  when 'peer_assessment_sessions' then
    perform private.add_alert(s, 'session', 'New peer prep session', new.title, '/dashboard/student/peer-sessions', new.created_by_tutor_id)
      from private.students_of(new.created_by_tutor_id) s;

  when 'group_study_sessions' then
    if tg_op = 'INSERT' then
      perform private.add_alert(new.tutor_id, 'session', private.alert_name(new.created_by) || ' asked for a group study', new.title, '/dashboard/tutor/group-study', new.created_by);
    elsif new.status is distinct from old.status and new.status in ('approved', 'declined') then
      perform private.add_alert(x.id, 'session', 'Group study ' || new.status, new.title, '/dashboard/student/schedule', new.tutor_id)
        from (select new.created_by as id union select g.student_id from public.group_study_participants g where g.session_id = new.id) x;
    end if;

  when 'one_on_one_sessions' then
    if tg_op = 'INSERT' or new.scheduled_at is distinct from old.scheduled_at then
      perform private.add_alert(p.id, 'session', '1-to-1 session ' || case when tg_op = 'INSERT' then 'booked' else 'moved' end,
          to_char(new.scheduled_at at time zone 'Africa/Lagos', 'FMDy DD Mon, HH24:MI'),
          case when p.role = 'teen' then '/dashboard/teen' else '/dashboard/student' end, new.tutor_id)
        from public.profiles p where p.id = new.student_id;
    end if;

  when 'one_on_one_assignments' then
    if new.tutor_id is not null and (tg_op = 'INSERT' or new.tutor_id is distinct from old.tutor_id) then
      select e.student_id, c.title into v_id, v_text
        from public.enrollments e left join public.courses c on c.id = e.course_id where e.id = new.enrollment_id;
      perform private.add_alert(new.tutor_id, 'assignment', 'New learner: ' || private.alert_name(v_id), v_text,
          case when p.role = 'teen' then '/dashboard/tutor/teens' else '/dashboard/tutor/students' end, v_id)
        from public.profiles p where p.id = v_id;
      perform private.add_alert(p.id, 'assignment', 'You have a tutor: ' || private.alert_name(new.tutor_id), v_text,
          case when p.role = 'teen' then '/dashboard/teen' else '/dashboard/student' end, new.tutor_id)
        from public.profiles p where p.id = v_id;
    end if;

  when 'enrollments' then
    if new.payment_status = 'paid' and (tg_op = 'INSERT' or old.payment_status is distinct from 'paid') then
      select c.title into v_text from public.courses c where c.id = new.course_id;
      if new.payment_reference is null then
        perform private.alert_admins('enrolment', private.alert_name(new.student_id) || ' joined a course', v_text, '/dashboard/admin/payments', new.student_id);
      else
        perform private.alert_admins('payment', 'Payment from ' || private.alert_name(new.student_id), v_text, '/dashboard/admin/payments', new.student_id);
        perform private.add_alert(p.id, 'payment', 'Payment received', 'Your course is open. Happy learning!',
            case when p.role = 'teen' then '/dashboard/teen' else '/dashboard/student/courses' end)
          from public.profiles p where p.id = new.student_id;
      end if;
    end if;

  when 'profiles' then
    -- Tutor applicants are announced by their application below.
    if new.role is distinct from 'pending_tutor' and new.role is distinct from 'admin' then
      perform private.alert_admins('signup', 'New sign-up', private.alert_name(new.id),
        case when new.role in ('teen', 'parent') then '/dashboard/admin/teens' else '/dashboard/admin/students' end, new.id);
    end if;

  when 'tutor_applications' then
    perform private.alert_admins('signup', 'New tutor application', private.alert_name(new.user_id), '/dashboard/admin/tutors', new.user_id);

  when 'assessment_bookings' then
    if tg_op = 'INSERT' or new.slot_start is distinct from old.slot_start then
      perform private.alert_admins('booking', 'Assessment call booked by ' || private.alert_name(new.user_id),
        to_char(new.slot_start at time zone 'Africa/Lagos', 'FMDy DD Mon, HH24:MI'), '/dashboard/admin/onboarding', new.user_id);
    end if;

  when 'consultation_requests' then
    perform private.alert_admins('enquiry', 'New consultation request', new.full_name, '/dashboard/admin/onboarding');

  when 'contact_messages' then
    perform private.alert_admins('enquiry', 'New message from the website', coalesce(new.name || ': ', '') || coalesce(new.subject, ''), '/dashboard/admin/enquiries');

  when 'mentorship_requests' then
    perform private.alert_admins('enquiry', 'New mentorship request', new.student_name, '/dashboard/admin/enquiries');

  when 'data_requests' then
    perform private.alert_admins('request', 'New data request', 'A family asked for a data ' || new.request_type || '.', '/dashboard/admin/teens', new.requested_by);

  when 'safeguarding_concerns' then
    -- Only the people trusted with safeguarding, and no details.
    perform private.add_alert(s.user_id, 'safeguarding', 'New safeguarding report', 'Please open it as soon as you can.', '/dashboard/admin/teens')
      from public.staff_permissions s join public.profiles p on p.id = s.user_id
      where s.permission = 'safeguarding_lead' and p.role = 'admin';

  end case;
  return null;
exception when others then
  -- An alert must never stop the message, payment or sign-up itself.
  raise warning 'Alert not added for %: %', tg_table_name, sqlerrm;
  return null;
end;
$$;

create trigger alert_new after insert on public.mail_messages for each row execute function private.alert_on_change();
create trigger alert_new after insert on public.chat_messages for each row execute function private.alert_on_change();
create trigger alert_new after insert on public.teen_class_messages for each row execute function private.alert_on_change();
create trigger alert_new after insert on public.community_comments for each row execute function private.alert_on_change();
create trigger alert_new after insert on public.quiz_attempts for each row execute function private.alert_on_change();
create trigger alert_new after insert on public.peer_assessment_submissions for each row execute function private.alert_on_change();
create trigger alert_new after insert on public.peer_assessment_sessions for each row execute function private.alert_on_change();
create trigger alert_new after insert or update of status on public.group_study_sessions for each row execute function private.alert_on_change();
create trigger alert_new after insert or update of scheduled_at on public.one_on_one_sessions for each row execute function private.alert_on_change();
create trigger alert_new after insert or update of tutor_id on public.one_on_one_assignments for each row execute function private.alert_on_change();
create trigger alert_new after insert or update of payment_status on public.enrollments for each row execute function private.alert_on_change();
create trigger alert_new after insert on public.profiles for each row execute function private.alert_on_change();
create trigger alert_new after insert on public.tutor_applications for each row execute function private.alert_on_change();
create trigger alert_new after insert or update of slot_start on public.assessment_bookings for each row execute function private.alert_on_change();
create trigger alert_new after insert on public.consultation_requests for each row execute function private.alert_on_change();
create trigger alert_new after insert on public.contact_messages for each row execute function private.alert_on_change();
create trigger alert_new after insert on public.mentorship_requests for each row execute function private.alert_on_change();
create trigger alert_new after insert on public.data_requests for each row execute function private.alert_on_change();
create trigger alert_new after insert on public.safeguarding_concerns for each row execute function private.alert_on_change();

-- Asks the site to send the pop-up, only for people with a device to send it to.
create or replace function private.push_alert()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_url text;
begin
  if not exists (select 1 from public.push_subscriptions s where s.user_id = new.user_id)
     and not exists (select 1 from public.push_tokens t where t.user_id = new.user_id) then
    return null;
  end if;
  select decrypted_secret into v_url from vault.decrypted_secrets where name = 'app_base_url' limit 1;
  if v_url is not null then
    perform net.http_post(
      url := rtrim(v_url, '/') || '/api/push',
      body := jsonb_build_object('id', new.id),
      headers := '{"Content-Type": "application/json"}'::jsonb,
      timeout_milliseconds := 10000
    );
  end if;
  return null;
exception when others then
  raise warning 'Pop-up not queued: %', sqlerrm;
  return null;
end;
$$;
create trigger push_alert after insert on public.alerts for each row execute function private.push_alert();

-- 4. Unread numbers -------------------------------------------------------
-- {"/dashboard/student/messages": 2, "chat": 1, ...}: how many wait on each page.
create or replace function private.unread_counts(p_user uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(x.link, x.n), '{}'::jsonb)
  from (
    select '/dashboard/admin/messages' as link, count(*) as n
      from public.mail_threads t
      where t.admin_unread and exists (select 1 from public.profiles p where p.id = p_user and p.role = 'admin')
    union all
    select '/dashboard/student/messages', count(*)
      from public.mail_threads t where t.student_id = p_user and t.student_unread
    union all
    -- Only chats that can still be opened: the tutor is still this learner's tutor.
    select 'chat', count(*)
      from public.chat_messages m join public.chat_rooms r on r.id = m.room_id
      where p_user in (r.student_id, r.tutor_id) and m.sender_id is distinct from p_user and m.is_read is not true
        and exists (select 1 from public.one_on_one_assignments a join public.enrollments e on e.id = a.enrollment_id
                    where a.tutor_id = r.tutor_id and e.student_id = r.student_id)
    union all
    select a.link, count(*) from public.alerts a
      where a.user_id = p_user and a.read_at is null and a.kind not in ('mail', 'chat')
      group by a.link
  ) x where x.n > 0;
$$;

create or replace function public.my_unread()
returns jsonb language sql stable security definer set search_path = '' as $$
  select private.unread_counts((select auth.uid()));
$$;

-- For the number on the app icon, sent with each pop-up.
create or replace function public.unread_for(p_user uuid)
returns integer language sql stable security definer set search_path = '' as $$
  select coalesce(sum(value::integer), 0)::integer from jsonb_each_text(private.unread_counts(p_user));
$$;

-- Marks my alerts as read: those for one page or one chat, or all of them.
create or replace function public.read_my_alerts(p_link text default null)
returns void language sql security definer set search_path = '' as $$
  update public.alerts set read_at = now()
  where user_id = (select auth.uid()) and read_at is null
    and (p_link is null or p_link in (link, split_part(link, '?', 1)));
$$;

revoke execute on function public.save_push_subscription(text, text, text), public.remove_push_subscription(text),
  public.my_unread(), public.read_my_alerts(text), public.unread_for(uuid) from public, anon, authenticated;
grant execute on function public.save_push_subscription(text, text, text), public.remove_push_subscription(text),
  public.my_unread(), public.read_my_alerts(text) to authenticated;
grant execute on function public.unread_for(uuid) to service_role;
revoke execute on function private.alert_name(uuid), private.add_alert(uuid, text, text, text, text, uuid),
  private.alert_admins(text, text, text, text, uuid), private.tutors_of(uuid), private.students_of(uuid),
  private.alert_on_change(), private.push_alert(), private.unread_counts(uuid) from public, anon, authenticated;

-- New alerts appear on open pages straight away.
alter publication supabase_realtime add table public.alerts;

commit;
