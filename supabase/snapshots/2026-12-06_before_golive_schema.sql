


SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;


CREATE EXTENSION IF NOT EXISTS "pg_net" WITH SCHEMA "extensions";






COMMENT ON SCHEMA "public" IS 'standard public schema';



CREATE EXTENSION IF NOT EXISTS "pg_stat_statements" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "supabase_vault" WITH SCHEMA "vault";






CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA "extensions";






CREATE TYPE "public"."membership_status_enum" AS ENUM (
    'free',
    'premium'
);


ALTER TYPE "public"."membership_status_enum" OWNER TO "postgres";


CREATE TYPE "public"."user_role" AS ENUM (
    'student',
    'tutor',
    'admin',
    'pending_tutor'
);


ALTER TYPE "public"."user_role" OWNER TO "postgres";


CREATE TYPE "public"."user_status_enum" AS ENUM (
    'active',
    'disabled',
    'under_review'
);


ALTER TYPE "public"."user_status_enum" OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."handle_new_user"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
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
$$;


ALTER FUNCTION "public"."handle_new_user"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."set_profile_tracking_id"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  IF NEW.tracking_id IS NULL THEN
    -- Takes the first 8 characters of their Supabase Auth UUID, capitalized
    NEW.tracking_id := UPPER(SUBSTRING(NEW.id::text FROM 1 FOR 8));
  END IF;
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."set_profile_tracking_id"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."track_user_last_login"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  UPDATE public.profiles
  SET last_login_at = NEW.last_sign_in_at
  WHERE id = NEW.id;
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."track_user_last_login"() OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "public"."admin_ledgers" (
    "id" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()) NOT NULL,
    "full_name" "text" NOT NULL,
    "track_name" "text" NOT NULL,
    "course_scope" "text" NOT NULL,
    "completion_date" "text" NOT NULL,
    "verification_status" "text" DEFAULT 'verified'::"text" NOT NULL,
    "average_score" numeric DEFAULT 100.00 NOT NULL,
    "attendance_rate" numeric(5,2) DEFAULT 100.00,
    "weekly_breakdown" "text",
    "discipline_comment" "text",
    "teamwork_comment" "text",
    "host_comment" "text",
    "ceo_comment" "text"
);


ALTER TABLE "public"."admin_ledgers" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."assessment_banks" (
    "id" bigint NOT NULL,
    "course_id" "text" NOT NULL,
    "module_id" "text" NOT NULL,
    "lesson_number" integer NOT NULL,
    "question_index" integer NOT NULL,
    "question_type" "text" NOT NULL,
    "question_text" "text" NOT NULL,
    "options_array" "jsonb",
    "correct_option_index" integer
);


ALTER TABLE "public"."assessment_banks" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."assessment_banks_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."assessment_banks_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."assessment_banks_id_seq" OWNED BY "public"."assessment_banks"."id";



CREATE TABLE IF NOT EXISTS "public"."assessment_submissions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid",
    "course_id" "text" NOT NULL,
    "lesson_number" integer NOT NULL,
    "student_answers" "jsonb" NOT NULL,
    "earned_score" numeric(5,2) NOT NULL,
    "is_passing" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()) NOT NULL
);


ALTER TABLE "public"."assessment_submissions" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."batch_enrollments" (
    "id" bigint NOT NULL,
    "batch_id" bigint NOT NULL,
    "student_id" "uuid" NOT NULL,
    "enrolled_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."batch_enrollments" OWNER TO "postgres";


ALTER TABLE "public"."batch_enrollments" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."batch_enrollments_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);



CREATE TABLE IF NOT EXISTS "public"."batches" (
    "id" bigint NOT NULL,
    "course_id" bigint NOT NULL,
    "start_date" timestamp with time zone,
    "end_date" timestamp with time zone,
    "max_students" integer DEFAULT 50,
    "current_students" integer DEFAULT 0,
    "live_link" "text",
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."batches" OWNER TO "postgres";


ALTER TABLE "public"."batches" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."batches_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);



CREATE TABLE IF NOT EXISTS "public"."certifications" (
    "id" "text" NOT NULL,
    "user_id" "uuid",
    "track_name" "text" NOT NULL,
    "start_date" "date" NOT NULL,
    "completion_date" "date" NOT NULL,
    "average_assessment_score" numeric(5,2) NOT NULL,
    "capstone_project_name" "text" NOT NULL,
    "capstone_project_url" "text",
    "verification_status" "text" DEFAULT 'verified'::"text"
);


ALTER TABLE "public"."certifications" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."chat_messages" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "room_id" "uuid",
    "sender_id" "uuid",
    "message_text" "text" NOT NULL,
    "is_read" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()) NOT NULL
);


ALTER TABLE "public"."chat_messages" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."chat_rooms" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "student_id" "uuid",
    "tutor_id" "uuid",
    "course_id" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()) NOT NULL
);


ALTER TABLE "public"."chat_rooms" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."community_comments" (
    "id" bigint NOT NULL,
    "topic_id" bigint NOT NULL,
    "author_id" "uuid" NOT NULL,
    "tutor_id" "uuid",
    "tagged_student_id" "uuid",
    "body" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."community_comments" OWNER TO "postgres";


ALTER TABLE "public"."community_comments" ALTER COLUMN "id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME "public"."community_comments_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);



CREATE TABLE IF NOT EXISTS "public"."community_topics" (
    "id" bigint NOT NULL,
    "created_by" "uuid" NOT NULL,
    "title" "text" NOT NULL,
    "description" "text",
    "is_pinned" boolean DEFAULT false NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."community_topics" OWNER TO "postgres";


ALTER TABLE "public"."community_topics" ALTER COLUMN "id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME "public"."community_topics_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);



