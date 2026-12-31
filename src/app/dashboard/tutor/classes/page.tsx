"use client";

import { courseTypeLabel } from "@/lib/course-labels";
import { useMemo, useState } from "react";
import { useLoadOnMount } from "@/lib/use-load";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { createBrowser } from "@/lib/supabase-client";
import {
  BookOpen,
  Search,
  Users,
  Calendar,
  ArrowUpRight,
  Layers,
} from "lucide-react";

type TutorClassCard = {
  id: string | number;
  title: string;
  description: string | null;
  type: string | null;
  level: string | null;
  price: number | null;
  studentCount: number;
};

export default function TutorClassesPage() {
  const router = useRouter();
  const supabase = createBrowser();

  const [loading, setLoading] = useState(true);
  const [classes, setClasses] = useState<TutorClassCard[]>([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [allCourses, setAllCourses] = useState<{ id: number; title: string; course_type: string | null }[]>([]);
  const [allSearch, setAllSearch] = useState("");

  async function loadClasses() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.replace("/login");
      return;
    }

    const tutorId = session.user.id;

    // Courses come from this tutor's 1-to-1 assignments -> enrollments
    const { data: assignmentsData } = await supabase
      .from("one_on_one_assignments")
      .select("id, enrollment_id")
      .eq("tutor_id", tutorId);

    const enrollmentIds = Array.from(
      new Set(
        (assignmentsData || []).map((a) => a.enrollment_id).filter(Boolean)
      )
    );

    const { data: enrollmentsData } =
      enrollmentIds.length > 0
        ? await supabase
            .from("enrollments")
            .select("id, course_id, student_id")
            .in("id", enrollmentIds)
        : { data: [] as never[] };

    const assignedCourseIds = Array.from(
      new Set(
        (enrollmentsData || []).map((e) => e.course_id).filter(Boolean)
      )
    );

    const { data: assignedCoursesData } =
      assignedCourseIds.length > 0
        ? await supabase
            .from("courses")
            .select("*")
            .in("id", assignedCourseIds)
        : { data: [] as never[] };

    // Count students per course from this tutor's assigned enrollments
    const studentsByCourse = new Map<string, Set<string>>();
    (enrollmentsData || []).forEach((e) => {
      if (e?.course_id === undefined || e?.course_id === null) return;
      const key = String(e.course_id);
      if (!studentsByCourse.has(key)) {
        studentsByCourse.set(key, new Set<string>());
      }
      if (e.student_id) {
        studentsByCourse.get(key)!.add(String(e.student_id));
      }
    });

    const mergedMap = new Map<string, TutorClassCard>();
    (assignedCoursesData || []).forEach(
      (c) => {
        if (!c || c.id === undefined || c.id === null) return;
        const key = String(c.id);
        if (mergedMap.has(key)) return;

        mergedMap.set(key, {
          id: c.id,
          title: c.title || "Untitled Class",
          description: c.description || null,
          type: c.course_type || c.category || "course_track",
          level: c.level || "All levels",
          price: c.price ?? null,
          studentCount: studentsByCourse.get(key)?.size || 0,
        });
      }
    );

    setClasses(Array.from(mergedMap.values()));

    // Every published adult course, so tutors can read lessons and prepare.
    const { data: published } = await supabase
      .from("courses")
      .select("id, title, course_type")
      .eq("status", "published")
      .order("title", { ascending: true });
    setAllCourses((published || []).filter((c) => !String(c.course_type || "").startsWith("teen_")));
    setLoading(false);
  }

  useLoadOnMount(loadClasses);

  const filteredClasses = useMemo(() => {
    return classes.filter((item) => {
      const normalizedType = (item.type || "").toLowerCase();
      if (typeFilter !== "all" && normalizedType !== typeFilter) {
        return false;
      }

      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        (item.description || "").toLowerCase().includes(q) ||
        (item.level || "").toLowerCase().includes(q)
      );
    });
  }, [classes, search, typeFilter]);

  const totalStudentsInClasses = useMemo(() => {
    return classes.reduce((acc, c) => acc + c.studentCount, 0);
  }, [classes]);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="tutor" />

      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 pt-16 lg:pt-10 max-w-full overflow-x-hidden space-y-6">
        {/* Header & Search */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-[11px] font-black uppercase tracking-widest text-[#f2b42c] mb-1">
              My teaching
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#512d7c]">
              My Classes
            </h1>
            <p className="text-sm text-gray-600 mt-1 max-w-2xl">
              View the courses and tracks you teach, check your assigned learner
              counts, and jump into class or session tools.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                aria-label="Search your classes"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search class or level..."
                className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-white border border-gray-200 rounded-xl text-black focus:outline-none focus:ring-2 focus:ring-[#512d7c]"
              />
            </div>

            <select
              aria-label="Filter by class type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3.5 py-2.5 text-xs sm:text-sm bg-white border border-gray-200 rounded-xl text-slate-800 font-semibold"
            >
              <option value="all">All Class Types</option>
              <option value="main_course">Main Course</option>
              <option value="prep">Prep</option>
              <option value="business">Business</option>
              <option value="course_track">Course Track</option>
            </select>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-purple-50 text-[#512d7c] flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Assigned Classes</p>
              <p className="text-xl font-black text-[#512d7c]">
                {classes.length}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Assigned Learners</p>
              <p className="text-xl font-black text-emerald-700">
                {totalStudentsInClasses}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500">How you teach</p>
              <p className="text-sm font-black text-amber-800 mt-1">
                1-to-1 &amp; group prep
              </p>
            </div>
          </div>
        </div>

        {/* Classes Grid */}
        {loading ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-sm text-gray-600">
            Loading your classes...
          </div>
        ) : filteredClasses.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 space-y-4">
            <div>
              <p className="text-sm font-bold text-gray-900">
                No classes linked to your account yet.
              </p>
              <p className="text-xs text-gray-600 mt-1">
                Ask the admin to assign you to a course or link students to you,
                or jump directly into your active mentorship tools below.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href="/dashboard/tutor/students"
                className="px-4 py-2 rounded-xl bg-[#512d7c] text-white text-xs font-bold hover:bg-[#3f2361] transition"
              >
                Assigned Students
              </a>
              <a
                href="/dashboard/tutor/peer-sessions"
                className="px-4 py-2 rounded-xl bg-[#f2b42c] text-black text-xs font-bold hover:bg-[#e0a51a] transition"
              >
                Peer Prep Sessions
              </a>
              <a
                href="/dashboard/tutor/one-to-one"
                className="px-4 py-2 rounded-xl bg-purple-50 text-[#512d7c] text-xs font-bold hover:bg-purple-100 transition"
              >
                1-to-1 Sessions
              </a>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredClasses.map((course) => (
              <div
                key={course.id}
                className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md border border-gray-100 transition flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-purple-50 text-[#512d7c] border border-purple-100">
                      {(course.type || "Track").replaceAll("_", " ")}
                    </span>
                    <span className="text-[11px] font-semibold text-gray-500">
                      {course.level || "All levels"}
                    </span>
                  </div>

                  <h2 className="text-lg sm:text-xl font-bold text-[#512d7c] mb-2">
                    {course.title}
                  </h2>

                  <p className="text-xs sm:text-sm text-gray-700 mb-4 line-clamp-3">
                    {course.description ||
                      "A course you teach on DGG Academy."}
                  </p>

                  <div className="flex items-center justify-between text-xs text-gray-600 bg-gray-50 rounded-xl px-3.5 py-2.5">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Users className="w-3.5 h-3.5 text-[#512d7c]" />
                      {course.studentCount} assigned learner{course.studentCount === 1 ? "" : "s"}
                    </span>
                    {typeof course.price === "number" && course.price > 0 && (
                      <span className="font-bold text-gray-800">
                        ₦{course.price.toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <a
                    href={`/dashboard/learning/${course.id}`}
                    className="inline-flex items-center justify-center gap-1 py-2.5 px-3 bg-[#512d7c] text-white text-xs font-bold rounded-xl hover:bg-[#3f2361] transition"
                  >
                    <span>Open lessons</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href="/dashboard/tutor/peer-sessions"
                    className="inline-flex items-center justify-center gap-1 py-2.5 px-3 bg-[#f2b42c] text-black text-xs font-bold rounded-xl hover:bg-[#e0a51a] transition"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Peer Prep</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* All courses: read any lesson to prepare */}
        <section className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-lg font-black text-[#512d7c]">All courses</h2>
              <p className="text-xs text-gray-500 mt-0.5">
                As an approved tutor you can read every lesson, to prepare for your classes.
              </p>
            </div>
            <input
              aria-label="Search all courses"
              value={allSearch}
              onChange={(e) => setAllSearch(e.target.value)}
              placeholder="Search courses..."
              className="w-full sm:w-64 px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl text-black focus:outline-none focus:ring-2 focus:ring-[#512d7c]"
            />
          </div>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {allCourses
              .filter((c) => c.title.toLowerCase().includes(allSearch.trim().toLowerCase()))
              .map((c) => (
                <li key={c.id}>
                  <a
                    href={`/dashboard/learning/${c.id}`}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-800 hover:border-[#512d7c] hover:bg-purple-50/40 transition"
                  >
                    <span className="truncate">{c.title}</span>
                    <span className="shrink-0 text-[10px] uppercase tracking-wide text-slate-400">
                      {courseTypeLabel(c.course_type, "")}
                    </span>
                  </a>
                </li>
              ))}
          </ul>
        </section>
      </div>
    </div>
  );
}