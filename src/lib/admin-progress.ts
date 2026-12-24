import "server-only";
// Learning progress for every student and Teen Programme learner, for the
// admin "Learning Progress" page. Uses the admin (service) client.
//
// How a course's percentage is worked out (per module, then averaged):
//   - module done (all lessons + its quiz passed)          → 100%
//   - lessons all read, quiz not passed yet                → 85%
//   - part-way through the lessons                         → lessons read ÷ lessons × 85%
// So the bar moves with every lesson, and only reaches 100% when the quizzes
// are passed (the same "done" rule the certificates use).
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

import type { PackageKey } from "./admin-progress-labels";
export type { PackageKey } from "./admin-progress-labels";

export type LearnerCourse = {
  id: number;
  title: string;
  pkg: PackageKey;
  pct: number;
  doneModules: number;
  totalModules: number;
  lessonsRead: number;
  totalLessons: number;
  status: "completed" | "in_progress" | "not_started";
    enrolled: boolean; // paid (or free) enrolment
  paymentPending: boolean; // clicked Pay but the payment never went through
  lastActive: string | null;
};

export type Learner = {
  id: string;
  kind: "student" | "teen";
  name: string;
  email: string | null; // students only
  username: string | null; // teens only
  parentId: string | null;
  parentName: string | null;
  status: string | null;
  joined: string | null;
  lastActive: string | null;
  overallPct: number; // average over courses they're in (enrolled or started)
  coursesCompleted: number;
  courses: LearnerCourse[];
};

const PAGE = 1000;

async function allRows<T>(fetchPage: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>) {
  const out: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await fetchPage(from, from + PAGE - 1);
    if (error) throw error;
    out.push(...(data ?? []));
    if (!data || data.length < PAGE) break;
  }
  return out;
}