CREATE TABLE IF NOT EXISTS "public"."contact_messages" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "name" "text",
    "email" "text",
    "subject" "text",
    "message" "text",
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."contact_messages" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."course_modules" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "course_id" bigint NOT NULL,
    "sort_order" integer DEFAULT 1 NOT NULL,
    "title" "text" NOT NULL,
    "summary" "text"
);


ALTER TABLE "public"."course_modules" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."course_outcomes" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "course_id" bigint NOT NULL,
    "sort_order" integer DEFAULT 1 NOT NULL,
    "text" "text" NOT NULL
);


ALTER TABLE "public"."course_outcomes" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."course_resources" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "course_id" bigint NOT NULL,
    "module_id" "uuid",
    "type" "text" NOT NULL,
    "title" "text" NOT NULL,
    "url" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."course_resources" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."courses" (
    "id" bigint NOT NULL,
    "title" "text" NOT NULL,
    "description" "text",
    "price" numeric DEFAULT 0,
    "department" "text",
    "thumbnail_url" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "what_you_learn" "jsonb",
    "duration" "text",
    "prices" "jsonb" DEFAULT '{}'::"jsonb",
    "short_description" "text",
    "full_description" "text",
    "category" "text",
    "level" "text",
    "course_type" "text",
    "is_free" boolean DEFAULT false,
    "is_featured" boolean DEFAULT false,
    "duration_weeks" integer,
    "status" "text" DEFAULT 'draft'::"text",
    "slug" "text",
    "is_prep" boolean DEFAULT false,
    "basic_price" numeric DEFAULT 0,
    "standard_price" numeric DEFAULT 0,
    "advance_price" numeric DEFAULT 0,
    CONSTRAINT "check_course_type" CHECK (("course_type" = ANY (ARRAY['prep'::"text", 'business'::"text", 'main'::"text", 'free'::"text", 'self-paced'::"text", 'cohort-based'::"text", 'live'::"text"]))),
    CONSTRAINT "courses_price_check" CHECK (("price" >= (0)::numeric))
);


ALTER TABLE "public"."courses" OWNER TO "postgres";


COMMENT ON COLUMN "public"."courses"."what_you_learn" IS 'JSON array of learning outcomes, e.g. ["HTML basics", "Responsive design"]';



COMMENT ON COLUMN "public"."courses"."duration" IS 'Course duration as text, e.g. "8 weeks (self-paced)" or "12 live sessions"';



COMMENT ON COLUMN "public"."courses"."prices" IS 'JSON object with prices: {"self_paced": 50000, "batch": 100000, "one_on_one": 200000}';



ALTER TABLE "public"."courses" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."courses_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);



CREATE TABLE IF NOT EXISTS "public"."enrollments" (
    "id" bigint NOT NULL,
    "student_id" "uuid" NOT NULL,
    "course_id" bigint NOT NULL,
    "payment_reference" "text",
    "payment_status" "text" DEFAULT 'pending'::"text",
    "enrolled_at" timestamp with time zone DEFAULT "now"(),
    "access_tier" "text" DEFAULT 'basic'::"text",
    "unlocked_modules" integer DEFAULT 2,
    CONSTRAINT "enrollments_payment_status_check" CHECK (("payment_status" = ANY (ARRAY['pending'::"text", 'paid'::"text", 'failed'::"text"])))
);


ALTER TABLE "public"."enrollments" OWNER TO "postgres";


ALTER TABLE "public"."enrollments" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."enrollments_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);



CREATE TABLE IF NOT EXISTS "public"."lesson_slides" (
    "id" bigint NOT NULL,
    "course_id" "text" NOT NULL,
    "module_id" "text" NOT NULL,
    "lesson_number" integer NOT NULL,
    "slide_index" integer NOT NULL,
    "slide_title" "text" NOT NULL,
    "slide_content" "jsonb" NOT NULL,
    "practical_exercise" "text"
);


ALTER TABLE "public"."lesson_slides" OWNER TO "postgres";


CREATE SEQUENCE IF NOT EXISTS "public"."lesson_slides_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE "public"."lesson_slides_id_seq" OWNER TO "postgres";


ALTER SEQUENCE "public"."lesson_slides_id_seq" OWNED BY "public"."lesson_slides"."id";



CREATE TABLE IF NOT EXISTS "public"."mentorship_requests" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tutor_id" "uuid",
    "track_slug" "text",
    "student_name" "text" NOT NULL,
    "student_email" "text" NOT NULL,
    "student_phone" "text",
    "learning_goal" "text" NOT NULL,
    "preferred_schedule" "text",
    "status" "text" DEFAULT 'pending'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."mentorship_requests" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."module_assessments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "module_id" "uuid" NOT NULL,
    "title" "text" NOT NULL,
    "full_description" "text",
    "assessment_type" "text" DEFAULT 'assignment'::"text" NOT NULL,
    "total_points" integer,
    "pdf_url" "text",
    "sort_order" integer DEFAULT 1 NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."module_assessments" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."module_lessons" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "module_id" "uuid" NOT NULL,
    "title" "text" NOT NULL,
    "full_description" "text",
    "video_url" "text",
    "pdf_url" "text",
    "sort_order" integer DEFAULT 1 NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."module_lessons" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."one_on_one_assignments" (
    "id" bigint NOT NULL,
    "enrollment_id" bigint NOT NULL,
    "tutor_id" "uuid" NOT NULL,
    "assigned_at" timestamp with time zone DEFAULT "now"(),
    "notes" "text"
);


ALTER TABLE "public"."one_on_one_assignments" OWNER TO "postgres";


ALTER TABLE "public"."one_on_one_assignments" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."one_on_one_assignments_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);



