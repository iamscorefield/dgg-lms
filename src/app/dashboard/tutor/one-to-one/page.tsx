"use client";

import { useState } from "react";
import { useLoadOnMount } from "@/lib/use-load";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { createBrowser } from "@/lib/supabase-client";
import toast from "react-hot-toast";
import { CalendarPlus, CheckCircle, Edit3, X } from "lucide-react";
import { errorMessage } from "@/lib/errors";

type AssignmentItem = {
  id: number;
  enrollment_id: number;
  tutor_id: string;
  notes: string | null;
  assigned_at: string | null;
  student_id: string | null;
  student_name: string;
  course_title: string;
};

type SessionItem = {
  id: number;
  assignment_id: number;
  scheduled_at: string;
  meeting_link: string | null;
  agenda_notes: string | null;
  status: string;
};

export default function TutorOneToOnePage() {
  const router = useRouter();
  const supabase = createBrowser();

  const [loading, setLoading] = useState(true);
  const [tutorId, setTutorId] = useState<string | null>(null);
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [sessions, setSessions] = useState<SessionItem[]>([]);

  const [editingAssignment, setEditingAssignment] =
    useState<AssignmentItem | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);

  const [bookingAssignment, setBookingAssignment] =
    useState<AssignmentItem | null>(null);
  const [sessionDate, setSessionDate] = useState("");
  const [sessionTime, setSessionTime] = useState("11:00");
  const [meetingUrl, setMeetingUrl] = useState("");
  const [agenda, setAgenda] = useState("");
  const [bookingBusy, setBookingBusy] = useState(false);

  async function loadOneToOne() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.replace("/login");
      return;
    }

    setTutorId(session.user.id);

    const { data: rawAssignments, error } = await supabase
      .from("one_on_one_assignments")
      .select("id, enrollment_id, tutor_id, notes, assigned_at")
      .eq("tutor_id", session.user.id)
      .order("assigned_at", { ascending: false });

    if (error) {
      console.error("Error loading tutor one-to-one assignments:", error);
      toast.error("Could not load 1-to-1 assignments.");
      setLoading(false);
      return;
    }

    if (!rawAssignments || rawAssignments.length === 0) {
      setAssignments([]);
      setSessions([]);
      setLoading(false);
      return;
    }

    const enrollmentIds = Array.from(
      new Set(rawAssignments.map((a) => a.enrollment_id).filter(Boolean))
    );

    const { data: enrollmentsData } = await supabase
      .from("enrollments")
      .select("id, student_id, course_id")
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
              .select("id, full_name")
              .in("id", studentIds)
          : Promise.resolve({ data: [] as never[] }),
        courseIds.length > 0
          ? supabase.from("courses").select("id, title").in("id", courseIds)
          : Promise.resolve({ data: [] as never[] }),
        supabase
          .from("one_on_one_sessions")
          .select("id, assignment_id, scheduled_at, meeting_link, agenda_notes, status")
          .eq("tutor_id", session.user.id)
          .order("scheduled_at", { ascending: false }),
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

    const hydrated: AssignmentItem[] = rawAssignments.map((a) => {
      const enr = enrollmentMap.get(a.enrollment_id);
      const prof = enr?.student_id ? profileMap.get(enr.student_id) : null;
      const crs = enr?.course_id ? courseMap.get(enr.course_id) : null;

      return {
        id: a.id,
        enrollment_id: a.enrollment_id,
        tutor_id: a.tutor_id,
        notes: a.notes,
        assigned_at: a.assigned_at,
        student_id: enr?.student_id || null,
        student_name: prof?.full_name || `Student #${a.enrollment_id}`,
        course_title: crs?.title || `Course #${enr?.course_id ?? "—"}`,
      };
    });

    setAssignments(hydrated);
    setSessions((sessionsData || []) as SessionItem[]);
    setLoading(false);
  }

  useLoadOnMount(loadOneToOne);

  function startEditNotes(item: AssignmentItem) {
    setEditingAssignment(item);
    setNotesDraft(item.notes || "");
  }

  async function handleSaveNotes(e: React.FormEvent) {
    e.preventDefault();
    if (!editingAssignment) return;

    setSavingNotes(true);
    try {
      const { error } = await supabase
        .from("one_on_one_assignments")
        .update({ notes: notesDraft.trim() || null })
        .eq("id", editingAssignment.id);

      if (error) throw error;

      toast.success("Assignment notes updated.");
      setEditingAssignment(null);
      await loadOneToOne();
    } catch (err) {
      console.error(err);
      toast.error(errorMessage(err, "Failed to update notes."));
    } finally {
      setSavingNotes(false);
    }
  }

  function startBooking(item: AssignmentItem) {
    const tomorrow = new Date(Date.now() + 86400000)
      .toISOString()
      .slice(0, 10);
    setBookingAssignment(item);
    setSessionDate(tomorrow);
    setSessionTime("11:00");
    setMeetingUrl("");
    setAgenda("");
  }

  async function handleBookSession(e: React.FormEvent) {
    e.preventDefault();
    if (!bookingAssignment || !tutorId || !bookingAssignment.student_id) {
      toast.error("We couldn't find this student's details. Refresh the page and try again.");
      return;
    }

    setBookingBusy(true);
    try {
      const isoTime = new Date(`${sessionDate}T${sessionTime}:00+01:00`).toISOString(); // Nigeria time
      const { error } = await supabase.from("one_on_one_sessions").insert({
        assignment_id: bookingAssignment.id,
        tutor_id: tutorId,
        student_id: bookingAssignment.student_id,
        scheduled_at: isoTime,
        meeting_link: meetingUrl.trim() || null,
        agenda_notes: agenda.trim() || null,
        status: "scheduled",
      });

      if (error) throw error;

      toast.success("1-to-1 session scheduled.");
      setBookingAssignment(null);
      await loadOneToOne();
    } catch (err) {
      console.error(err);
      toast.error(errorMessage(err, "Failed to schedule session."));
    } finally {
      setBookingBusy(false);
    }
  }

  async function handleCompleteSession(sessionId: number) {
    try {
      const { error } = await supabase
        .from("one_on_one_sessions")
        .update({ status: "completed" })
        .eq("id", sessionId);

      if (error) throw error;

      toast.success("Session marked as completed.");
      await loadOneToOne();
    } catch (err) {
      console.error(err);
      toast.error(errorMessage(err, "Could not update session status."));
    }
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="tutor" />

      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 pt-16 lg:pt-10 max-w-full overflow-x-hidden space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#512d7c]">
            1-to-1 Sessions
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Manage your assigned 1-to-1 students, update mentorship notes,
            and schedule or complete live sessions.
          </p>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-sm text-gray-600">
            Loading 1-to-1 assignments and sessions...
          </div>
        ) : assignments.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <p className="text-sm font-medium text-gray-800 mb-1">
              You don’t have any one-to-one assignments yet.
            </p>
            <p className="text-xs text-gray-500">
              Once a student selects you or an admin assigns a student to you,
              they will appear here.
            </p>
          </div>
        ) : (
          <>
            {/* Assignments Table / Cards */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-[#512d7c]">
                        Student
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-[#512d7c]">
                        Course
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-[#512d7c]">
                        Notes
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-[#512d7c]">
                        Assigned
                      </th>
                      <th className="px-4 py-3 text-right font-semibold text-[#512d7c]">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {assignments.map((item) => (
                      <tr
                        key={item.id}
                        className="border-t last:border-b-0 hover:bg-gray-50"
                      >
                        <td className="px-4 py-3 font-semibold text-gray-900 whitespace-nowrap">
                          {item.student_name}
                        </td>
                        <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                          {item.course_title}
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-700 max-w-xs">
                          {item.notes || "—"}
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">
                          {item.assigned_at
                            ? new Date(item.assigned_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" })
                            : "—"}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                          <button
                            type="button"
                            onClick={() => startEditNotes(item)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-100 cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Notes</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => startBooking(item)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#f2b42c] text-black text-xs font-semibold hover:bg-[#e0a51a] cursor-pointer"
                          >
                            <CalendarPlus className="w-3.5 h-3.5" />
                            <span>Book Session</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Scheduled Sessions List */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
              <h2 className="text-lg font-bold text-[#512d7c]">
                Scheduled 1-to-1 Sessions
              </h2>

              {sessions.length === 0 ? (
                <p className="text-xs text-gray-500">
                  No 1-to-1 sessions scheduled yet. Click &ldquo;Book
                  Session&rdquo; on an assignment above to schedule one.
                </p>
              ) : (
                <div className="space-y-3">
                  {sessions.map((sess) => {
                    const parent = assignments.find(
                      (a) => a.id === sess.assignment_id
                    );
                    return (
                      <div
                        key={sess.id}
                        className="p-4 rounded-xl border border-gray-100 bg-gray-50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-sm text-gray-900">
                              {parent?.student_name || "Assigned Student"}
                            </span>
                            <span className="text-xs text-gray-500">
                              • {parent?.course_title || ""}
                            </span>
                            <span
                              className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                                sess.status === "completed"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-purple-100 text-[#512d7c]"
                              }`}
                            >
                                                            <span className="capitalize">{sess.status}</span>
                            </span>
                          </div>
                          <p className="text-xs text-gray-700 font-medium">
                            {new Date(sess.scheduled_at).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" })}
                          </p>
                          {sess.agenda_notes && (
                            <p className="text-xs text-gray-600">
                              {sess.agenda_notes}
                            </p>
                          )}
                          {sess.meeting_link && (
                            <a
                              href={sess.meeting_link}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-block text-xs font-semibold text-[#512d7c] underline"
                            >
                              Join Meeting Link
                            </a>
                          )}
                        </div>

                        {sess.status !== "completed" && (
                          <button
                            type="button"
                            onClick={() => handleCompleteSession(sess.id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#512d7c] text-white text-xs font-semibold hover:bg-[#3f2361] shrink-0 cursor-pointer"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Mark Completed</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {/* Edit Assignment Notes Modal */}
        {editingAssignment && (
          <div
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={() => setEditingAssignment(null)}
          >
            <form
              onSubmit={handleSaveNotes}
              className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b pb-3">
                <h3 className="text-base font-bold text-[#512d7c]">
                  Edit Notes — {editingAssignment.student_name}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingAssignment(null)}
                  className="p-1 rounded-lg hover:bg-gray-100 cursor-pointer"
                >
                  <X className="w-4 h-4 text-gray-600" />
                </button>
              </div>

              <textarea
                aria-label="Mentorship notes"
                rows={4}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Add mentorship notes for this student..."
                className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl"
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingAssignment(null)}
                  className="px-4 py-2 rounded-xl border text-xs font-semibold text-gray-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingNotes}
                  className="px-4 py-2 rounded-xl bg-[#512d7c] text-white text-xs font-semibold cursor-pointer"
                >
                  {savingNotes ? "Saving..." : "Save Notes"}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Book 1-to-1 Session Modal */}
        {bookingAssignment && (
          <div
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={() => setBookingAssignment(null)}
          >
            <form
              onSubmit={handleBookSession}
              className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b pb-3">
                <h3 className="text-base font-bold text-[#512d7c]">
                  Book Session — {bookingAssignment.student_name}
                </h3>
                <button
                  type="button"
                  onClick={() => setBookingAssignment(null)}
                  className="p-1 rounded-lg hover:bg-gray-100 cursor-pointer"
                >
                  <X className="w-4 h-4 text-gray-600" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label htmlFor="onetoone-page-f1" className="block font-semibold text-gray-700 mb-1">
                    Date
                  </label>
                  <input id="onetoone-page-f1"
                    type="date"
                    required
                    value={sessionDate}
                    onChange={(e) => setSessionDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl"
                  />
                </div>
                <div>
                  <label htmlFor="onetoone-page-f2" className="block font-semibold text-gray-700 mb-1">
                    Time (Nigeria time)
                  </label>
                  <input id="onetoone-page-f2"
                    type="time"
                    required
                    value={sessionTime}
                    onChange={(e) => setSessionTime(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="text-xs">
                <label htmlFor="onetoone-page-f3" className="block font-semibold text-gray-700 mb-1">
                  Meeting URL (Optional)
                </label>
                <input id="onetoone-page-f3"
                  type="url"
                  value={meetingUrl}
                  onChange={(e) => setMeetingUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl"
                />
              </div>

              <div className="text-xs">
                <label htmlFor="onetoone-page-f4" className="block font-semibold text-gray-700 mb-1">
                  Agenda
                </label>
                <textarea id="onetoone-page-f4"
                  rows={3}
                  value={agenda}
                  onChange={(e) => setAgenda(e.target.value)}
                  placeholder="Session focus or discussion points..."
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBookingAssignment(null)}
                  className="px-4 py-2 rounded-xl border text-xs font-semibold text-gray-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={bookingBusy}
                  className="px-4 py-2 rounded-xl bg-[#f2b42c] text-black text-xs font-semibold cursor-pointer"
                >
                  {bookingBusy ? "Booking..." : "Confirm Session"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}