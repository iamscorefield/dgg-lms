"use client";

import { useState } from "react";
import { useLoadOnMount } from "@/lib/use-load";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { createBrowser } from "@/lib/supabase-client";
import toast from "react-hot-toast";
import { Users, Calendar, PlusCircle, MessageSquare } from "lucide-react";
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

export default function TutorPeerSessionsPage() {
  const router = useRouter();
  const supabase = createBrowser();

  const [loading, setLoading] = useState(true);
  const [tutorId, setTutorId] = useState<string | null>(null);
  const [tutorsById, setTutorsById] = useState<Record<string, string>>({});
  const [studentsById, setStudentsById] = useState<Record<string, string>>({});
  const [sessions, setSessions] = useState<PeerSessionRow[]>([]);
  const [submissions, setSubmissions] = useState<PeerSubmissionRow[]>([]);

  const [title, setTitle] = useState("");
  const [prepPrompt, setPrepPrompt] = useState("");
  const [peerRubric, setPeerRubric] = useState("");
  const [sessionDate, setSessionDate] = useState("");
  const [sessionTime, setSessionTime] = useState("16:00");
  const [meetingLink, setMeetingLink] = useState("");
  const [creating, setCreating] = useState(false);

  async function loadPeerSessions() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.replace("/login");
      return;
    }

    setTutorId(session.user.id);

    const [
      { data: sessionsData, error: sessErr },
      { data: subsData },
      { data: profilesData },
    ] = await Promise.all([
      supabase
        .from("peer_assessment_sessions")
        .select(
          "id, created_by_tutor_id, title, prep_prompt, peer_rubric, session_at, meeting_link, created_at"
        )
        .order("created_at", { ascending: false }),
      supabase
        .from("peer_assessment_submissions")
        .select(
          "id, session_id, student_id, prep_summary, peer_feedback, created_at"
        )
        .order("created_at", { ascending: false }),
      supabase.from("profile_cards").select("id, full_name, role"),
    ]);

    if (sessErr) {
      console.error(sessErr);
      toast.error("Could not load peer assessment sessions.");
    }

    const nextTutors: Record<string, string> = {};
    const nextStudents: Record<string, string> = {};
    (profilesData || []).forEach((p) => {
      if (!p?.id) return;
      const label = p.full_name || "Member";
      if (p.role === "tutor" || p.role === "pending_tutor") {
        nextTutors[p.id] = label;
      } else {
        nextStudents[p.id] = label;
      }
    });

    setTutorsById(nextTutors);
    setStudentsById(nextStudents);
    setSessions((sessionsData || []) as PeerSessionRow[]);
    setSubmissions((subsData || []) as PeerSubmissionRow[]);
    setLoading(false);
  }

  useLoadOnMount(loadPeerSessions);

  async function handleCreateSession(e: React.FormEvent) {
    e.preventDefault();
    if (!tutorId) return;
    if (!title.trim() || !prepPrompt.trim()) {
      toast.error("Please add a session title and preparation prompt.");
      return;
    }

    setCreating(true);
    try {
      const scheduledIso = sessionDate
        ? new Date(`${sessionDate}T${sessionTime || "16:00"}:00+01:00`).toISOString() // Nigeria time
        : null;

      const { error } = await supabase.from("peer_assessment_sessions").insert({
        created_by_tutor_id: tutorId,
        title: title.trim(),
        prep_prompt: prepPrompt.trim(),
        peer_rubric: peerRubric.trim() || null,
        session_at: scheduledIso,
        meeting_link: meetingLink.trim() || null,
      });

      if (error) throw error;

      toast.success(
        "Peer assessment & live prep session created for tutors and students."
      );
      setTitle("");
      setPrepPrompt("");
      setPeerRubric("");
      setSessionDate("");
      setMeetingLink("");
      await loadPeerSessions();
    } catch (err) {
      console.error(err);
      toast.error(errorMessage(err, "Failed to create peer session."));
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="tutor" />

      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 pt-16 lg:pt-10 max-w-full overflow-x-hidden space-y-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#f2b42c] mb-1">
            Collaborative Prep &amp; Peer Assessment
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#512d7c]">
            Peer Assessment &amp; Live Prep Sessions
          </h1>
          <p className="text-sm text-gray-600 mt-1 max-w-2xl">
            Create peer assessment &amp; pre-session preparation prompts so all
            assigned tutors and students can see them, peer-learn together, and
            prepare before the live session.
          </p>
        </div>

        {/* Create Session Form */}
        <form
          onSubmit={handleCreateSession}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4"
        >
          <div className="flex items-center gap-2 text-[#512d7c] font-bold text-base">
            <PlusCircle className="w-4 h-4 text-[#f2b42c]" />
            <span>Create New Peer Assessment &amp; Prep Session</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="md:col-span-2">
              <label htmlFor="peersessions-page-f1" className="block font-semibold text-gray-700 mb-1">
                Session / Assessment Topic
              </label>
              <input id="peersessions-page-f1"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Week 3 Peer Code & Case Review Before Live Session"
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm text-black"
              />
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                Live Session Date &amp; Time, Nigeria time (Optional)
              </label>
              <div className="flex gap-2">
                <input
                  aria-label="Live session date"
                  type="date"
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                  className="w-full px-2.5 py-2 border border-gray-300 rounded-xl text-xs text-black"
                />
                <input
                  aria-label="Live session time"
                  type="time"
                  value={sessionTime}
                  onChange={(e) => setSessionTime(e.target.value)}
                  className="px-2.5 py-2 border border-gray-300 rounded-xl text-xs text-black"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label htmlFor="peersessions-page-f2" className="block font-semibold text-gray-700 mb-1">
                Pre-Session Prep &amp; Peer Learning Prompt
              </label>
              <textarea id="peersessions-page-f2"
                rows={3}
                required
                value={prepPrompt}
                onChange={(e) => setPrepPrompt(e.target.value)}
                placeholder="What should students prepare, share, or review with peers before the live session?"
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm text-black"
              />
            </div>

            <div className="space-y-3">
              <div>
                <label htmlFor="peersessions-page-f3" className="block font-semibold text-gray-700 mb-1">
                  Peer Assessment Checklist / Rubric (Optional)
                </label>
                <input id="peersessions-page-f3"
                  type="text"
                  value={peerRubric}
                  onChange={(e) => setPeerRubric(e.target.value)}
                  placeholder="e.g. Clarity, practical steps, answered questions"
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-sm text-black"
                />
              </div>

              <div>
                <label htmlFor="peersessions-page-f4" className="block font-semibold text-gray-700 mb-1">
                  Live Session Link (Optional)
                </label>
                <input id="peersessions-page-f4"
                  type="url"
                  value={meetingLink}
                  onChange={(e) => setMeetingLink(e.target.value)}
                  placeholder="https://meet.google.com/..."
                  className="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-sm text-black"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={creating}
              className="px-6 py-2.5 rounded-full bg-[#512d7c] text-white text-xs sm:text-sm font-semibold hover:bg-[#3f2361] disabled:opacity-50 transition cursor-pointer"
            >
              {creating ? "Publishing..." : "Publish Peer Session"}
            </button>
          </div>
        </form>

        {/* Active Sessions & Student Peer Prep */}
        {loading ? (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-sm text-gray-600">
            Loading peer assessment sessions...
          </div>
        ) : sessions.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-sm text-gray-600">
            No peer assessment sessions created yet. Create one above so
            tutors and students can prepare together.
          </div>
        ) : (
          <div className="space-y-5">
            {sessions.map((sess) => {
              const creatorName =
                tutorsById[sess.created_by_tutor_id] || "Tutor";
              const sessionSubs = submissions.filter(
                (sub) => sub.session_id === sess.id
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
                        Created by {creatorName}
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
                      <strong>Peer Assessment Criteria:</strong>{" "}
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
                      Open Live Session Link →
                    </a>
                  )}

                  <div className="pt-2 space-y-2">
                    <p className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-[#f2b42c]" />
                      <span>
                        Student Peer Prep Submissions ({sessionSubs.length})
                      </span>
                    </p>

                    {sessionSubs.length === 0 ? (
                      <p className="text-xs text-gray-500">
                        No student peer submissions yet.
                      </p>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {sessionSubs.map((sub) => (
                          <div
                            key={sub.id}
                            className="p-3.5 rounded-xl bg-gray-50 border border-gray-100 text-xs space-y-1"
                          >
                            <p className="font-bold text-gray-900">
                              {studentsById[sub.student_id] || "Student"}
                            </p>
                            <p className="text-gray-700">{sub.prep_summary}</p>
                            {sub.peer_feedback && (
                              <p className="text-[#512d7c] font-medium">
                                Peer note: {sub.peer_feedback}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}