CREATE TABLE IF NOT EXISTS "public"."one_on_one_sessions" (
    "id" bigint NOT NULL,
    "assignment_id" bigint NOT NULL,
    "tutor_id" "uuid" NOT NULL,
    "student_id" "uuid" NOT NULL,
    "scheduled_at" timestamp with time zone NOT NULL,
    "meeting_link" "text",
    "agenda_notes" "text",
    "status" "text" DEFAULT 'scheduled'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."one_on_one_sessions" OWNER TO "postgres";


ALTER TABLE "public"."one_on_one_sessions" ALTER COLUMN "id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME "public"."one_on_one_sessions_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);



CREATE TABLE IF NOT EXISTS "public"."peer_assessment_sessions" (
    "id" bigint NOT NULL,
    "created_by_tutor_id" "uuid" NOT NULL,
    "title" "text" NOT NULL,
    "prep_prompt" "text" NOT NULL,
    "peer_rubric" "text",
    "session_at" timestamp with time zone,
    "meeting_link" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."peer_assessment_sessions" OWNER TO "postgres";


ALTER TABLE "public"."peer_assessment_sessions" ALTER COLUMN "id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME "public"."peer_assessment_sessions_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);



CREATE TABLE IF NOT EXISTS "public"."peer_assessment_submissions" (
    "id" bigint NOT NULL,
    "session_id" bigint NOT NULL,
    "student_id" "uuid" NOT NULL,
    "prep_summary" "text" NOT NULL,
    "peer_feedback" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."peer_assessment_submissions" OWNER TO "postgres";


ALTER TABLE "public"."peer_assessment_submissions" ALTER COLUMN "id" ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME "public"."peer_assessment_submissions_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);



CREATE TABLE IF NOT EXISTS "public"."profiles" (
    "id" "uuid" NOT NULL,
    "full_name" "text",
    "avatar_url" "text",
    "phone" "text",
    "department" "text",
    "bio" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "role" "text" DEFAULT 'student'::"text",
    "expertise" "text",
    "website" "text",
    "linkedin_url" "text",
    "twitter_url" "text",
    "status" "public"."user_status_enum" DEFAULT 'under_review'::"public"."user_status_enum",
    "status_reason" "text",
    "last_login_at" timestamp with time zone,
    "paid_enrollment_count" integer DEFAULT 0,
    "membership_status" "public"."membership_status_enum" DEFAULT 'free'::"public"."membership_status_enum",
    "is_2fa_enabled" boolean DEFAULT false NOT NULL,
    "two_fa_enabled_at" timestamp with time zone,
    "email" "text",
    "whatsapp_number" "text",
    "institution_name" "text",
    "discipline" "text",
    "education_level" "text",
    "tracking_id" "text",
    "totp_secret" "text",
    "prep_paid" boolean DEFAULT false,
    "business_paid" boolean DEFAULT false,
    "role_title" "text",
    "track_slug" "text" DEFAULT 'fullstack'::"text",
    "location" "text",
    "years_experience" "text",
    "faculty_badge_id" "text",
    "highlights" "text"[] DEFAULT '{}'::"text"[],
    "modules_taught" "text"[] DEFAULT '{}'::"text"[],
    "is_approved_faculty" boolean DEFAULT false,
    "terms_accepted_at" timestamp with time zone,
    "qualifications" "text",
    "school_institution" "text",
    CONSTRAINT "profiles_role_check" CHECK (("role" = ANY (ARRAY['student'::"text", 'pending_tutor'::"text", 'tutor'::"text", 'admin'::"text"])))
);


ALTER TABLE "public"."profiles" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."structural_engagement_counters" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid",
    "course_id" "text" NOT NULL,
    "module_id" integer NOT NULL,
    "lesson_open_hits" integer DEFAULT 0,
    "assessment_open_hits" integer DEFAULT 0,
    "updated_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"())
);


ALTER TABLE "public"."structural_engagement_counters" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."student_analytics_logs" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid",
    "course_id" "text" NOT NULL,
    "total_hours_spent" numeric DEFAULT 0.00,
    "last_login_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"())
);


ALTER TABLE "public"."student_analytics_logs" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."student_learning_schedules" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "course_title" "text" NOT NULL,
    "module_number" integer NOT NULL,
    "lesson_number" integer NOT NULL,
    "scheduled_date" "date" NOT NULL,
    "start_time" time without time zone NOT NULL,
    "duration_hours" integer DEFAULT 1 NOT NULL,
    "email_reminder_enabled" boolean DEFAULT false NOT NULL,
    "is_completed" boolean DEFAULT false NOT NULL,
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()) NOT NULL
);


ALTER TABLE "public"."student_learning_schedules" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."tutor_applications" (
    "id" bigint NOT NULL,
    "user_id" "uuid" NOT NULL,
    "experience" "text",
    "qualifications" "text",
    "motivation" "text",
    "resume_url" "text",
    "status" "text" DEFAULT 'pending'::"text",
    "applied_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "tutor_applications_status_check" CHECK (("status" = ANY (ARRAY['pending'::"text", 'approved'::"text", 'rejected'::"text"])))
);


ALTER TABLE "public"."tutor_applications" OWNER TO "postgres";


ALTER TABLE "public"."tutor_applications" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME "public"."tutor_applications_id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);



CREATE TABLE IF NOT EXISTS "public"."tutor_resource_items" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "module_id" "uuid" NOT NULL,
    "item_type" "text" NOT NULL,
    "title" "text" NOT NULL,
    "content" "text",
    "file_url" "text",
    "sort_order" integer,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."tutor_resource_items" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."tutor_resource_modules" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "resource_id" "uuid" NOT NULL,
    "title" "text" NOT NULL,
    "summary" "text",
    "sort_order" integer,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."tutor_resource_modules" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."tutor_resources" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tutor_id" "uuid" NOT NULL,
    "title" "text" NOT NULL,
    "content" "text",
    "video_url" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "pdf_url" "text"
);


