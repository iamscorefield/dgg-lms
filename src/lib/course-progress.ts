import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { bundleCovers, coursePct, scoreModule } from "./progress-rule";

export type CourseProgress = {
  id: number;
  title: string;
  courseType: string;
  totalModules: number;
  doneModules: number;
  lessonsRead: number;
  started: boolean;
  pct: number;
  status: "completed" | "in_progress" | "not_started";
  enrolled: boolean;
};

/**
 * Per-course progress for one learner, using the site-wide rule in
 * progress-rule.ts (moves with each lesson read; 100% only when every module's
 * lessons and quizzes are done, the same rule as the certificates).
 * "enrolled" means paid or free enrolment, or the Prep/Business package.
 */
export async function loadMyCourseProgress(
  supabase: SupabaseClient<Database>,
  userId: string,
  /** "adult" hides Teen Programme courses; "teen" shows only those (teen_free counts as enrolled). */
  audience: "adult" | "teen" = "adult"
): Promise<CourseProgress[]> {
  const [courses, modules, progress, enrollments, flags] = await Promise.all([
    supabase.from("courses").select("id, title, course_type").eq("status", "published").order("id"),
    supabase.from("course_modules").select("id, course_id, sort_order"),
    supabase
      .from("user_module_progress")
      .select("module_id, lessons_completed, assessments_completed, current_lesson_index")
      .eq("user_id", userId),
    supabase.from("enrollments").select("course_id, payment_status").eq("student_id", userId),
    audience === "adult"
      ? supabase.from("profiles").select("prep_paid, business_paid").eq("id", userId).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  if (courses.error) throw courses.error;

  // Module → course and its position (lesson_slides.module_id is the 1-based position by sort_order).
  const byCourse = new Map<number, { id: string; sort_order: number }[]>();
  (modules.data ?? []).forEach((m) => {
    const list = byCourse.get(m.course_id) ?? [];
    list.push(m);
    byCourse.set(m.course_id, list);
  });
  const moduleMeta = new Map<string, { courseId: number; position: number }>();
  byCourse.forEach((list, courseId) =>
    list.sort((a, b) => a.sort_order - b.sort_order).forEach((m, i) => moduleMeta.set(m.id, { courseId, position: i + 1 }))
  );

  // Lesson counts, only needed for modules that are part-way through.
  const rows = progress.data ?? [];
  const partialCourses = Array.from(
    new Set(rows.filter((p) => !p.lessons_completed).map((p) => moduleMeta.get(p.module_id)?.courseId).filter((v): v is number => v != null))
  );
  const lessonCount = new Map<string, number>();
  if (partialCourses.length) {
    const { data: slides } = await supabase
      .from("lesson_slides")
      .select("course_id, module_id")
      .in("course_id", partialCourses.map(String))
      .eq("slide_index", 1)
      .limit(1000);
    (slides ?? []).forEach((s) => {
      const k = `${s.course_id}:${s.module_id}`;
      lessonCount.set(k, (lessonCount.get(k) ?? 0) + 1);
    });
  }

  const per = new Map<number, { score: number; done: number; read: number }>();
  rows.forEach((p) => {
    const meta = moduleMeta.get(p.module_id);
    if (!meta) return;
    const m = scoreModule(p, lessonCount.get(`${meta.courseId}:${meta.position}`) ?? 0);
    const c = per.get(meta.courseId) ?? { score: 0, done: 0, read: 0 };
    c.score += m.score;
    c.done += m.done ? 1 : 0;
    c.read += m.read;
    per.set(meta.courseId, c);
  });

  const enrolled = new Set(
    (enrollments.data ?? []).filter((e) => e.payment_status === "paid").map((e) => e.course_id)
  );

  const isTeen = (t: string | null) => String(t ?? "").startsWith("teen_");
  const list = (courses.data ?? []).filter((c) => (audience === "teen" ? isTeen(c.course_type) : !isTeen(c.course_type)));

  return list.map((c) => {
    const total = byCourse.get(c.id)?.length ?? 0;
    const p = per.get(c.id);
    const d = Math.min(p?.done ?? 0, total);
    return {
      id: c.id,
      title: c.title,
      courseType: c.course_type ?? "main",
      totalModules: total,
      doneModules: d,
      lessonsRead: p?.read ?? 0,
      started: !!p,
      pct: coursePct(p?.score ?? 0, d, total),
      status: total > 0 && d === total ? "completed" : p ? "in_progress" : "not_started",
      enrolled:
        enrolled.has(c.id) ||
        (audience === "teen" && c.course_type === "teen_free") ||
        bundleCovers(c.course_type, flags.data),
    };
  });
}
