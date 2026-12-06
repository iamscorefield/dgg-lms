-- LOCAL TEST DATA ONLY. Runs on `supabase db reset` against the local Docker
-- database; it is never pushed to production.
-- Every test account's password is: Test1234!

-- Local copies must never call the production welcome-email webhook.
alter table public.profiles disable trigger "send-welcome-email";

-- ---------------------------------------------------------------- users
with u(id, email, full_name, meta_role) as (
  values
    ('a1000000-0000-4000-8000-0000000000a1'::uuid, 'admin@test.local',    'Ada Admin',      'student'),
    ('b1000000-0000-4000-8000-0000000000b1'::uuid, 'tutor1@test.local',   'Tunde Tutor',    'student'),
    ('b2000000-0000-4000-8000-0000000000b2'::uuid, 'tutor2@test.local',   'Tola Tutor',     'student'),
    ('b3000000-0000-4000-8000-0000000000b3'::uuid, 'applicant@test.local','Pat Applicant',  'pending_tutor'),
    ('c1000000-0000-4000-8000-0000000000c1'::uuid, 'student1@test.local', 'Sade Student',   'student'),
    ('c2000000-0000-4000-8000-0000000000c2'::uuid, 'student2@test.local', 'Sam Student',    'student'),
    ('c3000000-0000-4000-8000-0000000000c3'::uuid, 'student3@test.local', 'Seyi Student',   'student'),
    ('c4000000-0000-4000-8000-0000000000c4'::uuid, 'disabled@test.local', 'Dee Disabled',   'student')
)
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
)
select
  '00000000-0000-0000-0000-000000000000', id, 'authenticated', 'authenticated', email,
  extensions.crypt('Test1234!', extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}',
  jsonb_build_object('full_name', full_name, 'role', meta_role,
                     'experience', case when meta_role = 'pending_tutor' then '5 years teaching' end,
                     'motivation', case when meta_role = 'pending_tutor' then 'I love teaching' end),
  now(), now(), '', '', '', ''
from u;

insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select gen_random_uuid(), id, id::text,
       jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true),
       'email', now(), now(), now()
from auth.users where email like '%@test.local';

-- handle_new_user() created the profiles; now give each one its test role/status.
update public.profiles set role = 'admin',  status = 'active' where id = 'a1000000-0000-4000-8000-0000000000a1';
update public.profiles set role = 'tutor',  status = 'active', is_approved_faculty = true,
       role_title = 'Lead Tutor', expertise = 'Data Analysis'
 where id in ('b1000000-0000-4000-8000-0000000000b1', 'b2000000-0000-4000-8000-0000000000b2');
update public.profiles set status = 'active'
 where id in ('c1000000-0000-4000-8000-0000000000c1', 'c2000000-0000-4000-8000-0000000000c2',
              'c3000000-0000-4000-8000-0000000000c3');
update public.profiles set status = 'disabled', status_reason = 'Test account'
 where id = 'c4000000-0000-4000-8000-0000000000c4';

-- ---------------------------------------------------------------- content
insert into public.courses (id, title, short_description, course_type, status, price, basic_price, standard_price, advance_price, is_free, duration_weeks, slug)
overriding system value
values
  (1001, 'Test Main Course',  'Paid main course for local testing', 'main', 'published', 50000, 50000, 75000, 100000, false, 8, 'test-main'),
  (1002, 'Test Free Course',  'Free course for local testing',      'free', 'published', 0, 0, 0, 0, true, 2, 'test-free');

insert into public.course_modules (course_id, sort_order, title, summary)
values (1001, 1, 'Module 1: Foundations', 'Intro'),
       (1001, 2, 'Module 2: Practice',    'Hands-on'),
       (1002, 1, 'Free Module 1',         'Free intro');

-- One test course per track, so every tab on the admin courses page has data.
insert into public.courses (id, title, short_description, course_type, category, level, status, price, basic_price, standard_price, advance_price, is_free, is_prep, duration_weeks, slug)
overriding system value
values
  (1003, 'Test Prep Course',     'Prep track course for local testing',     'prep',     'PreCourse',             'beginner', 'published', 0, 0, 0, 0, false, true,  4, 'test-prep'),
  (1004, 'Test Business Course', 'Business track course for local testing', 'business', 'Business & Operations', 'beginner', 'draft',     0, 0, 0, 0, false, false, 4, 'test-business');

insert into public.course_modules (course_id, sort_order, title, summary)
values (1003, 1, 'Prep Module 1',     'Getting ready'),
       (1004, 1, 'Business Module 1', 'Business basics');

-- Sample content: 1002 is fully "content ready", 1003 is partial.
insert into public.lesson_slides (course_id, module_id, lesson_number, slide_index, slide_title, slide_content)
values ('1002', '1', 1, 1, 'Welcome',    '{"text":"Welcome to the free course"}'),
       ('1002', '1', 1, 2, 'Key ideas',  '{"text":"Three key ideas"}'),
       ('1003', '1', 1, 1, 'Prep intro', '{"text":"Getting ready to learn"}');

insert into public.assessment_banks (course_id, module_id, lesson_number, question_index, question_text, question_type, options_array, correct_option_index)
values ('1002', '1', 1, 1, 'What is the first step?', 'mcq', '["Plan","Skip","Guess","Wait"]', 0);

-- ---------------------------------------------------------------- learning
insert into public.enrollments (id, student_id, course_id, payment_status, access_tier, unlocked_modules, payment_reference)
overriding system value
values
  (9001, 'c1000000-0000-4000-8000-0000000000c1', 1001, 'paid', 'basic', 2, 'TEST-REF-1'),
  (9002, 'c2000000-0000-4000-8000-0000000000c2', 1001, 'paid', 'basic', 2, 'TEST-REF-2'),
  (9003, 'c3000000-0000-4000-8000-0000000000c3', 1001, 'paid', 'basic', 2, 'TEST-REF-3');

-- student1 + student2 -> tutor1 (peers); student3 -> tutor2.
insert into public.one_on_one_assignments (enrollment_id, tutor_id, notes)
values
  (9001, 'b1000000-0000-4000-8000-0000000000b1', 'Test assignment'),
  (9002, 'b1000000-0000-4000-8000-0000000000b1', null),
  (9003, 'b2000000-0000-4000-8000-0000000000b2', null);

-- ---------------------------------------------------------------- community
insert into public.community_topics (id, created_by, title, description, is_pinned)
overriding system value
values (7001, 'a1000000-0000-4000-8000-0000000000a1', 'Welcome thread', 'Say hello', true);

insert into public.community_comments (topic_id, author_id, tutor_id, body)
values
  (7001, 'c1000000-0000-4000-8000-0000000000c1', 'b1000000-0000-4000-8000-0000000000b1', 'Hello from tutor1 group'),
  (7001, 'c3000000-0000-4000-8000-0000000000c3', 'b2000000-0000-4000-8000-0000000000b2', 'Hello from tutor2 group');

-- Keep identity sequences ahead of the fixed ids above.
select setval(pg_get_serial_sequence('public.courses', 'id'), 2000, false);
select setval(pg_get_serial_sequence('public.enrollments', 'id'), 10000, false);
select setval(pg_get_serial_sequence('public.community_topics', 'id'), 8000, false);