ALTER TABLE "public"."tutor_resources" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."user_enrollments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "course_id" "text" NOT NULL,
    "status" "text" DEFAULT 'in_progress'::"text",
    "progress_map" "jsonb" DEFAULT '{"completed_lessons": [], "current_lesson_id": "", "completed_percentage": 0}'::"jsonb" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()) NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()) NOT NULL,
    CONSTRAINT "user_enrollments_status_check" CHECK (("status" = ANY (ARRAY['in_progress'::"text", 'completed'::"text"])))
);


ALTER TABLE "public"."user_enrollments" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."user_module_progress" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "user_id" "uuid" NOT NULL,
    "module_id" "uuid" NOT NULL,
    "current_lesson_index" integer DEFAULT 0 NOT NULL,
    "current_assessment_index" integer DEFAULT 0 NOT NULL,
    "lessons_completed" boolean DEFAULT false NOT NULL,
    "assessments_completed" boolean DEFAULT false NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."user_module_progress" OWNER TO "postgres";


ALTER TABLE ONLY "public"."assessment_banks" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."assessment_banks_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."lesson_slides" ALTER COLUMN "id" SET DEFAULT "nextval"('"public"."lesson_slides_id_seq"'::"regclass");



ALTER TABLE ONLY "public"."admin_ledgers"
    ADD CONSTRAINT "admin_ledgers_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."assessment_banks"
    ADD CONSTRAINT "assessment_banks_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."assessment_submissions"
    ADD CONSTRAINT "assessment_submissions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."batch_enrollments"
    ADD CONSTRAINT "batch_enrollments_batch_id_student_id_key" UNIQUE ("batch_id", "student_id");



ALTER TABLE ONLY "public"."batch_enrollments"
    ADD CONSTRAINT "batch_enrollments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."batches"
    ADD CONSTRAINT "batches_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."certifications"
    ADD CONSTRAINT "certifications_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."chat_messages"
    ADD CONSTRAINT "chat_messages_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."chat_rooms"
    ADD CONSTRAINT "chat_rooms_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."community_comments"
    ADD CONSTRAINT "community_comments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."community_topics"
    ADD CONSTRAINT "community_topics_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."contact_messages"
    ADD CONSTRAINT "contact_messages_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."course_modules"
    ADD CONSTRAINT "course_modules_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."course_outcomes"
    ADD CONSTRAINT "course_outcomes_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."course_resources"
    ADD CONSTRAINT "course_resources_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."courses"
    ADD CONSTRAINT "courses_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."enrollments"
    ADD CONSTRAINT "enrollments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."enrollments"
    ADD CONSTRAINT "enrollments_student_id_course_id_key" UNIQUE ("student_id", "course_id");



ALTER TABLE ONLY "public"."lesson_slides"
    ADD CONSTRAINT "lesson_slides_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."mentorship_requests"
    ADD CONSTRAINT "mentorship_requests_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."module_assessments"
    ADD CONSTRAINT "module_assessments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."module_lessons"
    ADD CONSTRAINT "module_lessons_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."one_on_one_assignments"
    ADD CONSTRAINT "one_on_one_assignments_enrollment_id_key" UNIQUE ("enrollment_id");



ALTER TABLE ONLY "public"."one_on_one_assignments"
    ADD CONSTRAINT "one_on_one_assignments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."one_on_one_sessions"
    ADD CONSTRAINT "one_on_one_sessions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."peer_assessment_sessions"
    ADD CONSTRAINT "peer_assessment_sessions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."peer_assessment_submissions"
    ADD CONSTRAINT "peer_assessment_submissions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_tracking_id_key" UNIQUE ("tracking_id");



ALTER TABLE ONLY "public"."structural_engagement_counters"
    ADD CONSTRAINT "structural_engagement_counters_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."student_analytics_logs"
    ADD CONSTRAINT "student_analytics_logs_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."student_learning_schedules"
    ADD CONSTRAINT "student_learning_schedules_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."tutor_applications"
    ADD CONSTRAINT "tutor_applications_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."tutor_applications"
    ADD CONSTRAINT "tutor_applications_user_id_key" UNIQUE ("user_id");



ALTER TABLE ONLY "public"."tutor_resource_items"
    ADD CONSTRAINT "tutor_resource_items_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."tutor_resource_modules"
    ADD CONSTRAINT "tutor_resource_modules_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."tutor_resources"
    ADD CONSTRAINT "tutor_resources_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."chat_rooms"
    ADD CONSTRAINT "unique_student_tutor_course" UNIQUE ("student_id", "tutor_id", "course_id");



ALTER TABLE ONLY "public"."structural_engagement_counters"
    ADD CONSTRAINT "unique_user_course_module_engagement" UNIQUE ("user_id", "course_id", "module_id");



ALTER TABLE ONLY "public"."user_enrollments"
    ADD CONSTRAINT "user_enrollments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."user_enrollments"
    ADD CONSTRAINT "user_enrollments_user_id_course_id_key" UNIQUE ("user_id", "course_id");



ALTER TABLE ONLY "public"."user_module_progress"
    ADD CONSTRAINT "user_module_progress_pkey" PRIMARY KEY ("id");



CREATE UNIQUE INDEX "user_module_progress_user_module_idx" ON "public"."user_module_progress" USING "btree" ("user_id", "module_id");



CREATE OR REPLACE TRIGGER "on_profile_created_tracking" BEFORE INSERT ON "public"."profiles" FOR EACH ROW EXECUTE FUNCTION "public"."set_profile_tracking_id"();



CREATE OR REPLACE TRIGGER "send-welcome-email" AFTER INSERT ON "public"."profiles" FOR EACH ROW EXECUTE FUNCTION "supabase_functions"."http_request"('https://learning.dglobalgrowthfield.com/api/webhook/welcome', 'POST', '{"Content-type":"application/json"}', '{}', '5000');



