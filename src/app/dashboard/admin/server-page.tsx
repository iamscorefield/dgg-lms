import Sidebar from "@/components/Sidebar";
import { createServer } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import AdminDashboardActionsClient from "./AdminDashboardActionsClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboardServer({
  searchParams,
}: {
  searchParams?: Promise<{ q?: string }>;
}) {
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") {
    redirect("/dashboard");
  }

  const resolvedParams = searchParams ? await searchParams : {};
  const queryText = String(resolvedParams?.q || "")
    .trim()
    .toLowerCase();

  const [
    { data: coursesData, error: coursesError },
    { data: applicationsData, error: appsError },
    { data: profilesData, error: profilesError },
  ] = await Promise.all([
    supabase.from("courses").select("*"),
    supabase
      .from("tutor_applications")
      .select("id, status, experience, user_id, applied_at")
      .eq("status", "pending")
      .order("applied_at", { ascending: false }),
    supabase.from("profiles").select("id, role, status, full_name, email"),
  ]);

  if (coursesError) console.error("Admin overview courses error:", coursesError);
  if (appsError) console.error("Admin overview applications error:", appsError);
  if (profilesError) console.error("Admin overview profiles error:", profilesError);

  const allCourses = coursesData || [];
  const allProfiles = profilesData || [];
  // Show each applicant's real name and email (the application only stores their id).
  const people = new Map(allProfiles.map((p) => [p.id, p]));
  const allApplications = (applicationsData || []).map((a) => ({
    ...a,
    name: people.get(a.user_id)?.full_name || null,
    email: people.get(a.user_id)?.email || null,
  }));

  const activeStudentsCount = allProfiles.filter(
    (p) => p.role === "student" && (p.status || "active") === "active"
  ).length;

  const approvedTutorsCount = allProfiles.filter(
    (p) => p.role === "tutor" && (p.status || "active") === "active"
  ).length;

  const filteredCourses = queryText
    ? allCourses.filter((c) =>
        `${c.title || ""} ${c.description || ""} ${c.category || ""}`
          .toLowerCase()
          .includes(queryText)
      )
    : allCourses;

  const filteredApplications = queryText
    ? allApplications.filter((a) =>
        `${a.experience || ""} ${a.name || ""} ${a.email || ""}`
          .toLowerCase()
          .includes(queryText)
      )
    : allApplications;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="admin" />

      <div className="flex-1 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 pt-16 lg:pt-10 max-w-full overflow-x-hidden space-y-8">
        {/* Top Bar: Welcome + Search */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-xs">
          <div>
            <p className="text-[11px] font-black uppercase tracking-widest text-[#f2b42c] mb-1">
              DGG Academy Admin
            </p>
            <h1 className="text-2xl sm:text-4xl font-black text-[#512d7c] tracking-tight">
              Welcome back, {profile?.full_name || "Admin"}
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 mt-1.5 max-w-xl">
              Courses, tutor applications, students, 1-to-1 tutors, payments
              and the community forum, all in one place.
            </p>
          </div>

          <form method="GET" className="w-full lg:w-80 flex items-center gap-2">
            <input
              type="text"
              name="q"
              defaultValue={resolvedParams?.q || ""}
              placeholder="Filter courses or applications..."
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm text-black bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#512d7c]"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-[#512d7c] hover:bg-[#3f2361] text-white text-xs font-bold shrink-0 cursor-pointer"
            >
              Filter
            </button>
          </form>
        </div>

        {/* Live KPI Summary Grid */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
              Total Courses
            </p>
            <p className="text-2xl sm:text-3xl font-black text-[#512d7c] mt-2">
              {allCourses.length}
            </p>
            <p className="text-[11px] text-gray-400 mt-1">
              Catalog &amp; learning tracks
            </p>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
              Active Students
            </p>
            <p className="text-2xl sm:text-3xl font-black text-emerald-700 mt-2">
              {activeStudentsCount}
            </p>
            <p className="text-[11px] text-gray-400 mt-1">
              Students with active accounts
            </p>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
              Active Tutors
            </p>
            <p className="text-2xl sm:text-3xl font-black text-[#512d7c] mt-2">
              {approvedTutorsCount}
            </p>
            <p className="text-[11px] text-gray-400 mt-1">
              Approved tutors
            </p>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
              Pending Tutor Applications
            </p>
            <p className="text-2xl sm:text-3xl font-black text-amber-700 mt-2">
              {allApplications.length}
            </p>
            <p className="text-[11px] text-gray-400 mt-1">
              Waiting for your review
            </p>
          </div>
        </div>

        {/* Shortcuts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 text-xs">
          <a
            href="/dashboard/admin/students"
            className="bg-white hover:border-[#512d7c] border border-slate-100 rounded-2xl p-4 shadow-xs transition"
          >
            <p className="font-bold text-[#512d7c] text-sm">Manage Students</p>
            <p className="text-gray-500 mt-0.5">
                            Approve, disable, message or delete
            </p>
          </a>
          <a
            href="/dashboard/admin/progress"
            className="bg-white hover:border-[#512d7c] border border-slate-100 rounded-2xl p-4 shadow-xs transition"
          >
            <p className="font-bold text-[#512d7c] text-sm">Learning Progress</p>
            <p className="text-gray-500 mt-0.5">
              See how far each student and teen has got, live
            </p>
          </a>
          <a
            href="/dashboard/admin/assignments"
            className="bg-white hover:border-[#512d7c] border border-slate-100 rounded-2xl p-4 shadow-xs transition"
          >
            <p className="font-bold text-[#512d7c] text-sm">
              Assign Tutors &amp; 1-to-1
            </p>
            <p className="text-gray-500 mt-0.5">
              Link or switch tutors for student groups
            </p>
          </a>
          <a
            href="/dashboard/admin/payments"
            className="bg-white hover:border-[#512d7c] border border-slate-100 rounded-2xl p-4 shadow-xs transition"
          >
            <p className="font-bold text-[#512d7c] text-sm">
              Payments &amp; Enrollments
            </p>
            <p className="text-gray-500 mt-0.5">
              Prep, Business, tiered courses &amp; free access
            </p>
          </a>
          <a
            href="/dashboard/admin/community"
            className="bg-white hover:border-[#512d7c] border border-slate-100 rounded-2xl p-4 shadow-xs transition"
          >
            <p className="font-bold text-[#512d7c] text-sm">
              Community Forum Topics
            </p>
            <p className="text-gray-500 mt-0.5">
              Create &amp; pin topics and moderate threads
            </p>
          </a>
        </div>

        {/* Course & Application Actions */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-bold text-[#512d7c]">
              Courses &amp; Tutor Applications
            </h2>
            {queryText && (
              <span className="text-xs text-gray-500">
                Showing {filteredCourses.length} course(s) for &ldquo;{resolvedParams?.q}&rdquo;
              </span>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-x-auto">
            <div className="p-4 sm:p-6">
              <AdminDashboardActionsClient
                courses={filteredCourses}
                applications={filteredApplications}
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}