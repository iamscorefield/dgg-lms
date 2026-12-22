-- Admin mail: the admin team writes to students (notices, reminders, warnings),
-- students read and reply, like email inside the dashboard.
--
--   mail_threads   one conversation per student (a message to 20 students = 20 threads,
--                  sharing a campaign_id so the admin can see they went out together)
--   mail_messages  the messages in a thread, from the admin team or the student
--
-- Reads: a student sees only their own threads; admins see all.
-- Writes: only through the server API (service role), which checks who is sending,
-- so there are no insert/update/delete policies for signed-in users.
-- Rollback: supabase/rollbacks/20261222120000_admin_mail.down.sql

create table if not exists public.mail_threads (
  id bigint generated always as identity primary key,
  student_id uuid not null references public.profiles (id) on delete cascade,
  created_by uuid references public.profiles (id) on delete set null,
  campaign_id uuid,
  kind text not null default 'notice' check (kind in ('notice', 'reminder', 'warning')),
  subject text not null check (length(subject) between 1 and 150),
  student_unread boolean not null default true,
  admin_unread boolean not null default false,
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists mail_threads_student_idx on public.mail_threads (student_id, last_message_at desc);
create index if not exists mail_threads_recent_idx on public.mail_threads (last_message_at desc);
create index if not exists mail_threads_campaign_idx on public.mail_threads (campaign_id);

create table if not exists public.mail_messages (
  id bigint generated always as identity primary key,
  thread_id bigint not null references public.mail_threads (id) on delete cascade,
  sender_id uuid references public.profiles (id) on delete set null,
  from_admin boolean not null,
  body text not null check (length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index if not exists mail_messages_thread_idx on public.mail_messages (thread_id, created_at);

alter table public.mail_threads enable row level security;
alter table public.mail_messages enable row level security;

revoke all on public.mail_threads from anon, authenticated;
revoke all on public.mail_messages from anon, authenticated;
grant select on public.mail_threads to authenticated;
grant select on public.mail_messages to authenticated;

drop policy if exists mail_threads_read on public.mail_threads;
create policy mail_threads_read on public.mail_threads
  for select to authenticated
  using (student_id = (select auth.uid()) or (select private.is_admin()));

drop policy if exists mail_messages_read on public.mail_messages;
create policy mail_messages_read on public.mail_messages
  for select to authenticated
  using (
    (select private.is_admin())
    or exists (
      select 1 from public.mail_threads t
      where t.id = mail_messages.thread_id and t.student_id = (select auth.uid())
    )
  );
