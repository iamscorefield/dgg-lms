"use client";

import { useState } from "react";
import { useLoadOnMount } from "@/lib/use-load";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import ChatPopup from "@/components/ChatPopup";
import { createBrowser } from "@/lib/supabase-client";
import toast from "react-hot-toast";
import { Users, Calendar, Send } from "lucide-react";
import { errorMessage } from "@/lib/errors";

type PeerSessionRow = {
  id: number;
  created_by_tutor_id: string;
  title: string;
  prep_prompt: string;
  peer_rubric: string | null;
  session_at: string | null;
  meeting_link: string | null;
  created_at: string;
};

type PeerSubmissionRow = {
  id: number;
  session_id: number;
  student_id: string;
  prep_summary: string;
  peer_feedback: string | null;
  created_at: string;
};

export default function StudentPeerSessionsPage() {
  const router = useRouter();
  const supabase = createBrowser();

  const [loading, setLoading] = useState(true);
  const [studentId, setStudentId] = useState<string | null>(null);
  const [hasAssignedTutor, setHasAssignedTutor] = useState(false);
  const [tutorsById, setTutorsById] = useState<Record<string, string>>({});
  const [studentsById, setStudentsById] = useState<Record<string, string>>({});
  const [sessions, setSessions] = useState<PeerSessionRow[]>([]);
  const [submissions, setSubmissions] = useState<PeerSubmissionRow[]>([]);

  const [draftBySession, setDraftBySession] = useState<Record<number, string>>(
    {}
  );
  const [feedbackBySession, setFeedbackBySession] = useState<
    Record<number, string>
  >({});
  const [submittingId, setSubmittingId] = useState<number | null>(null);

  async function loadData() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.replace("/login");
      return;
    }

    const uid = session.user.id;
    setStudentId(uid);

    // 1. Find this student's enrollments -> assigned tutor(s)
    const { data: myEnrollments } = await supabase
      .from("enrollments")
      .select("id")
      .eq("student_id", uid);

    const myEnrollmentIds = (myEnrollments || []).map((e) => e.id);

    if (myEnrollmentIds.length === 0) {
      setHasAssignedTutor(false);
      setSessions([]);
      setLoading(false);
      return;
    }

    const { data: myAssignments } = await supabase
      .from("one_on_one_assignments")
      .select("tutor_id")
      .in("enrollment_id", myEnrollmentIds);

    const assignedTutorIds = Array.from(
      new Set((myAssignments || []).map((a) => a.tutor_id).filter(Boolean))
    ) as string[];

    if (assignedTutorIds.length === 0) {
      setHasAssignedTutor(false);
      setSessions([]);
      setLoading(false);
      return;
    }

    setHasAssignedTutor(true);

    // 2. Find all peer students assigned to the same tutor(s).
    // get_my_peer_group() returns only ids, so peers' payment data stays private.
    const { data: peerGroup } = await supabase.rpc("get_my_peer_group");
    const groupEnrollments = ((peerGroup || []) as {
      student_id: string;
      tutor_id: string;
    }[]).filter((row) => assignedTutorIds.includes(row.tutor_id));

    const groupStudentIds = Array.from(
      new Set(
        (groupEnrollments || []).map((e) => e.student_id).filter(Boolean)
      )
    ) as string[];

    const profileIdsToFetch = Array.from(
      new Set([...assignedTutorIds, ...groupStudentIds, uid])
    );

    const [
      { data: sessionsData },
      { data: subsData },
      { data: profilesData },
    ] = await Promise.all([
      supabase
        .from("peer_assessment_sessions")
        .select(
          "id, created_by_tutor_id, title, prep_prompt, peer_rubric, session_at, meeting_link, created_at"
        )
        .in("created_by_tutor_id", assignedTutorIds)
        .order("created_at", { ascending: false }),
      groupStudentIds.length > 0
        ? supabase
            .from("peer_assessment_submissions")
            .select(
              "id, session_id, student_id, prep_summary, peer_feedback, created_at"
            )
            .in("student_id", groupStudentIds)
            .order("created_at", { ascending: false })
        : Promise.resolve({ data: [] as never[] }),
      profileIdsToFetch.length > 0
        ? supabase
            .from("profile_cards")
            .select("id, full_name, role")
            .in("id", profileIdsToFetch)
        : Promise.resolve({ data: [] as never[] }),
    ]);

    const nextTutors: Record<string, string> = {};
    const nextStudents: Record<string, string> = {};
    (profilesData || []).forEach((p) => {
      if (!p?.id) return;
      const name = p.full_name || "Learner";
      if (p.role === "tutor" || p.role === "pending_tutor") {
        nextTutors[p.id] = name;
      } else {
        nextStudents[p.id] = name;
      }
    });

    setTutorsById(nextTutors);
    setStudentsById(nextStudents);
    setSessions((sessionsData || []) as PeerSessionRow[]);
    setSubmissions((subsData || []) as PeerSubmissionRow[]);
    setLoading(false);
  }

  useLoadOnMount(loadData);

  async function handleSubmitPrep(e: React.FormEvent, sessionId: number) {
    e.preventDefault();
    if (!studentId) return;

    const summary = (draftBySession[sessionId] || "").trim();
    const feedback = (feedbackBySession[sessionId] || "").trim();

    if (!summary) {
      toast.error("Please enter your preparation notes before submitting.");
      return;
    }

    setSubmittingId(sessionId);
    try {
      const { error } = await supabase
        .from("peer_assessment_submissions")
        .insert({
          session_id: sessionId,
          student_id: studentId,
          prep_summary: summary,
          peer_feedback: feedback || null,
        });

      if (error) throw error;

      toast.success("Your peer prep note is now live for your tutor group.");
      setDraftBySession((prev) => ({ ...prev, [sessionId]: "" }));
      setFeedbackBySession((prev) => ({ ...prev, [sessionId]: "" }));
      await loadData();
    } catch (err) {
      console.error(err);
      toast.error(errorMessage(err, "Could not post peer prep."));
    } finally {
      setSubmittingId(null);
    }
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="student" />

      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 pt-16 lg:pt-10 max-w-full overflow-x-hidden space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#f2b42c] mb-1">
            Tutor-Group Peer Prep
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#512d7c]">
            Peer Assessment &amp; Prep Sessions
          </h1>
          <p className="text-sm text-gray-600 mt-1 max-w-2xl">
            Only sessions published by your assigned tutor appear here so you
            and your fellow tutor-group peers can prepare together before live
            sessions.
          </p>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-sm text-gray-600">
            Loading your tutor group&apos;s peer sessions...
          </div>
        ) : !hasAssignedTutor ? (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-sm text-gray-600">
            You have not been assigned to a tutor yet. Once an admin links you
            to a tutor, your tutor&apos;s peer prep sessions will appear here.
          </div>
        ) : sessions.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-sm text-gray-600">
            Your assigned tutor has not published any peer assessment or
            live-session prep prompts yet.
          </div>
        ) : (
          <div className="space-y-6">
            {sessions.map((sess) => {
              const tutorName =
                tutorsById[sess.created_by_tutor_id] || "Assigned Tutor";
              const entries = submissions.filter(
                (s) => s.session_id === sess.id
              );

              return (
                <div
                  key={sess.id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-gray-100 pb-3">
                    <div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-purple-50 text-[#512d7c] mb-1">
                        <Users className="w-3 h-3" />
                        Tutor: {tutorName}
                      </span>
                      <h2 className="text-lg font-bold text-[#512d7c]">
                        {sess.title}
                      </h2>
                    </div>

                    {sess.session_at && (
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl shrink-0">
                        <Calendar className="w-3.5 h-3.5 text-[#512d7c]" />
                        <span>{new Date(sess.session_at).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" })}</span>
                      </div>
                    )}
                  </div>

                  <p className="text-sm text-gray-800 whitespace-pre-line">
                    {sess.prep_prompt}
                  </p>

                  {sess.peer_rubric && (
                    <p className="text-xs text-gray-600 bg-gray-50 p-3 rounded-xl">
                      <strong>What Peers Are Checking:</strong>{" "}
                      {sess.peer_rubric}
                    </p>
                  )}

                  {sess.meeting_link && (
                    <a
                      href={sess.meeting_link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block text-xs font-bold text-[#512d7c] underline"
                    >
                      Join Live Session →
                    </a>
                  )}

                  {/* Peer Prep Feed (Assigned Tutor Group Only) */}
                  <div className="space-y-2.5 pt-1">
                    <p className="text-xs font-bold text-gray-800">
                      Tutor-Group Peer Prep Notes ({entries.length})
                    </p>
                    {entries.length === 0 ? (
                      <p className="text-xs text-gray-500">
                        Be the first in your tutor group to share prep notes for
                        this session.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {entries.map((entry) => (
                          <div
                            key={entry.id}
                            className="p-3.5 rounded-xl bg-purple-50/40 border border-purple-100 text-xs space-y-1"
                          >
                            <p className="font-bold text-[#512d7c]">
                              {studentsById[entry.student_id] || "Peer"}
                            </p>
                            <p className="text-gray-800">{entry.prep_summary}</p>
                            {entry.peer_feedback && (
                              <p className="text-gray-600">
                                <strong>Peer takeaway:</strong>{" "}
                                {entry.peer_feedback}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Submit Own Prep Form */}
                  <form
                    onSubmit={(e) => handleSubmitPrep(e, sess.id)}
                    className="pt-3 border-t border-gray-100 grid grid-cols-1 md:grid-cols-3 gap-3 items-end text-xs"
                  >
                    <div>
                      <label htmlFor={`peersessions-page-f1-${sess.id}`} className="block font-semibold text-gray-700 mb-1">
                        Your Prep / Summary
                      </label>
                      <input id={`peersessions-page-f1-${sess.id}`}
                        type="text"
                        value={draftBySession[sess.id] || ""}
                        onChange={(e) =>
                          setDraftBySession((prev) => ({
                            ...prev,
                            [sess.id]: e.target.value,
                          }))
                        }
                        placeholder="Share what you prepared or learned..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-xl text-black"
                      />
                    </div>

                    <div>
                      <label htmlFor={`peersessions-page-f2-${sess.id}`} className="block font-semibold text-gray-700 mb-1">
                        Peer Question / Reflection (Optional)
                      </label>
                      <input id={`peersessions-page-f2-${sess.id}`}
                        type="text"
                        value={feedbackBySession[sess.id] || ""}
                        onChange={(e) =>
                          setFeedbackBySession((prev) => ({
                            ...prev,
                            [sess.id]: e.target.value,
                          }))
                        }
                        placeholder="A question for peers or the live session..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-xl text-black"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submittingId === sess.id}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#512d7c] text-white font-semibold hover:bg-[#3f2361] disabled:opacity-50 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>
                        {submittingId === sess.id
                          ? "Posting..."
                          : "Post Prep Note"}
                      </span>
                    </button>
                  </form>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {studentId && (
        <ChatPopup
          currentUserId={studentId}
          role="student"
          courseId="GENERAL"
        />
      )}
    </div>
  );
}