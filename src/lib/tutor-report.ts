import "server-only";
// Tutor performance report: the tutor's assigned students (adults and Teen
// Programme learners, first name only for teens) with each one's course
// progress, plus 1-to-1 sessions, group study, peer prep sessions, resources
// shared and safeguarding status. Read with the service role.
import { createAdminClient } from "@/lib/supabase-admin";
import { loadCourseReport } from "@/lib/progress-report";
import type { PackageKey } from "@/lib/admin-progress-labels";

export type TutorStudentRow = {
  name: string;
  teen: boolean;
  course: string;
  pct: number;
  lessonsRead: number;
  lessonsTotal: number;
  videosWatched: number;
  videosTotal: number;
  quizzesPassed: number;
  quizzesTotal: number;
  lastActive: string | null;
  sessionsDone: number;
  sessionsUpcoming: number;
};

export type TutorReport = {
  tutorId: string;
  tutorName: string;
  email: string | null;
  students: TutorStudentRow[];
  sessions: { completed: number; upcoming: number; missed: number };
  groupStudy: { approved: number; pending: number; declined: number; cancelled: number };
  peerSessions: number;
  resources: number;
  safeguarding: { cleared: boolean; expiresOn: string | null } | null;
  teachesTeens: boolean;
};

export async function loadTutorReport(tutorId: string): Promise<TutorReport | null> {
  const db = createAdminClient();
  const { data: tutor } = await db.from("profiles").select("id, full_name, email, role").eq("id", tutorId).maybeSingle();
  if (!tutor || tutor.role !== "tutor") return null;

  const [{ data: assignments }, { data: sessions }, { data: groups }, peer, res, { data: safe }] = await Promise.all([
    db.from("one_on_one_assignments").select("id, enrollment_id").eq("tutor_id", tutorId),
    db.from("one_on_one_sessions").select("student_id, status, scheduled_at").eq("tutor_id", tutorId).limit(5000),
    db.from("group_study_sessions").select("status").eq("tutor_id", tutorId).limit(5000),
    db.from("peer_assessment_sessions").select("id", { count: "exact", head: true }).eq("created_by_tutor_id", tutorId),
    db.from("tutor_resources").select("id", { count: "exact", head: true }).eq("tutor_id", tutorId),
    db.from("tutor_safeguarding").select("cleared, expires_on").eq("tutor_id", tutorId).maybeSingle(),
  ]);

  const enrollmentIds = (assignments ?? []).map((a) => a.enrollment_id);
  const { data: enrollments } = enrollmentIds.length
    ? await db.from("enrollments").select("id, student_id, course_id").in("id", enrollmentIds)
    : { data: [] as { id: number; student_id: string; course_id: number | null }[] };
  const studentIds = Array.from(new Set((enrollments ?? []).map((e) => e.student_id)));
  const courseIds = Array.from(new Set((enrollments ?? []).map((e) => e.course_id).filter((c): c is number => c != null)));

  const [{ data: people }, { data: teens }, { data: courses }] = await Promise.all([
    studentIds.length
      ? db.from("profiles").select("id, full_name, role").in("id", studentIds)
      : Promise.resolve({ data: [] as { id: string; full_name: string | null; role: string | null }[] }),
    studentIds.length
      ? db.from("teen_profiles").select("user_id, first_name").in("user_id", studentIds)
      : Promise.resolve({ data: [] as { user_id: string; first_name: string }[] }),
    courseIds.length
      ? db.from("courses").select("id, title, course_type").in("id", courseIds)
      : Promise.resolve({ data: [] as { id: number; title: string; course_type: string | null }[] }),
  ]);
  const person = new Map((people ?? []).map((p) => [p.id, p]));
  const teenName = new Map((teens ?? []).map((t) => [t.user_id, t.first_name]));
  const course = new Map((courses ?? []).map((c) => [c.id, c]));

  const now = new Date().toISOString();
  const sess = sessions ?? [];
  const rows: TutorStudentRow[] = [];
  for (const e of enrollments ?? []) {
    const c = e.course_id != null ? course.get(e.course_id) : null;
    if (!c) continue;
    const p = person.get(e.student_id);
    const teen = p?.role === "teen";
    const r = await loadCourseReport(e.student_id, { id: c.id, title: c.title, pkg: (c.course_type ?? "main") as PackageKey });
    const mine = sess.filter((s) => s.student_id === e.student_id);
    rows.push({
      name: teen ? teenName.get(e.student_id) ?? "Teen learner" : p?.full_name || "Student",
      teen,
      course: c.title,
      pct: r?.pct ?? 0,
      lessonsRead: r?.lessonsRead ?? 0,
      lessonsTotal: r?.lessonsTotal ?? 0,
      videosWatched: r?.videosWatched ?? 0,
      videosTotal: r?.videosTotal ?? 0,
      quizzesPassed: r?.quizzesPassed ?? 0,
      quizzesTotal: r?.quizzesTotal ?? 0,
      lastActive: r?.lastActive ?? null,
      sessionsDone: mine.filter((s) => s.status === "completed").length,
      sessionsUpcoming: mine.filter((s) => s.status !== "completed" && s.scheduled_at > now).length,
    });
  }
  rows.sort((a, b) => b.pct - a.pct || a.name.localeCompare(b.name));

  const g = groups ?? [];
  return {
    tutorId,
    tutorName: tutor.full_name || "Tutor",
    email: tutor.email,
    students: rows,
    sessions: {
      completed: sess.filter((s) => s.status === "completed").length,
      upcoming: sess.filter((s) => s.status !== "completed" && s.scheduled_at > now).length,
      // Booked, the time has passed, and it was never marked done.
      missed: sess.filter((s) => s.status !== "completed" && s.scheduled_at <= now).length,
    },
    groupStudy: {
      approved: g.filter((x) => x.status === "approved").length,
      pending: g.filter((x) => x.status === "pending").length,
      declined: g.filter((x) => x.status === "declined").length,
      cancelled: g.filter((x) => x.status === "cancelled").length,
    },
    peerSessions: peer.count ?? 0,
    resources: res.count ?? 0,
    safeguarding: safe ? { cleared: !!safe.cleared, expiresOn: safe.expires_on } : null,
    teachesTeens: rows.some((r) => r.teen),
  };
}