export async function loadLearnerProgress(db: SupabaseClient<Database>): Promise<Learner[]> {
  const [courses, modules, firstSlides, progress, enrollments, students, teens] = await Promise.all([
    db.from("courses").select("id, title, course_type").eq("status", "published").order("id"),
    allRows((a, b) => db.from("course_modules").select("id, course_id, sort_order").order("id").range(a, b)),
    // One row per lesson (every lesson starts at slide 1).
    allRows((a, b) =>
      db.from("lesson_slides").select("course_id, module_id, lesson_number").eq("slide_index", 1).order("id").range(a, b)
    ),
    allRows((a, b) =>
      db
        .from("user_module_progress")
        .select("user_id, module_id, current_lesson_index, lessons_completed, assessments_completed, updated_at")
        .order("id")
        .range(a, b)
    ),
    allRows((a, b) => db.from("enrollments").select("student_id, course_id, payment_status").order("id").range(a, b)),
    allRows((a, b) =>
      db.from("profiles").select("id, full_name, email, status, created_at").eq("role", "student").order("created_at").range(a, b)
    ),
    db.from("teen_profiles").select("user_id, parent_id, first_name, last_name, username, status, created_at"),
  ]);
  if (courses.error) throw courses.error;
  if (teens.error) throw teens.error;

  const courseInfo = new Map((courses.data ?? []).map((c) => [c.id, c]));

  // Module → course, and each module's position (1-based, by sort_order) to match lesson_slides.module_id.
  const byCourse = new Map<number, { id: string; sort_order: number }[]>();
  for (const m of modules) {
    if (!courseInfo.has(m.course_id)) continue;
    (byCourse.get(m.course_id) ?? byCourse.set(m.course_id, []).get(m.course_id)!).push(m);
  }
  const moduleMeta = new Map<string, { courseId: number; position: number }>();
  for (const [courseId, list] of byCourse) {
    list.sort((a, b) => a.sort_order - b.sort_order).forEach((m, i) => moduleMeta.set(m.id, { courseId, position: i + 1 }));
  }

  // Lessons per (course, module position).
  const lessonCount = new Map<string, number>();
  for (const s of firstSlides) {
    const key = `${s.course_id}:${s.module_id}`;
    lessonCount.set(key, (lessonCount.get(key) ?? 0) + 1);
  }
  const lessonsIn = (courseId: number, position: number) => lessonCount.get(`${courseId}:${position}`) ?? 0;
  const lessonsInCourse = new Map<number, number>();
  for (const [courseId, list] of byCourse) {
    lessonsInCourse.set(courseId, list.reduce((sum, _m, i) => sum + lessonsIn(courseId, i + 1), 0));
  }

  // Progress rows grouped by learner.
  const progressBy = new Map<string, typeof progress>();
  for (const p of progress) (progressBy.get(p.user_id) ?? progressBy.set(p.user_id, []).get(p.user_id)!).push(p);
    // Only paid rows are real enrolments; "pending" means they opened the payment but didn't finish.
  const enrolledBy = new Map<string, Set<number>>();
  const pendingBy = new Map<string, Set<number>>();
  for (const e of enrollments) {
    if (e.course_id == null) continue;
    const target = e.payment_status === "paid" ? enrolledBy : e.payment_status === "pending" ? pendingBy : null;
    if (!target) continue;
    (target.get(e.student_id) ?? target.set(e.student_id, new Set()).get(e.student_id)!).add(e.course_id);
  }

  const isTeenCourse = (t: string | null) => String(t ?? "").startsWith("teen_");

  function coursesFor(userId: string, teen: boolean): LearnerCourse[] {
    const rows = progressBy.get(userId) ?? [];
        const enrolled = enrolledBy.get(userId) ?? new Set<number>();
    const pending = pendingBy.get(userId) ?? new Set<number>();

    const perCourse = new Map<number, { score: number; done: number; read: number; last: string | null }>();
    for (const p of rows) {
      const meta = moduleMeta.get(p.module_id);
      if (!meta) continue;
      const n = lessonsIn(meta.courseId, meta.position);
      const done = p.lessons_completed && p.assessments_completed;
      const read = p.lessons_completed ? n : Math.min(p.current_lesson_index ?? 0, n);
      const score = done ? 1 : p.lessons_completed ? 0.85 : n > 0 ? (read / n) * 0.85 : 0;
      const c = perCourse.get(meta.courseId) ?? { score: 0, done: 0, read: 0, last: null };
      c.score += score;
      c.done += done ? 1 : 0;
      c.read += read;
      if (p.updated_at && (!c.last || p.updated_at > c.last)) c.last = p.updated_at;
      perCourse.set(meta.courseId, c);
    }

    const list: LearnerCourse[] = [];
    for (const c of courses.data ?? []) {
      if (isTeenCourse(c.course_type) !== teen) continue;
      const started = perCourse.get(c.id);
      const isEnrolled = enrolled.has(c.id) || (teen && c.course_type === "teen_free");
            const isPending = !isEnrolled && pending.has(c.id);
      if (!started && !isEnrolled && !isPending) continue;
      const totalModules = byCourse.get(c.id)?.length ?? 0;
      const doneModules = Math.min(started?.done ?? 0, totalModules);
      const pct =
        totalModules === 0 ? 0 : doneModules === totalModules ? 100 : Math.min(99, Math.round(((started?.score ?? 0) / totalModules) * 100));
      list.push({
        id: c.id,
        title: c.title,
        pkg: (c.course_type ?? "main") as PackageKey,
        pct,
        doneModules,
        totalModules,
        lessonsRead: started?.read ?? 0,
        totalLessons: lessonsInCourse.get(c.id) ?? 0,
        status: totalModules > 0 && doneModules === totalModules ? "completed" : started ? "in_progress" : "not_started",
                enrolled: isEnrolled,
        paymentPending: isPending,

        lastActive: started?.last ?? null,
      });
    }
    return list;
  }

  const summarise = (cs: LearnerCourse[]) => ({
    overallPct: cs.length ? Math.round(cs.reduce((s, c) => s + c.pct, 0) / cs.length) : 0,
    coursesCompleted: cs.filter((c) => c.status === "completed").length,
    lastActive: cs.reduce<string | null>((m, c) => (c.lastActive && (!m || c.lastActive > m) ? c.lastActive : m), null),
  });

  // Parent names for teens.
  const parentIds = Array.from(new Set((teens.data ?? []).map((t) => t.parent_id)));
  const { data: parents } = parentIds.length
    ? await db.from("profiles").select("id, full_name").in("id", parentIds)
    : { data: [] as { id: string; full_name: string | null }[] };
  const parentName = new Map((parents ?? []).map((p) => [p.id, p.full_name ?? "Parent"]));

  const out: Learner[] = [];
  for (const s of students) {
    const cs = coursesFor(s.id, false);
    out.push({
      id: s.id,
      kind: "student",
      name: s.full_name || s.email || "Student",
      email: s.email,
      username: null,
      parentId: null,
      parentName: null,
      status: s.status,
      joined: s.created_at,
      courses: cs,
      ...summarise(cs),
    });
  }
  for (const t of teens.data ?? []) {
    const cs = coursesFor(t.user_id, true);
    out.push({
      id: t.user_id,
      kind: "teen",
      name: `${t.first_name} ${t.last_name}`.trim(),
      email: null,
      username: t.username,
      parentId: t.parent_id,
      parentName: parentName.get(t.parent_id) ?? "Parent",
      status: t.status,
      joined: t.created_at,
      courses: cs,
      ...summarise(cs),
    });
  }
  // Most recently active first.
  return out.sort((a, b) => (b.lastActive ?? "").localeCompare(a.lastActive ?? "") || a.name.localeCompare(b.name));
}
