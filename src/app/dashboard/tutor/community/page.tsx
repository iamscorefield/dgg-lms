"use client";

import { useState } from "react";
import { useLoadOnMount } from "@/lib/use-load";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { createBrowser } from "@/lib/supabase-client";
import toast from "react-hot-toast";
import { MessageSquare, Send, Users, AtSign, X } from "lucide-react";
import { errorMessage } from "@/lib/errors";

type TopicItem = {
  id: number;
  title: string;
  description: string | null;
  is_pinned: boolean;
};

type CommentItem = {
  id: number;
  topic_id: number;
  author_id: string;
  tutor_id: string | null;
  tagged_student_id: string | null;
  body: string;
  created_at: string;
};

type AssignedStudent = {
  id: string;
  full_name: string;
};

export default function TutorCommunityPage() {
  const router = useRouter();
  const supabase = createBrowser();

  const [loading, setLoading] = useState(true);
  const [tutorId, setTutorId] = useState<string | null>(null);
  const [assignedStudents, setAssignedStudents] = useState<AssignedStudent[]>(
    []
  );
  const [namesById, setNamesById] = useState<Record<string, string>>({});
  const [topics, setTopics] = useState<TopicItem[]>([]);
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [selectedTopicId, setSelectedTopicId] = useState<number | null>(null);
  const [taggedStudent, setTaggedStudent] = useState<AssignedStudent | null>(
    null
  );
  const [replyBody, setReplyBody] = useState("");
  const [posting, setPosting] = useState(false);

  async function loadTutorCommunity() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.replace("/login");
      return;
    }

    const uid = session.user.id;
    setTutorId(uid);

    // 1. Load students assigned to this tutor
    const { data: myAssignments } = await supabase
      .from("one_on_one_assignments")
      .select("enrollment_id")
      .eq("tutor_id", uid);

    const enrollmentIds = Array.from(
      new Set(
        (myAssignments || []).map((a) => a.enrollment_id).filter(Boolean)
      )
    );

    const { data: enrollmentsData } =
      enrollmentIds.length > 0
        ? await supabase
            .from("enrollments")
            .select("student_id")
            .in("id", enrollmentIds)
        : { data: [] as never[] };

    const studentIds = Array.from(
      new Set(
        (enrollmentsData || []).map((e) => e.student_id).filter(Boolean)
      )
    ) as string[];

    const profileIds = Array.from(new Set([uid, ...studentIds]));

    const [{ data: profilesData }, { data: topicsData }, { data: commentsData }] =
      await Promise.all([
        profileIds.length > 0
          ? supabase
              .from("profile_cards")
              .select("id, full_name, role")
              .in("id", profileIds)
          : Promise.resolve({ data: [] as never[] }),
        supabase
          .from("community_topics")
          .select("id, title, description, is_pinned")
          .order("is_pinned", { ascending: false })
          .order("created_at", { ascending: false }),
        supabase
          .from("community_comments")
          .select(
            "id, topic_id, author_id, tutor_id, tagged_student_id, body, created_at"
          )
          .eq("tutor_id", uid)
          .order("created_at", { ascending: true }),
      ]);

    const lookup: Record<string, string> = {};
    const studentsList: AssignedStudent[] = [];

    (profilesData || []).forEach((p) => {
      if (!p?.id) return;
            const label = p.role === "admin" ? "Admin" : p.full_name || "Member";
      lookup[p.id] = label;
      if (studentIds.includes(p.id)) {
        studentsList.push({ id: p.id, full_name: label });
      }
    });

    studentsList.sort((a, b) => a.full_name.localeCompare(b.full_name));

    const loadedTopics = (topicsData || []) as TopicItem[];
    setNamesById(lookup);
    setAssignedStudents(studentsList);
    setTopics(loadedTopics);
    setComments((commentsData || []) as CommentItem[]);

    if (loadedTopics.length > 0 && !selectedTopicId) {
      setSelectedTopicId(loadedTopics[0].id);
    }

    setLoading(false);
  }

  useLoadOnMount(loadTutorCommunity);

  async function handleTutorReply(e: React.FormEvent) {
    e.preventDefault();
    if (!tutorId || !selectedTopicId) {
      toast.error("Please select a discussion topic.");
      return;
    }

    const clean = replyBody.trim();
    if (!clean) {
      toast.error("Write a reply or guidance note first.");
      return;
    }

    setPosting(true);
    try {
      const { error } = await supabase.from("community_comments").insert({
        topic_id: selectedTopicId,
        author_id: tutorId,
        tutor_id: tutorId,
        tagged_student_id: taggedStudent ? taggedStudent.id : null,
        body: clean,
      });

      if (error) throw error;

      toast.success("Tutor guidance posted to your student group.");
      setReplyBody("");
      setTaggedStudent(null);
      await loadTutorCommunity();
    } catch (err) {
      console.error(err);
      toast.error(errorMessage(err, "Could not post reply."));
    } finally {
      setPosting(false);
    }
  }

  const activeTopic =
    topics.find((t) => t.id === selectedTopicId) || topics[0] || null;
  const activeComments = activeTopic
    ? comments.filter((c) => c.topic_id === activeTopic.id)
    : [];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="tutor" />

      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 pt-16 lg:pt-10 max-w-full overflow-x-hidden space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#f2b42c] mb-1">
            Your Students
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#512d7c]">
            Peer Group Forum &amp; Guidance
          </h1>
          <p className="text-sm text-gray-600 mt-1 max-w-2xl">
            Follow your students&apos; discussions, tag a student who is stuck to help them, and guide the conversation before live sessions.
          </p>
        </div>

        {/* Assigned Students Pill Bar */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold text-[#512d7c] mr-1">
            <Users className="w-4 h-4 text-[#f2b42c]" />
            <span>Your Assigned Group ({assignedStudents.length}):</span>
          </span>
          {assignedStudents.length === 0 ? (
            <span className="text-gray-500">No assigned students yet.</span>
          ) : (
            assignedStudents.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setTaggedStudent(st);
                  const prefix = `@${st.full_name} `;
                  setReplyBody((prev) =>
                    prev.startsWith(prefix) ? prev : `${prefix}${prev}`
                  );
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-50 hover:bg-purple-100 text-[#512d7c] font-semibold cursor-pointer"
              >
                <AtSign className="w-3 h-3 text-[#f2b42c]" />
                <span>{st.full_name}</span>
              </button>
            ))
          )}
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-sm text-gray-600">
            Loading group discussions...
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 pb-4">
              <h2 className="text-lg font-bold text-[#512d7c] flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#f2b42c]" />
                <span>Discussion Thread</span>
              </h2>

              <select
                aria-label="Discussion topic"
                value={selectedTopicId ?? ""}
                onChange={(e) => setSelectedTopicId(Number(e.target.value))}
                className="w-full sm:w-80 px-3 py-2 border border-gray-300 rounded-xl text-xs font-semibold text-black bg-white"
              >
                {topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>

            {activeTopic && (
              <div className="rounded-xl bg-purple-50/50 border border-purple-100 p-4 text-xs">
                <p className="font-bold text-[#512d7c] text-sm">
                  {activeTopic.title}
                </p>
                {activeTopic.description && (
                  <p className="text-gray-700 mt-1">{activeTopic.description}</p>
                )}
              </div>
            )}

            {/* Tutor Reply Composer */}
            <form onSubmit={handleTutorReply} className="space-y-2.5">
              {taggedStudent && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-100 text-amber-950 text-xs font-semibold">
                  <span>Tagging @{taggedStudent.full_name}</span>
                  <button
                    type="button"
                    onClick={() => setTaggedStudent(null)}
                    className="cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  aria-label="Your reply"
                  type="text"
                  value={replyBody}
                  onChange={(e) => setReplyBody(e.target.value)}
                  placeholder="Reply to your assigned students or highlight key prep tips..."
                  className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-sm text-black"
                />
                <button
                  type="submit"
                  disabled={posting || !activeTopic}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#512d7c] text-white text-xs sm:text-sm font-bold hover:bg-[#3f2361] disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{posting ? "Posting..." : "Post Reply"}</span>
                </button>
              </div>
            </form>

            {/* Thread Messages */}
            <div className="space-y-2.5 pt-2">
              {activeComments.length === 0 ? (
                <p className="text-xs text-gray-500">
                  No comments from your assigned group on this topic yet.
                </p>
              ) : (
                activeComments.map((c) => {
                  const isTutorAuthor = c.author_id === tutorId;
                  const authorLabel = isTutorAuthor
                    ? `${namesById[c.author_id] || "You"} (Tutor)`
                    : namesById[c.author_id] || "Student";
                  const taggedLabel = c.tagged_student_id
                    ? namesById[c.tagged_student_id]
                    : null;

                  return (
                    <div
                      key={c.id}
                      className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                        isTutorAuthor
                          ? "bg-purple-50/60 border-purple-200"
                          : "bg-gray-50 border-gray-100"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#512d7c]">
                            {authorLabel}
                          </span>
                          {taggedLabel && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-semibold">
                              tagged @{taggedLabel}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-gray-400">
                          {new Date(c.created_at).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" })}
                        </span>
                      </div>
                      <p className="text-gray-800 text-sm">{c.body}</p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}