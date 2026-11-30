import Sidebar from "@/components/Sidebar";
import ChatPopup from "@/components/ChatPopup";
import { createServer } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import TutorOverviewClient, {
  AssignedStudentItem,
} from "./TutorOverviewClient";

export const dynamic = "force-dynamic";

export default async function TutorDashboard() {
  const supabase = await createServer();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login");
  }

  const tutorId = session.user.id;

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, status, terms_accepted_at")
    .eq("id", tutorId)
    .maybeSingle();

  if (profile?.role === "pending_tutor") {
    redirect("/pending-approval");
  }

  if (profile?.role !== "tutor") {
    redirect("/dashboard");
  }

  if (
    (profile.status && profile.status !== "active") ||
    !profile.terms_accepted_at
  ) {
    redirect("/pending-approval");
  }

  const [
    { data: assignmentsData, error: assignErr },
    { data: peerSessionsData },
    { data: coursesData },
    { data: submissionsData },
  ] = await Promise.all([
    supabase
      .from("one_on_one_assignments")
      .select(
        "id, enrollment_id, assigned_at, notes, enrollments(id, student_id, course_id, profiles!student_id(full_name, email), courses(title))"
      )
      .eq("tutor_id", tutorId)
      .order("assigned_at", { ascending: false }),
    supabase
      .from("peer_assessment_sessions")
      .select("id, title, session_at, created_by_tutor_id")
      .eq("created_by_tutor_id", tutorId),
    supabase.from("courses").select("id, title"),
    supabase
      .from("peer_assessment_submissions")
      .select("id, session_id")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  if (assignErr) {
    console.error("Tutor overview assignments error:", assignErr);
  }

  const formattedAssignments: AssignedStudentItem[] = (
    assignmentsData || []
  ).map((row: any) => {
    const enr = Array.isArray(row.enrollments)
      ? row.enrollments[0]
      : row.enrollments;
    const studentProf = Array.isArray(enr?.profiles)
      ? enr?.profiles[0]
      : enr?.profiles;
    const courseObj = Array.isArray(enr?.courses)
      ? enr?.courses[0]
      : enr?.courses;

    return {
      id: row.id,
      studentName: studentProf?.full_name || "DGG Student",
      studentEmail: studentProf?.email || null,
      courseTitle: courseObj?.title || "Enrolled Track",
      notes: row.notes || null,
      assignedAt: row.assigned_at || null,
    };
  });

  const uniqueCourseIds = new Set(
    (assignmentsData || [])
      .map((row: any) => {
        const enr = Array.isArray(row.enrollments)
          ? row.enrollments[0]
          : row.enrollments;
        return enr?.course_id;
      })
      .filter(Boolean)
  );

  const mySessionIds = new Set(
    (peerSessionsData || []).map((s: any) => s.id)
  );
  const peerNotesCount = (submissionsData || []).filter((sub: any) =>
    mySessionIds.has(sub.session_id)
  ).length;

  const coursesCount =
    uniqueCourseIds.size > 0
      ? uniqueCourseIds.size
      : (coursesData || []).length;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="tutor" />

      <div className="flex-1 lg:ml-64 p-4 sm:p-6 lg:p-10 pt-16 lg:pt-10 max-w-full overflow-x-hidden space-y-8">
        {/* Header Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 text-left">
          <div>
            <p className="text-[11px] font-black uppercase tracking-widest text-[#f2b42c] mb-1">
              DGG Academy Faculty Workspace
            </p>
            <h1 className="text-2xl sm:text-4xl font-black text-[#512d7c] tracking-tight">
              Welcome back, {profile?.full_name || "Tutor"}
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 mt-1.5 max-w-2xl">
              Manage your assigned 1-to-1 learners, publish peer prep sessions,
              and guide discussions inside your student cohort.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <a
              href="/dashboard/tutor/peer-sessions"
              className="px-4 py-2.5 rounded-xl bg-[#512d7c] hover:bg-[#3f2361] text-white text-xs font-bold transition"
            >
              + New Peer Prep Session
            </a>
            <a
              href="/dashboard/tutor/one-to-one"
              className="px-4 py-2.5 rounded-xl bg-[#f2b42c] hover:bg-[#e0a51a] text-black text-xs font-bold transition"
            >
              1-to-1 Sessions
            </a>
          </div>
        </div>

        {/* Live Stats Grid */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6 text-left">
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
              Assigned Students
            </p>
            <p className="text-2xl sm:text-3xl font-black text-[#512d7c] mt-2">
              {formattedAssignments.length}
            </p>
            <p className="text-[11px] text-gray-400 mt-1">
              Active 1-to-1 &amp; group links
            </p>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
              Peer Prep Sessions
            </p>
            <p className="text-2xl sm:text-3xl font-black text-[#512d7c] mt-2">
              {(peerSessionsData || []).length}
            </p>
            <p className="text-[11px] text-gray-400 mt-1">
              Published pre-session prompts
            </p>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
              Student Prep Notes
            </p>
            <p className="text-2xl sm:text-3xl font-black text-emerald-700 mt-2">
              {peerNotesCount}
            </p>
            <p className="text-[11px] text-gray-400 mt-1">
              Shared by your cohort
            </p>
          </div>

          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-100 shadow-xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
              Learning Tracks
            </p>
            <p className="text-2xl sm:text-3xl font-black text-amber-700 mt-2">
              {coursesCount}
            </p>
            <p className="text-[11px] text-gray-400 mt-1">
              Active academy tracks
            </p>
          </div>
        </div>

        {/* Quick Tutor Shortcuts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs text-left">
          <a
            href="/dashboard/tutor/students"
            className="bg-white hover:border-[#512d7c] border border-slate-100 rounded-2xl p-4 shadow-xs transition"
          >
            <p className="font-bold text-[#512d7c] text-sm">
              Assigned Students
            </p>
            <p className="text-gray-500 mt-0.5">
              View learner profiles &amp; cohort details
            </p>
          </a>
          <a
            href="/dashboard/tutor/peer-sessions"
            className="bg-white hover:border-[#512d7c] border border-slate-100 rounded-2xl p-4 shadow-xs transition"
          >
            <p className="font-bold text-[#512d7c] text-sm">
              Peer Prep Sessions
            </p>
            <p className="text-gray-500 mt-0.5">
              Create prompts &amp; review peer prep
            </p>
          </a>
          <a
            href="/dashboard/tutor/community"
            className="bg-white hover:border-[#512d7c] border border-slate-100 rounded-2xl p-4 shadow-xs transition"
          >
            <p className="font-bold text-[#512d7c] text-sm">
              Peer Group Forum
            </p>
            <p className="text-gray-500 mt-0.5">
              Tag learners &amp; guide topic threads
            </p>
          </a>
          <a
            href="/dashboard/tutor/resources"
            className="bg-white hover:border-[#512d7c] border border-slate-100 rounded-2xl p-4 shadow-xs transition"
          >
            <p className="font-bold text-[#512d7c] text-sm">
              Teaching Resources
            </p>
            <p className="text-gray-500 mt-0.5">
              Share materials with your learners
            </p>
          </a>
        </div>

        {/* Searchable Assigned Students + Quick Action Panels */}
        <TutorOverviewClient assignments={formattedAssignments} />
      </div>

      <ChatPopup currentUserId={tutorId} role="tutor" courseId="GENERAL" />
    </div>
  );
}