ALTER TABLE ONLY "public"."assessment_submissions"
    ADD CONSTRAINT "assessment_submissions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."batch_enrollments"
    ADD CONSTRAINT "batch_enrollments_batch_id_fkey" FOREIGN KEY ("batch_id") REFERENCES "public"."batches"("id");



ALTER TABLE ONLY "public"."batch_enrollments"
    ADD CONSTRAINT "batch_enrollments_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."batches"
    ADD CONSTRAINT "batches_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id");



ALTER TABLE ONLY "public"."certifications"
    ADD CONSTRAINT "certifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."chat_messages"
    ADD CONSTRAINT "chat_messages_room_id_fkey" FOREIGN KEY ("room_id") REFERENCES "public"."chat_rooms"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."chat_messages"
    ADD CONSTRAINT "chat_messages_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."chat_rooms"
    ADD CONSTRAINT "chat_rooms_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."chat_rooms"
    ADD CONSTRAINT "chat_rooms_tutor_id_fkey" FOREIGN KEY ("tutor_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."community_comments"
    ADD CONSTRAINT "community_comments_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "public"."community_topics"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."course_modules"
    ADD CONSTRAINT "course_modules_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."course_outcomes"
    ADD CONSTRAINT "course_outcomes_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."course_resources"
    ADD CONSTRAINT "course_resources_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."course_resources"
    ADD CONSTRAINT "course_resources_module_id_fkey" FOREIGN KEY ("module_id") REFERENCES "public"."course_modules"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."enrollments"
    ADD CONSTRAINT "enrollments_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "public"."courses"("id");



ALTER TABLE ONLY "public"."enrollments"
    ADD CONSTRAINT "enrollments_student_id_fkey" FOREIGN KEY ("student_id") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."mentorship_requests"
    ADD CONSTRAINT "mentorship_requests_tutor_id_fkey" FOREIGN KEY ("tutor_id") REFERENCES "public"."profiles"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."module_assessments"
    ADD CONSTRAINT "module_assessments_module_id_fkey" FOREIGN KEY ("module_id") REFERENCES "public"."course_modules"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."module_lessons"
    ADD CONSTRAINT "module_lessons_module_id_fkey" FOREIGN KEY ("module_id") REFERENCES "public"."course_modules"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."one_on_one_assignments"
    ADD CONSTRAINT "one_on_one_assignments_enrollment_id_fkey" FOREIGN KEY ("enrollment_id") REFERENCES "public"."enrollments"("id");



ALTER TABLE ONLY "public"."one_on_one_assignments"
    ADD CONSTRAINT "one_on_one_assignments_tutor_id_fkey" FOREIGN KEY ("tutor_id") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."one_on_one_sessions"
    ADD CONSTRAINT "one_on_one_sessions_assignment_id_fkey" FOREIGN KEY ("assignment_id") REFERENCES "public"."one_on_one_assignments"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."peer_assessment_submissions"
    ADD CONSTRAINT "peer_assessment_submissions_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "public"."peer_assessment_sessions"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY ("id") REFERENCES "auth"."users"("id");



ALTER TABLE ONLY "public"."structural_engagement_counters"
    ADD CONSTRAINT "structural_engagement_counters_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."student_analytics_logs"
    ADD CONSTRAINT "student_analytics_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."student_learning_schedules"
    ADD CONSTRAINT "student_learning_schedules_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."tutor_applications"
    ADD CONSTRAINT "tutor_applications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."tutor_resource_items"
    ADD CONSTRAINT "tutor_resource_items_module_id_fkey" FOREIGN KEY ("module_id") REFERENCES "public"."tutor_resource_modules"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."tutor_resource_modules"
    ADD CONSTRAINT "tutor_resource_modules_resource_id_fkey" FOREIGN KEY ("resource_id") REFERENCES "public"."tutor_resources"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."tutor_resources"
    ADD CONSTRAINT "tutor_resources_tutor_id_fkey" FOREIGN KEY ("tutor_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."user_enrollments"
    ADD CONSTRAINT "user_enrollments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."user_module_progress"
    ADD CONSTRAINT "user_module_progress_module_id_fkey" FOREIGN KEY ("module_id") REFERENCES "public"."course_modules"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."user_module_progress"
    ADD CONSTRAINT "user_module_progress_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



CREATE POLICY "Admins can view all tutor applications" ON "public"."tutor_applications" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."profiles" "p"
  WHERE (("p"."id" = "auth"."uid"()) AND ("p"."role" = 'admin'::"text")))));



CREATE POLICY "Allow authenticated insert access to admin ledgers" ON "public"."admin_ledgers" FOR INSERT TO "authenticated" WITH CHECK (true);



CREATE POLICY "Allow insert from anon" ON "public"."contact_messages" FOR INSERT TO "anon" WITH CHECK (true);



CREATE POLICY "Allow public read access to admin ledgers" ON "public"."admin_ledgers" FOR SELECT USING (true);



CREATE POLICY "Allow students to update their own lesson checkmarks" ON "public"."user_enrollments" FOR UPDATE USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Allow students to view their own progress mapping" ON "public"."user_enrollments" FOR SELECT USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Allow system to register new course rows" ON "public"."user_enrollments" FOR INSERT WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Authenticated read and write" ON "public"."course_modules" TO "authenticated" USING (true) WITH CHECK (true);



CREATE POLICY "Authenticated read and write" ON "public"."course_outcomes" TO "authenticated" USING (true) WITH CHECK (true);



CREATE POLICY "Authenticated read and write" ON "public"."course_resources" TO "authenticated" USING (true) WITH CHECK (true);



