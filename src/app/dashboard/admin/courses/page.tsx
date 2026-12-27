import Sidebar from "@/components/Sidebar";
import { createServer } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import CourseManager, { type AdminCourse } from "./CourseManager";

type Supabase = Awaited<ReturnType<typeof createServer>>;

/** Reads every course_id of a content table, page by page (PostgREST caps a page at 1000 rows). */
async function countByCourse(
  supabase: Supabase,
  table: "lesson_slides" | "assessment_banks"
): Promise<Map<string, number>> {
  const counts = new Map<string, number>();
  const PAGE = 1000;
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from(table)
      .select("course_id")
      .order("id")
      .range(from, from + PAGE - 1);
    if (error) {
      console.error(`Error counting ${table}:`, error.message);
      break;
    }
    for (const row of data ?? []) {
      const key = String(row.course_id);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    if (!data || data.length < PAGE) break;
  }
  return counts;
}

export default async function AdminCoursesPage() {
  const supabase = await createServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [coursesRes, modulesRes, enrollmentsRes, slideCounts, questionCounts] = await Promise.all([
    supabase
      .from("courses")
      .select(
        "id, title, short_description, category, level, course_type, price, basic_price, standard_price, advance_price, is_free, is_featured, status, duration_weeks, thumbnail_url, created_at"
      )
      .order("created_at", { ascending: false }),
    supabase.from("course_modules").select("course_id"),
    supabase.from("enrollments").select("course_id, payment_status"),
    countByCourse(supabase, "lesson_slides"),
    countByCourse(supabase, "assessment_banks"),
  ]);

  if (coursesRes.error) console.error("Error loading courses:", coursesRes.error.message);

  const moduleCounts = new Map<number, number>();
  for (const m of modulesRes.data ?? []) {
    moduleCounts.set(m.course_id, (moduleCounts.get(m.course_id) ?? 0) + 1);
  }
  const studentCounts = new Map<number, number>();
  for (const e of enrollmentsRes.data ?? []) {
    if (e.course_id == null || e.payment_status !== "paid") continue;
    studentCounts.set(e.course_id, (studentCounts.get(e.course_id) ?? 0) + 1);
  }

  const courses: AdminCourse[] = (coursesRes.data ?? []).map((c) => ({
    ...c,
    modules: moduleCounts.get(c.id) ?? 0,
    slides: slideCounts.get(String(c.id)) ?? 0,
    questions: questionCounts.get(String(c.id)) ?? 0,
    students: studentCounts.get(c.id) ?? 0,
  }));

  return (
    <div className="flex min-h-screen bg-[#f7f5fa]">
      <Sidebar role="admin" />
      <main className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10">
        <CourseManager initialCourses={courses} loadError={coursesRes.error ? "Could not load courses. Please refresh." : null} />
      </main>
    </div>
  );
}
