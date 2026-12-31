"use client";

import { useState } from "react";
import { useLoadOnMount } from "@/lib/use-load";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { createBrowser } from "@/lib/supabase-client";
import toast from "react-hot-toast";
import {
  Calendar,
  BookOpen,
  Search,
  X,
  Link2,
  Users,
} from "lucide-react";
import { errorMessage } from "@/lib/errors";
import { loadMyCourseProgress, type CourseProgress } from "@/lib/course-progress";

type AssignedStudentRow = {
  assignment_id: number;
  tutor_id: string;
  assigned_at: string | null;
  notes: string | null;
  enrollment_id: number;
  student_id: string | null;
  course_id: number | null;
  payment_status: string | null;
  access_tier: string | null;
  unlocked_modules: number | null;
    student_name: string;
  student_email: string;
  course_title: string;
  is_teen: boolean;
};

type SessionRecord = {
  id: number;
  assignment_id: number;
  scheduled_at: string;
  meeting_link: string | null;
  agenda_notes: string | null;
  status: string;
};

/** Tomorrow as YYYY-MM-DD (UTC), the default date for a new session. */
function tomorrowIsoDate() {
  return new Date(Date.now() + 86400000).toISOString().slice(0, 10);
}

export default function TutorAssignedStudentsPage() {
  const router = useRouter();
  const supabase = createBrowser();

  const [loading, setLoading] = useState(true);
  const [tutorId, setTutorId] = useState<string | null>(null);
  const [students, setStudents] = useState<AssignedStudentRow[]>([]);
  const [sessions, setSessions] = useState<SessionRecord[]>([]);
  const [search, setSearch] = useState("");
  const [sessionFilter, setSessionFilter] = useState<"all" | "with_sessions" | "no_sessions">("all");

    // Real course progress per assignment (same rule as the student and admin see).
  const [progressByAssignment, setProgressByAssignment] = useState<Map<number, CourseProgress>>(new Map());
  const [progressStudent, setProgressStudent] =
    useState<AssignedStudentRow | null>(null);
  const [scheduleStudent, setScheduleStudent] =
    useState<AssignedStudentRow | null>(null);

  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("10:00");
  const [meetingLink, setMeetingLink] = useState("");
  const [agendaNotes, setAgendaNotes] = useState("");
  const [savingSession, setSavingSession] = useState(false);

  async function loadAssignedData() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.replace("/login");
      return;
    }

    setTutorId(session.user.id);

    const { data: assignments, error: assignErr } = await supabase
      .from("one_on_one_assignments")
      .select("id, enrollment_id, tutor_id, assigned_at, notes")
      .eq("tutor_id", session.user.id)
      .order("assigned_at", { ascending: false });

    if (assignErr) {
      console.error(assignErr);
      toast.error("Failed to load assigned students.");
      setLoading(false);
      return;
    }

    if (!assignments || assignments.length === 0) {
      setStudents([]);
      setSessions([]);
      setLoading(false);
      return;
    }

    const enrollmentIds = Array.from(
      new Set(assignments.map((a) => a.enrollment_id).filter(Boolean))
    );

    const { data: enrollmentsData } = await supabase
      .from("enrollments")
      .select(
        "id, student_id, course_id, payment_status, access_tier, unlocked_modules"
      )
      .in("id", enrollmentIds);

    const studentIds = Array.from(
      new Set(
        (enrollmentsData || []).map((e) => e.student_id).filter(Boolean)
      )
    );
    const courseIds = Array.from(
      new Set((enrollmentsData || []).map((e) => e.course_id).filter(Boolean))
    );

    const [{ data: profilesData }, { data: coursesData }, { data: sessionsData }] =
      await Promise.all([
        studentIds.length > 0
          ? supabase
              .from("profiles")
              .select("id, full_name, email")
              .in("id", studentIds)
          : Promise.resolve({ data: [] as never[] }),
        courseIds.length > 0
          ? supabase.from("courses").select("id, title").in("id", courseIds)
          : Promise.resolve({ data: [] as never[] }),
        supabase
          .from("one_on_one_sessions")
          .select("id, assignment_id, scheduled_at, meeting_link, agenda_notes, status")
          .eq("tutor_id", session.user.id)
          .order("scheduled_at", { ascending: true }),
      ]);

    const enrollmentMap = new Map(
      (enrollmentsData || []).map((e) => [e.id, e])
    );
    const profileMap = new Map(
      (profilesData || []).map((p) => [p.id, p])
    );
    const courseMap = new Map(
      (coursesData || []).map((c) => [c.id, c])
    );

    const merged: AssignedStudentRow[] = assignments.map((a) => {
      const enr = enrollmentMap.get(a.enrollment_id);
      const prof = enr?.student_id ? profileMap.get(enr.student_id) : null;
      const crs = enr?.course_id ? courseMap.get(enr.course_id) : null;

      return {
        assignment_id: a.id,
        tutor_id: a.tutor_id,
        assigned_at: a.assigned_at,
        notes: a.notes,
        enrollment_id: a.enrollment_id,
        student_id: enr?.student_id || null,
        course_id: enr?.course_id || null,
        payment_status: enr?.payment_status || null,
        access_tier: enr?.access_tier || null,
        unlocked_modules: enr?.unlocked_modules ?? 0,
        student_name: prof?.full_name || `Student #${a.enrollment_id}`,
        // Teen Programme logins have no real email; show the programme instead.
        student_email: prof?.email?.endsWith(".invalid") ? "Teen Programme" : prof?.email || "",
                course_title: crs?.title || `Course #${enr?.course_id ?? "—"}`,
        is_teen: !!prof?.email?.endsWith(".invalid"),
      };
    });

    setStudents(merged);
        setSessions((sessionsData || []) as SessionRecord[]);
    setLoading(false);

    // Then each student's progress in the assigned course (tutors can read their own students' progress).
    const uniq = Array.from(new Map(merged.filter((r) => r.student_id).map((r) => [`${r.student_id}:${r.is_teen}`, r])).values());
    const lists = await Promise.all(
      uniq.map((r) =>
        loadMyCourseProgress(supabase, r.student_id!, r.is_teen ? "teen" : "adult")
          .then((list) => [`${r.student_id}:${r.is_teen}`, list] as const)
          .catch(() => [`${r.student_id}:${r.is_teen}`, [] as CourseProgress[]] as const)
      )
    );
    const byKey = new Map(lists);
    const map = new Map<number, CourseProgress>();
    for (const r of merged) {
      const p = byKey.get(`${r.student_id}:${r.is_teen}`)?.find((c) => c.id === r.course_id);
      if (p) map.set(r.assignment_id, p);
    }
    setProgressByAssignment(map);
  }

  useLoadOnMount(loadAssignedData);

  function openScheduleModal(row: AssignedStudentRow) {
    const tomorrow = tomorrowIsoDate();
    setScheduleStudent(row);
    setScheduledDate(tomorrow);
    setScheduledTime("10:00");
    setMeetingLink("");
    setAgendaNotes(row.notes || "");
  }

  async function handleCreateSession(e: React.FormEvent) {
    e.preventDefault();
    if (!scheduleStudent || !tutorId || !scheduleStudent.student_id) {
      toast.error("Missing student or tutor details for this assignment.");
      return;
    }

    if (!scheduledDate || !scheduledTime) {
      toast.error("Please select both a date and time.");
      return;
    }

    setSavingSession(true);
    try {
      const isoDateTime = new Date(`${scheduledDate}T${scheduledTime}:00+01:00`).toISOString(); // Nigeria time

      const { error } = await supabase.from("one_on_one_sessions").insert({
        assignment_id: scheduleStudent.assignment_id,
        tutor_id: tutorId,
        student_id: scheduleStudent.student_id,
        scheduled_at: isoDateTime,
        meeting_link: meetingLink.trim() || null,
        agenda_notes: agendaNotes.trim() || null,
        status: "scheduled",
      });

      if (error) throw error;

      toast.success(`1-to-1 session scheduled with ${scheduleStudent.student_name}.`);
      setScheduleStudent(null);
      await loadAssignedData();
    } catch (err) {
      console.error(err);
      toast.error(errorMessage(err, "Could not schedule session."));
    } finally {
      setSavingSession(false);
    }
  }

  const filteredStudents = students.filter((s) => {
    const rowSessionCount = sessions.filter(
      (sess) => sess.assignment_id === s.assignment_id
    ).length;

    if (sessionFilter === "with_sessions" && rowSessionCount === 0) return false;
    if (sessionFilter === "no_sessions" && rowSessionCount > 0) return false;

    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      s.student_name.toLowerCase().includes(q) ||
      s.student_email.toLowerCase().includes(q) ||
      s.course_title.toLowerCase().includes(q) ||
      (s.notes || "").toLowerCase().includes(q)
    );
  });

  const totalUnlockedModules = students.reduce(
    (sum, s) => sum + (s.unlocked_modules ?? 0),
    0
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="tutor" />

      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 pt-16 lg:pt-10 max-w-full overflow-x-hidden space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-[11px] font-black uppercase tracking-widest text-[#f2b42c] mb-1">
              My Students
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#512d7c]">
              Assigned Students
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              View student learning progress, check session history, and book
              1-to-1 support sessions.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 w-full lg:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                aria-label="Search students"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student, email, or course..."
                className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-white border border-gray-200 rounded-xl text-black focus:outline-none focus:ring-2 focus:ring-[#512d7c]"
              />
            </div>

            <select
              aria-label="Filter by sessions"
              value={sessionFilter}
              onChange={(e) =>
                setSessionFilter(
                  e.target.value as "all" | "with_sessions" | "no_sessions"
                )
              }
              className="px-3.5 py-2.5 text-xs sm:text-sm bg-white border border-gray-200 rounded-xl text-slate-800 font-semibold"
            >
              <option value="all">All Assigned</option>
              <option value="with_sessions">Has Sessions</option>
              <option value="no_sessions">0 Sessions Yet</option>
            </select>
          </div>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-purple-50 text-[#512d7c] flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Assigned Students</p>
              <p className="text-xl font-black text-[#512d7c]">
                {students.length}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Booked 1-to-1 Sessions</p>
              <p className="text-xl font-black text-amber-800">
                {sessions.length}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Total Unlocked Modules</p>
              <p className="text-xl font-black text-emerald-700">
                {totalUnlockedModules}
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-sm text-gray-600">
            Loading assigned students...
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <p className="text-sm font-medium text-gray-800">
              No assigned students match your filter.
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Students assigned to you in 1-to-1 assignments will appear here
              automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredStudents.map((row) => {
              const rowSessions = sessions.filter(
                (sess) => sess.assignment_id === row.assignment_id
              );
              const initials = row.student_name
                .split(" ")
                .map((part) => part[0])
                .slice(0, 2)
                .join("")
                .toUpperCase();

              return (
                <div
                  key={row.assignment_id}
                  className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md border border-gray-100 transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="h-9 w-9 rounded-full bg-[#512d7c] text-[#f2b42c] text-xs font-black flex items-center justify-center shrink-0">
                          {initials || "S"}
                        </div>
                        <div className="min-w-0">
                          <h2 className="text-base sm:text-lg font-bold text-[#512d7c] truncate">
                            {row.student_name}
                          </h2>
                          {row.student_email && (
                            <p className="text-[11px] font-mono text-gray-500 truncate">
                              {row.student_email}
                            </p>
                          )}
                        </div>
                      </div>
                      {row.access_tier && (
                        <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-purple-50 text-[#512d7c] border border-purple-100 shrink-0">
                          {row.access_tier}
                        </span>
                      )}
                    </div>

                    <p className="text-sm font-medium text-gray-800 mt-3 mb-1">
                      {row.course_title}
                    </p>
                    <p className="text-xs text-gray-500 mb-3">
                      {row.notes || "1-to-1 mentorship & support"}
                    </p>

                                        {(() => {
                      const p = progressByAssignment.get(row.assignment_id);
                      return (
                        <div className="mb-3">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-gray-600 mb-1">
                            <span>{p ? `${p.doneModules} of ${p.totalModules} modules done` : "Progress loading…"}</span>
                            <span className="text-[#512d7c] font-bold">{p ? `${p.pct}%` : ""}</span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-gray-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${p?.status === "completed" ? "bg-emerald-500" : "bg-[#512d7c]"}`}
                              style={{ width: `${p?.pct ?? 0}%` }}
                            />
                          </div>
                        </div>
                      );
                    })()}
                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600 bg-gray-50 rounded-xl p-3 mb-4">
                      <span className="inline-flex items-center gap-1 font-medium">
                        <BookOpen className="w-3.5 h-3.5 text-[#512d7c]" />
                                                {row.access_tier ? `${row.unlocked_modules ?? 0} modules unlocked` : "All modules open"}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Calendar className="w-3.5 h-3.5 text-[#f2b42c]" />
                                                {rowSessions.length} session{rowSessions.length === 1 ? "" : "s"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setProgressStudent(row)}
                      className="flex-1 py-2.5 px-3 bg-[#512d7c] text-white text-xs sm:text-sm font-semibold rounded-xl hover:bg-[#3f2361] transition cursor-pointer"
                    >
                      View Progress
                    </button>
                    <button
                      type="button"
                      onClick={() => openScheduleModal(row)}
                      className="flex-1 py-2.5 px-3 bg-[#f2b42c] text-black text-xs sm:text-sm font-semibold rounded-xl hover:bg-[#e0a51a] transition cursor-pointer"
                    >
                      Schedule Session
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* View Progress Modal */}
        {progressStudent && (
          <div
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={() => setProgressStudent(null)}
          >
            <div
              className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b pb-3">
                <div>
                  <h3 className="text-lg font-bold text-[#512d7c]">
                    {progressStudent.student_name}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {progressStudent.course_title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setProgressStudent(null)}
                  className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer"
                >
                  <X className="w-4 h-4 text-gray-600" />
                </button>
              </div>

                            {(() => {
                const p = progressByAssignment.get(progressStudent.assignment_id);
                if (!p) return <p className="text-xs text-gray-500">Progress is loading or not available yet.</p>;
                return (
                  <div className="p-4 rounded-xl border border-gray-100 bg-gray-50 space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-gray-700">
                      <span>
                        {p.status === "completed" ? "Completed" : p.status === "in_progress" ? "In progress" : "Not started yet"}
                      </span>
                      <span className="text-lg font-black text-[#512d7c]">{p.pct}%</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-white border border-gray-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${p.status === "completed" ? "bg-emerald-500" : "bg-[#512d7c]"}`}
                        style={{ width: `${p.pct}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-gray-500">
                      {p.doneModules} of {p.totalModules} modules done · {p.lessonsRead} lesson{p.lessonsRead === 1 ? "" : "s"} read.
                      The bar moves with each lesson and reaches 100% when every module quiz is passed.
                    </p>
                  </div>
                );
              })()}

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-purple-50/60 border border-purple-100">
                  <p className="text-gray-500">Modules Unlocked</p>
                  <p className="text-lg font-bold text-[#512d7c] mt-0.5">
                                        {progressStudent.access_tier ? progressStudent.unlocked_modules ?? 0 : "All"}

                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-100">
                  <p className="text-gray-500">Enrollment Tier</p>
                  <p className="text-sm font-bold text-gray-900 mt-1 uppercase">
                                        {progressStudent.access_tier || "Full course"}
                  </p>
                </div>
              </div>

              <div className="text-xs space-y-1.5">
                <p className="font-semibold text-gray-800">Assignment Notes</p>
                <p className="p-3 rounded-xl bg-gray-50 text-gray-700">
                  {progressStudent.notes || "No assignment notes added yet."}
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-gray-800">
                  1-to-1 Sessions for This Student
                </p>
                {sessions.filter(
                  (s) => s.assignment_id === progressStudent.assignment_id
                ).length === 0 ? (
                  <p className="text-xs text-gray-500">
                    No sessions booked yet.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-44 overflow-y-auto">
                    {sessions
                      .filter(
                        (s) => s.assignment_id === progressStudent.assignment_id
                      )
                      .map((s) => (
                        <div
                          key={s.id}
                          className="p-3 rounded-xl border border-gray-100 bg-gray-50 flex items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-gray-900">
                              {new Date(s.scheduled_at).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" })}
                            </p>
                            {s.agenda_notes && (
                              <p className="text-gray-600 mt-0.5">
                                {s.agenda_notes}
                              </p>
                            )}
                          </div>
                                                    <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white border text-[#512d7c] shrink-0 capitalize">
                            {s.status}
                          </span>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setProgressStudent(null)}
                  className="px-4 py-2 rounded-xl bg-[#512d7c] text-white text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Schedule 1-to-1 Session Modal */}
        {scheduleStudent && (
          <div
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={() => setScheduleStudent(null)}
          >
            <form
              onSubmit={handleCreateSession}
              className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b pb-3">
                <div>
                  <h3 className="text-lg font-bold text-[#512d7c]">
                    Schedule 1-to-1 Session
                  </h3>
                  <p className="text-xs text-gray-500">
                    Student: {scheduleStudent.student_name} •{" "}
                    {scheduleStudent.course_title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setScheduleStudent(null)}
                  className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer"
                >
                  <X className="w-4 h-4 text-gray-600" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label htmlFor="students-page-f1" className="block font-semibold text-gray-700 mb-1">
                    Date
                  </label>
                  <input id="students-page-f1"
                    type="date"
                    required
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl"
                  />
                </div>
                <div>
                  <label htmlFor="students-page-f2" className="block font-semibold text-gray-700 mb-1">
                    Time (Nigeria time)
                  </label>
                  <input id="students-page-f2"
                    type="time"
                    required
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="text-xs">
                <label className="block font-semibold text-gray-700 mb-1">
                  Meeting Link (Optional)
                </label>
                <div className="relative">
                  <Link2 className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    aria-label="Meeting link"
                    type="url"
                    value={meetingLink}
                    onChange={(e) => setMeetingLink(e.target.value)}
                    placeholder="https://meet.google.com/... or Zoom link"
                    className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="text-xs">
                <label htmlFor="students-page-f3" className="block font-semibold text-gray-700 mb-1">
                  Session Agenda / Notes
                </label>
                <textarea id="students-page-f3"
                  rows={3}
                  value={agendaNotes}
                  onChange={(e) => setAgendaNotes(e.target.value)}
                  placeholder="Topics to cover, where the student is stuck, or goals for the session..."
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setScheduleStudent(null)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingSession}
                  className="px-4 py-2 rounded-xl bg-[#512d7c] text-white text-xs font-semibold hover:bg-[#3f2361] disabled:opacity-50 cursor-pointer"
                >
                  {savingSession ? "Saving..." : "Save Session"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}