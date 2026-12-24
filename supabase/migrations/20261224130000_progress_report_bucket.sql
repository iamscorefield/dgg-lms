-- Private storage for progress-report PDFs sent from admin "Send progress report".
-- One file per message thread: progress-reports/<mail_threads.id>.pdf
-- No storage policies for signed-in users: only the server (service role) reads and
-- writes here. Learners download through /api/mail/<id>/report, which checks the
-- thread is theirs and hands out a link that works for 5 minutes.
-- Rollback: supabase/rollbacks/20261224130000_progress_report_bucket.down.sql

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('progress-reports', 'progress-reports', false, 5242880, array['application/pdf'])
on conflict (id) do update
  set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
