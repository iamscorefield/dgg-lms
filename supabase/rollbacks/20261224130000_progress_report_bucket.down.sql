-- Rollback for 20261224130000_progress_report_bucket.sql.
-- Supabase blocks deleting storage rows with SQL: empty the bucket first in the
-- dashboard (Storage > progress-reports > select all > delete) or with the
-- storage API, then run:
delete from storage.buckets where id = 'progress-reports';