CREATE POLICY "Authenticated read and write" ON "public"."courses" TO "authenticated" USING (true) WITH CHECK (true);



CREATE POLICY "Authenticated read and write" ON "public"."module_assessments" TO "authenticated" USING (true) WITH CHECK (true);



CREATE POLICY "Authenticated read and write" ON "public"."module_lessons" TO "authenticated" USING (true) WITH CHECK (true);



CREATE POLICY "Owner can read/write progress" ON "public"."user_module_progress" TO "authenticated" USING (("auth"."uid"() = "user_id")) WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Public can read courses" ON "public"."courses" FOR SELECT USING (true);



CREATE POLICY "Students can insert own enrollments" ON "public"."enrollments" FOR INSERT WITH CHECK (("auth"."uid"() = "student_id"));



CREATE POLICY "Students can see module lessons" ON "public"."module_lessons" FOR SELECT USING (true);



CREATE POLICY "Students can view own enrollments" ON "public"."enrollments" FOR SELECT USING (("auth"."uid"() = "student_id"));



CREATE POLICY "Students read items for assigned tutors" ON "public"."tutor_resource_items" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM ((("public"."tutor_resource_modules" "m"
     JOIN "public"."tutor_resources" "tr" ON (("tr"."id" = "m"."resource_id")))
     JOIN "public"."one_on_one_assignments" "a" ON (("a"."tutor_id" = "tr"."tutor_id")))
     JOIN "public"."enrollments" "e" ON (("e"."id" = "a"."enrollment_id")))
  WHERE (("m"."id" = "tutor_resource_items"."module_id") AND ("e"."student_id" = "auth"."uid"())))));



CREATE POLICY "Students read modules for assigned tutors" ON "public"."tutor_resource_modules" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM (("public"."tutor_resources" "tr"
     JOIN "public"."one_on_one_assignments" "a" ON (("a"."tutor_id" = "tr"."tutor_id")))
     JOIN "public"."enrollments" "e" ON (("e"."id" = "a"."enrollment_id")))
  WHERE (("tr"."id" = "tutor_resource_modules"."resource_id") AND ("e"."student_id" = "auth"."uid"())))));



CREATE POLICY "Students see resources from their assigned tutors" ON "public"."tutor_resources" FOR SELECT TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM ("public"."enrollments" "e"
     JOIN "public"."one_on_one_assignments" "a" ON (("a"."enrollment_id" = "e"."id")))
  WHERE (("e"."student_id" = "auth"."uid"()) AND ("a"."tutor_id" = "tutor_resources"."tutor_id")))));



CREATE POLICY "Tutors can delete own resources" ON "public"."tutor_resources" FOR DELETE USING (("auth"."uid"() = "tutor_id"));



CREATE POLICY "Tutors can insert own resources" ON "public"."tutor_resources" FOR INSERT WITH CHECK (("auth"."uid"() = "tutor_id"));



CREATE POLICY "Tutors can update own resources" ON "public"."tutor_resources" FOR UPDATE USING (("auth"."uid"() = "tutor_id")) WITH CHECK (("auth"."uid"() = "tutor_id"));



CREATE POLICY "Tutors can view own resources" ON "public"."tutor_resources" FOR SELECT USING (("auth"."uid"() = "tutor_id"));



CREATE POLICY "Tutors can view their own resources" ON "public"."tutor_resources" FOR SELECT TO "authenticated" USING (("auth"."uid"() = "tutor_id"));



CREATE POLICY "Tutors manage own items" ON "public"."tutor_resource_items" TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM ("public"."tutor_resource_modules" "m"
     JOIN "public"."tutor_resources" "tr" ON (("tr"."id" = "m"."resource_id")))
  WHERE (("m"."id" = "tutor_resource_items"."module_id") AND ("tr"."tutor_id" = "auth"."uid"()))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM ("public"."tutor_resource_modules" "m"
     JOIN "public"."tutor_resources" "tr" ON (("tr"."id" = "m"."resource_id")))
  WHERE (("m"."id" = "tutor_resource_items"."module_id") AND ("tr"."tutor_id" = "auth"."uid"())))));



CREATE POLICY "Tutors manage own modules" ON "public"."tutor_resource_modules" TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."tutor_resources" "tr"
  WHERE (("tr"."id" = "tutor_resource_modules"."resource_id") AND ("tr"."tutor_id" = "auth"."uid"()))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."tutor_resources" "tr"
  WHERE (("tr"."id" = "tutor_resource_modules"."resource_id") AND ("tr"."tutor_id" = "auth"."uid"())))));



CREATE POLICY "Users can insert own tutor application" ON "public"."tutor_applications" FOR INSERT TO "authenticated" WITH CHECK (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can modify their own learning tracks" ON "public"."student_learning_schedules" USING (("auth"."uid"() = "user_id"));



CREATE POLICY "Users can view own enrollments" ON "public"."enrollments" FOR SELECT USING (("auth"."uid"() = "student_id"));



CREATE POLICY "Users can view their own tutor applications" ON "public"."tutor_applications" FOR SELECT TO "authenticated" USING (("user_id" = "auth"."uid"()));



ALTER TABLE "public"."admin_ledgers" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."batch_enrollments" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."batches" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."community_comments" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."community_topics" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."contact_messages" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."course_modules" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."course_outcomes" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."course_resources" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."courses" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."module_assessments" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."module_lessons" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."one_on_one_sessions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."peer_assessment_sessions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."peer_assessment_submissions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."student_learning_schedules" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."tutor_applications" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "tutor_owns_resource_items_manage" ON "public"."tutor_resource_items" USING ((EXISTS ( SELECT 1
   FROM ("public"."tutor_resource_modules" "m"
     JOIN "public"."tutor_resources" "tr" ON (("tr"."id" = "m"."resource_id")))
  WHERE (("m"."id" = "tutor_resource_items"."module_id") AND ("tr"."tutor_id" = "auth"."uid"()))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM ("public"."tutor_resource_modules" "m"
     JOIN "public"."tutor_resources" "tr" ON (("tr"."id" = "m"."resource_id")))
  WHERE (("m"."id" = "tutor_resource_items"."module_id") AND ("tr"."tutor_id" = "auth"."uid"())))));



