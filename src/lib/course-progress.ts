import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

export type CourseProgress = {
  id: number;
  title: string;
  courseType: string;
  totalModules: number;
  doneModules: number;
  started: boolean;
  pct: number;
  status: "completed" | "in_progress" | "not_started";
  enrolled: boolean;
};

/**
 * Per-course progress for the signed-in student, using the same rule as the
 * certificates (database function certificate_progress): a module counts as
 * done when both its lessons and its assessments are completed.
 */
export async function loadMyCourseProgress(
  supabase: SupabaseClient<Database>,
  userId: string,
  /** "adult" hides Teen Programme courses; "teen" shows only those (teen_free counts as enrolled). */
  audience: "adult" | "teen" = "adult"
): Promise<CourseProgress[]> {
  const [courses, modules, progress, enrollments] = await Promise.all([
    supabase.from("courses").select("id, title, course_type").eq("status", "published").order("id"),
    supabase.from("course_modules").select("id, course_id"),
    supabase
      .from("user_module_progress")
      .select("module_id, lessons_completed, assessments_completed")
      .eq("user_id", userId),
    supabase.from("enrollments").select("course_id, payment_status").eq("student_id", userId),
  ]);
  if (courses.error) throw courses.error;

  const moduleCourse = new Map<string, number>();
  const totals = new Map<number, number>();
  (modules.data ?? []).forEach((m) => {
    moduleCourse.set(m.id, m.course_id);
    totals.set(m.course_id, (totals.get(m.course_id) ?? 0) + 1);
  });

  const done = new Map<number, number>();
  const started = new Set<number>();
  (progress.data ?? []).forEach((p) => {
    const courseId = moduleCourse.get(p.module_id);
    if (courseId == null) return;
    started.add(courseId);
    if (p.lessons_completed && p.assessments_completed) done.set(courseId, (done.get(courseId) ?? 0) + 1);
  });

  const enrolled = new Set(
    (enrollments.data ?? []).filter((e) => e.payment_status !== "failed").map((e) => e.course_id)
  );

  const isTeen = (t: string | null) => String(t ?? "").startsWith("teen_");
  const list = (courses.data ?? []).filter((c) => (audience === "teen" ? isTeen(c.course_type) : !isTeen(c.course_type)));

  return list.map((c) => {
    const total = totals.get(c.id) ?? 0;
    const d = Math.min(done.get(c.id) ?? 0, total);
    const pct = total > 0 ? Math.round((d / total) * 100) : 0;
    return {
      id: c.id,
      title: c.title,
      courseType: c.course_type ?? "main",
      totalModules: total,
      doneModules: d,
      started: started.has(c.id),
      pct,
      status: total > 0 && d === total ? "completed" : started.has(c.id) ? "in_progress" : "not_started",
      enrolled: enrolled.has(c.id) || (audience === "teen" && c.course_type === "teen_free"),
    };
  });
}
