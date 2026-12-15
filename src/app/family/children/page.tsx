// /family/children — "My Children" for the parent (needs the parent PIN).
// Read on the server with the service role, only for this parent's own
// children, and only what a parent may see: progress, attendance, scores,
// certificates, tutor first name, upcoming classes, payments. Never lesson
// content, class chat or assignment answers.
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase-admin";
import { ageBand, ageFromDob, currentCaller, isParentUnlocked } from "@/lib/family";
import { loadMyCourseProgress } from "@/lib/course-progress";
import { TEEN_PREP_PACKAGE_NGN } from "@/lib/payments";
import ChildrenManager, { type ChildView, type ParentView, type TeenOffer } from "./ChildrenManager";

export const dynamic = "force-dynamic";

export default async function MyChildrenPage() {
  const caller = await currentCaller();
  if (!caller) redirect("/login");
  if (caller.role !== "parent" || !(await isParentUnlocked(caller.id))) redirect("/family");

  const db = createAdminClient();
  const parentId = caller.id;

  const [{ data: kids }, { data: settings }, { data: requests }, { data: courseRows }, { data: me }] = await Promise.all([
    db
      .from("teen_profiles")
      .select("user_id, first_name, last_name, date_of_birth, gender, school, state, track, interests, username, avatar, status, created_at")
      .eq("parent_id", parentId)
      .neq("status", "removed")
      .order("created_at"),
    db.from("parent_settings").select("phone, weekly_progress_email").eq("user_id", parentId).maybeSingle(),
    db
      .from("data_requests")
      .select("id, subject_id, request_type, status, created_at")
      .eq("requested_by", parentId)
      .order("created_at", { ascending: false })
      .limit(20),
    db.from("courses").select("title, course_type").eq("status", "published").order("id"),
    db.from("profiles").select("full_name").eq("id", parentId).maybeSingle(),
  ]);

  const { data: teenCourses } = await db
    .from("courses")
    .select("id, title, course_type, basic_price, standard_price, advance_price")
    .in("course_type", ["teen_prep", "teen_main"])
    .eq("status", "published")
    .order("id");
  const offer: TeenOffer = {
    prepPrice: TEEN_PREP_PACKAGE_NGN,
    prep: (teenCourses ?? []).filter((c) => c.course_type === "teen_prep").map((c) => ({ id: c.id, title: c.title })),
    main: (teenCourses ?? [])
      .filter((c) => c.course_type === "teen_main" && c.basic_price && c.standard_price && c.advance_price)
      .map((c) => ({
        id: c.id,
        title: c.title,
        basic: Number(c.basic_price),
        standard: Number(c.standard_price),
        advance: Number(c.advance_price),
      })),
  };

  const now = new Date().toISOString();
  const children: ChildView[] = await Promise.all(
    (kids ?? []).map(async (k) => {
      const id = k.user_id;
      const [progress, consentsNow, consentLog, certs, sessions, enrollments] = await Promise.all([
        loadMyCourseProgress(db, id, "teen").catch(() => []),
        db.from("teen_consents_current").select("consent_type, granted, created_at").eq("teen_id", id),
        db
          .from("teen_consents")
          .select("consent_type, granted, policy_version, created_at")
          .eq("teen_id", id)
          .order("created_at", { ascending: false })
          .limit(30),
        db
          .from("certifications")
          .select("id, track_name, completion_date, average_assessment_score, verification_status")
          .eq("user_id", id),
        db.from("one_on_one_sessions").select("scheduled_at, status").eq("student_id", id),
        db
          .from("enrollments")
          .select("id, course_id, payment_status, payment_reference, access_tier, enrolled_at, courses(title)")
          .eq("student_id", id),
      ]);

      // Assigned tutor: first name only.
      const enrollmentIds = (enrollments.data ?? []).map((e) => e.id);
      let tutor: string | null = null;
      if (enrollmentIds.length) {
        const { data: a } = await db
          .from("one_on_one_assignments")
          .select("tutor_id")
          .in("enrollment_id", enrollmentIds)
          .order("assigned_at", { ascending: false })
          .limit(1)
          .maybeSingle();
        if (a?.tutor_id) {
          const { data: t } = await db.from("profiles").select("full_name").eq("id", a.tutor_id).maybeSingle();
          tutor = (t?.full_name ?? "").split(" ")[0] || null;
        }
      }

      const s = sessions.data ?? [];
      const past = s.filter((x) => x.scheduled_at && x.scheduled_at < now);
      const attended = past.filter((x) => x.status === "completed").length;
      const age = ageFromDob(k.date_of_birth);

      return {
        id,
        firstName: k.first_name,
        lastName: k.last_name,
        dob: k.date_of_birth,
        age,
        ageBand: ageBand(age),
        gender: k.gender,
        school: k.school,
        state: k.state,
        track: k.track,
        interests: k.interests,
        username: k.username,
        avatar: k.avatar,
        status: k.status,
        tutor,
        courses: progress
          .filter((p) => p.enrolled)
          .map((p) => ({ id: p.id, title: p.title, pct: p.pct, done: p.doneModules, total: p.totalModules })),
        certificates: (certs.data ?? []).map((c) => ({
          id: c.id,
          track: c.track_name,
          date: c.completion_date,
          score: c.average_assessment_score,
          status: c.verification_status,
        })),
        upcoming: s
          .filter((x) => x.scheduled_at && x.scheduled_at >= now && x.status !== "cancelled")
          .map((x) => x.scheduled_at as string)
          .sort()
          .slice(0, 5),
        attendance: { attended, total: past.length },
        payments: (enrollments.data ?? []).map((e) => ({
          id: e.id,
          courseId: e.course_id,
          tier: e.access_tier,
          course: (e.courses as { title?: string } | null)?.title ?? `Course ${e.course_id}`,
          status: e.payment_status,
          reference: e.payment_reference,
          date: e.enrolled_at,
        })),
        consents: Object.fromEntries((consentsNow.data ?? []).map((c) => [c.consent_type, c.granted])),
        consentLog: (consentLog.data ?? []).map((c) => ({
          type: c.consent_type,
          granted: c.granted,
          version: c.policy_version,
          at: c.created_at,
        })),
      } satisfies ChildView;
    })
  );

  const parent: ParentView = {
    name: me?.full_name ?? "",
    email: caller.email,
    phone: settings?.phone ?? "",
    weeklyEmail: settings?.weekly_progress_email ?? false,
    requests: (requests ?? []).map((r) => ({
      id: r.id,
      subject: r.subject_id === parentId ? "You" : (kids ?? []).find((k) => k.user_id === r.subject_id)?.first_name ?? "A child",
      type: r.request_type,
      status: r.status,
      at: r.created_at,
    })),
  };

  // "Track of interest" choices: the Teen Programme Main tracks (never the adult courses).
  const tracks = Array.from(
    new Set((courseRows ?? []).filter((c) => c.course_type === "teen_main").map((c) => c.title))
  );

  return <ChildrenManager kids={children} parent={parent} tracks={tracks} offer={offer} />;
}