CREATE POLICY "tutor_owns_resource_modules_manage" ON "public"."tutor_resource_modules" USING ((EXISTS ( SELECT 1
   FROM "public"."tutor_resources" "tr"
  WHERE (("tr"."id" = "tutor_resource_modules"."resource_id") AND ("tr"."tutor_id" = "auth"."uid"()))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM "public"."tutor_resources" "tr"
  WHERE (("tr"."id" = "tutor_resource_modules"."resource_id") AND ("tr"."tutor_id" = "auth"."uid"())))));



CREATE POLICY "tutor_owns_resources_manage" ON "public"."tutor_resources" USING (("tutor_id" = "auth"."uid"())) WITH CHECK (("tutor_id" = "auth"."uid"()));



ALTER TABLE "public"."tutor_resource_items" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."tutor_resource_modules" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."tutor_resources" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."user_enrollments" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."user_module_progress" ENABLE ROW LEVEL SECURITY;




ALTER PUBLICATION "supabase_realtime" OWNER TO "postgres";






ALTER PUBLICATION "supabase_realtime" ADD TABLE ONLY "public"."chat_messages";






GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";






















































































































































GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "anon";
GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."handle_new_user"() TO "service_role";



GRANT ALL ON FUNCTION "public"."set_profile_tracking_id"() TO "anon";
GRANT ALL ON FUNCTION "public"."set_profile_tracking_id"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."set_profile_tracking_id"() TO "service_role";



GRANT ALL ON FUNCTION "public"."track_user_last_login"() TO "anon";
GRANT ALL ON FUNCTION "public"."track_user_last_login"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."track_user_last_login"() TO "service_role";


















GRANT ALL ON TABLE "public"."admin_ledgers" TO "anon";
GRANT ALL ON TABLE "public"."admin_ledgers" TO "authenticated";
GRANT ALL ON TABLE "public"."admin_ledgers" TO "service_role";



GRANT ALL ON TABLE "public"."assessment_banks" TO "anon";
GRANT ALL ON TABLE "public"."assessment_banks" TO "authenticated";
GRANT ALL ON TABLE "public"."assessment_banks" TO "service_role";



GRANT ALL ON SEQUENCE "public"."assessment_banks_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."assessment_banks_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."assessment_banks_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."assessment_submissions" TO "anon";
GRANT ALL ON TABLE "public"."assessment_submissions" TO "authenticated";
GRANT ALL ON TABLE "public"."assessment_submissions" TO "service_role";



GRANT ALL ON TABLE "public"."batch_enrollments" TO "anon";
GRANT ALL ON TABLE "public"."batch_enrollments" TO "authenticated";
GRANT ALL ON TABLE "public"."batch_enrollments" TO "service_role";



GRANT ALL ON SEQUENCE "public"."batch_enrollments_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."batch_enrollments_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."batch_enrollments_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."batches" TO "anon";
GRANT ALL ON TABLE "public"."batches" TO "authenticated";
GRANT ALL ON TABLE "public"."batches" TO "service_role";



GRANT ALL ON SEQUENCE "public"."batches_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."batches_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."batches_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."certifications" TO "anon";
GRANT ALL ON TABLE "public"."certifications" TO "authenticated";
GRANT ALL ON TABLE "public"."certifications" TO "service_role";



GRANT ALL ON TABLE "public"."chat_messages" TO "anon";
GRANT ALL ON TABLE "public"."chat_messages" TO "authenticated";
GRANT ALL ON TABLE "public"."chat_messages" TO "service_role";



GRANT ALL ON TABLE "public"."chat_rooms" TO "anon";
GRANT ALL ON TABLE "public"."chat_rooms" TO "authenticated";
GRANT ALL ON TABLE "public"."chat_rooms" TO "service_role";



GRANT ALL ON TABLE "public"."community_comments" TO "anon";
GRANT ALL ON TABLE "public"."community_comments" TO "authenticated";
GRANT ALL ON TABLE "public"."community_comments" TO "service_role";



GRANT ALL ON SEQUENCE "public"."community_comments_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."community_comments_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."community_comments_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."community_topics" TO "anon";
GRANT ALL ON TABLE "public"."community_topics" TO "authenticated";
GRANT ALL ON TABLE "public"."community_topics" TO "service_role";



GRANT ALL ON SEQUENCE "public"."community_topics_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."community_topics_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."community_topics_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."contact_messages" TO "anon";
GRANT ALL ON TABLE "public"."contact_messages" TO "authenticated";
GRANT ALL ON TABLE "public"."contact_messages" TO "service_role";



GRANT ALL ON TABLE "public"."course_modules" TO "anon";
GRANT ALL ON TABLE "public"."course_modules" TO "authenticated";
GRANT ALL ON TABLE "public"."course_modules" TO "service_role";



GRANT ALL ON TABLE "public"."course_outcomes" TO "anon";
GRANT ALL ON TABLE "public"."course_outcomes" TO "authenticated";
GRANT ALL ON TABLE "public"."course_outcomes" TO "service_role";



GRANT ALL ON TABLE "public"."course_resources" TO "anon";
GRANT ALL ON TABLE "public"."course_resources" TO "authenticated";
GRANT ALL ON TABLE "public"."course_resources" TO "service_role";



GRANT ALL ON TABLE "public"."courses" TO "anon";
GRANT ALL ON TABLE "public"."courses" TO "authenticated";
GRANT ALL ON TABLE "public"."courses" TO "service_role";



GRANT ALL ON SEQUENCE "public"."courses_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."courses_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."courses_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."enrollments" TO "anon";
GRANT ALL ON TABLE "public"."enrollments" TO "authenticated";
GRANT ALL ON TABLE "public"."enrollments" TO "service_role";



GRANT ALL ON SEQUENCE "public"."enrollments_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."enrollments_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."enrollments_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."lesson_slides" TO "anon";
GRANT ALL ON TABLE "public"."lesson_slides" TO "authenticated";
GRANT ALL ON TABLE "public"."lesson_slides" TO "service_role";



GRANT ALL ON SEQUENCE "public"."lesson_slides_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."lesson_slides_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."lesson_slides_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."mentorship_requests" TO "anon";
GRANT ALL ON TABLE "public"."mentorship_requests" TO "authenticated";
GRANT ALL ON TABLE "public"."mentorship_requests" TO "service_role";



GRANT ALL ON TABLE "public"."module_assessments" TO "anon";
GRANT ALL ON TABLE "public"."module_assessments" TO "authenticated";
GRANT ALL ON TABLE "public"."module_assessments" TO "service_role";



GRANT ALL ON TABLE "public"."module_lessons" TO "anon";
GRANT ALL ON TABLE "public"."module_lessons" TO "authenticated";
GRANT ALL ON TABLE "public"."module_lessons" TO "service_role";



GRANT ALL ON TABLE "public"."one_on_one_assignments" TO "anon";
GRANT ALL ON TABLE "public"."one_on_one_assignments" TO "authenticated";
GRANT ALL ON TABLE "public"."one_on_one_assignments" TO "service_role";



GRANT ALL ON SEQUENCE "public"."one_on_one_assignments_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."one_on_one_assignments_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."one_on_one_assignments_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."one_on_one_sessions" TO "anon";
GRANT ALL ON TABLE "public"."one_on_one_sessions" TO "authenticated";
GRANT ALL ON TABLE "public"."one_on_one_sessions" TO "service_role";



GRANT ALL ON SEQUENCE "public"."one_on_one_sessions_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."one_on_one_sessions_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."one_on_one_sessions_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."peer_assessment_sessions" TO "anon";
GRANT ALL ON TABLE "public"."peer_assessment_sessions" TO "authenticated";
GRANT ALL ON TABLE "public"."peer_assessment_sessions" TO "service_role";



GRANT ALL ON SEQUENCE "public"."peer_assessment_sessions_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."peer_assessment_sessions_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."peer_assessment_sessions_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."peer_assessment_submissions" TO "anon";
GRANT ALL ON TABLE "public"."peer_assessment_submissions" TO "authenticated";
GRANT ALL ON TABLE "public"."peer_assessment_submissions" TO "service_role";



GRANT ALL ON SEQUENCE "public"."peer_assessment_submissions_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."peer_assessment_submissions_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."peer_assessment_submissions_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."profiles" TO "anon";
GRANT ALL ON TABLE "public"."profiles" TO "authenticated";
GRANT ALL ON TABLE "public"."profiles" TO "service_role";



GRANT ALL ON TABLE "public"."structural_engagement_counters" TO "anon";
GRANT ALL ON TABLE "public"."structural_engagement_counters" TO "authenticated";
GRANT ALL ON TABLE "public"."structural_engagement_counters" TO "service_role";



GRANT ALL ON TABLE "public"."student_analytics_logs" TO "anon";
GRANT ALL ON TABLE "public"."student_analytics_logs" TO "authenticated";
GRANT ALL ON TABLE "public"."student_analytics_logs" TO "service_role";



GRANT ALL ON TABLE "public"."student_learning_schedules" TO "anon";
GRANT ALL ON TABLE "public"."student_learning_schedules" TO "authenticated";
GRANT ALL ON TABLE "public"."student_learning_schedules" TO "service_role";



GRANT ALL ON TABLE "public"."tutor_applications" TO "anon";
GRANT ALL ON TABLE "public"."tutor_applications" TO "authenticated";
GRANT ALL ON TABLE "public"."tutor_applications" TO "service_role";



GRANT ALL ON SEQUENCE "public"."tutor_applications_id_seq" TO "anon";
GRANT ALL ON SEQUENCE "public"."tutor_applications_id_seq" TO "authenticated";
GRANT ALL ON SEQUENCE "public"."tutor_applications_id_seq" TO "service_role";



GRANT ALL ON TABLE "public"."tutor_resource_items" TO "anon";
GRANT ALL ON TABLE "public"."tutor_resource_items" TO "authenticated";
GRANT ALL ON TABLE "public"."tutor_resource_items" TO "service_role";



GRANT ALL ON TABLE "public"."tutor_resource_modules" TO "anon";
GRANT ALL ON TABLE "public"."tutor_resource_modules" TO "authenticated";
GRANT ALL ON TABLE "public"."tutor_resource_modules" TO "service_role";



GRANT ALL ON TABLE "public"."tutor_resources" TO "anon";
GRANT ALL ON TABLE "public"."tutor_resources" TO "authenticated";
GRANT ALL ON TABLE "public"."tutor_resources" TO "service_role";



GRANT ALL ON TABLE "public"."user_enrollments" TO "anon";
GRANT ALL ON TABLE "public"."user_enrollments" TO "authenticated";
GRANT ALL ON TABLE "public"."user_enrollments" TO "service_role";



GRANT ALL ON TABLE "public"."user_module_progress" TO "anon";
GRANT ALL ON TABLE "public"."user_module_progress" TO "authenticated";
GRANT ALL ON TABLE "public"."user_module_progress" TO "service_role";









ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "service_role";































