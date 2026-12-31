"use client";

import { useState } from "react";
import { useLoadOnMount } from "@/lib/use-load";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import ChatPopup from "@/components/ChatPopup";
import { createBrowser } from "@/lib/supabase-client";
import toast from "react-hot-toast";
import {
  Users,
  Search,
  GraduationCap,
  AtSign,
  MessageSquare,
  Send,
  X,
} from "lucide-react";
import { errorMessage } from "@/lib/errors";

type PeerMember = {
  id: string;
  full_name: string;
  discipline: string | null;
  school_institution: string | null;
  course_title: string;
  isSelf: boolean;
};

type DiscussionTopic = {
  id: number;
  title: string;
  description: string | null;
  is_pinned: boolean;
};

type DiscussionComment = {
  id: number;
  topic_id: number;
  author_id: string;
  tagged_student_id: string | null;
  body: string;
  created_at: string;
};

export default function StudentPeersCommunityPage() {
  const router = useRouter();
  const supabase = createBrowser();

  const [loading, setLoading] = useState(true);
  const [studentId, setStudentId] = useState<string | null>(null);
  const [primaryTutorId, setPrimaryTutorId] = useState<string | null>(null);
  const [assignedTutorNames, setAssignedTutorNames] = useState<string[]>([]);
  const [peers, setPeers] = useState<PeerMember[]>([]);
  const [namesById, setNamesById] = useState<Record<string, string>>({});

  const [topics, setTopics] = useState<DiscussionTopic[]>([]);
  const [comments, setComments] = useState<DiscussionComment[]>([]);
  const [selectedTopicId, setSelectedTopicId] = useState<number | null>(null);
  const [taggedPeer, setTaggedPeer] = useState<PeerMember | null>(null);
  const [commentBody, setCommentBody] = useState("");
  const [posting, setPosting] = useState(false);
  const [search, setSearch] = useState("");

  async function loadPeerCommunity() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.replace("/login");
      return;
    }

    const uid = session.user.id;
    setStudentId(uid);

    // 1. Get this student's enrollments -> assigned tutor(s)
    const { data: myEnrollments } = await supabase
      .from("enrollments")
      .select("id")
      .eq("student_id", uid);

    const myEnrollmentIds = (myEnrollments || []).map((e) => e.id);

    if (myEnrollmentIds.length === 0) {
      setPeers([]);
      setLoading(false);
      return;
    }

    const { data: myAssignments } = await supabase
      .from("one_on_one_assignments")
      .select("tutor_id")
      .in("enrollment_id", myEnrollmentIds);

    const tutorIds = Array.from(
      new Set((myAssignments || []).map((a) => a.tutor_id).filter(Boolean))
    ) as string[];

    if (tutorIds.length === 0) {
      setPeers([]);
      setLoading(false);
      return;
    }

    setPrimaryTutorId(tutorIds[0]);

    // 2. Peers assigned to those same tutor(s).
    // get_my_peer_group() returns only ids, so peers' payment data stays private.
    const { data: peerGroup } = await supabase.rpc("get_my_peer_group");
    const groupEnrollments = ((peerGroup || []) as {
      student_id: string;
      course_id: number;
      tutor_id: string;
    }[]).filter((row) => tutorIds.includes(row.tutor_id));

    const groupStudentIds = Array.from(
      new Set(
        (groupEnrollments || []).map((e) => e.student_id).filter(Boolean)
      )
    ) as string[];

    const courseIds = Array.from(
      new Set(
        (groupEnrollments || []).map((e) => e.course_id).filter(Boolean)
      )
    );

    const profileIds = Array.from(new Set([...tutorIds, ...groupStudentIds]));

    const [
      { data: profilesData },
      { data: coursesData },
      { data: topicsData },
      { data: commentsData },
    ] = await Promise.all([
      profileIds.length > 0
        ? supabase
            .from("profile_cards")
            .select("id, full_name, role, discipline, school_institution")
            .in("id", profileIds)
        : Promise.resolve({ data: [] as never[] }),
      courseIds.length > 0
        ? supabase.from("courses").select("id, title").in("id", courseIds)
        : Promise.resolve({ data: [] as never[] }),
      supabase
        .from("community_topics")
        .select("id, title, description, is_pinned")
        .order("is_pinned", { ascending: false })
        .order("created_at", { ascending: false }),
      supabase
        .from("community_comments")
        .select("id, topic_id, author_id, tagged_student_id, body, created_at")
        .in("tutor_id", tutorIds)
        .order("created_at", { ascending: true }),
    ]);

    const courseById: Record<number, string> = {};
    (coursesData || []).forEach((c) => {
      courseById[c.id] = c.title;
    });

    const courseByStudentId: Record<string, string> = {};
    (groupEnrollments || []).forEach((e) => {
      if (e.student_id && e.course_id && courseById[e.course_id]) {
        courseByStudentId[e.student_id] = courseById[e.course_id];
      }
    });

    const lookupNames: Record<string, string> = {};
    const tNames: string[] = [];
    const peerList: PeerMember[] = [];

    (profilesData || []).forEach((p) => {
      if (!p.id) return;
            // Admin posts show as "Admin": the admin account's name is never shown to students.
      const safeName = p.role === "admin" ? "Admin" : p.full_name || "DGG Member";
      lookupNames[p.id] = safeName;

      if (tutorIds.includes(p.id)) {
        tNames.push(safeName);
      }

      if (groupStudentIds.includes(p.id) && p.role === "student") {
        peerList.push({
          id: p.id,
          full_name: safeName,
          discipline: p.discipline || null,
          school_institution: p.school_institution || null,
          course_title: courseByStudentId[p.id] || "Your course",
          isSelf: p.id === uid,
        });
      }
    });

    peerList.sort((a, b) => a.full_name.localeCompare(b.full_name));

    const loadedTopics = (topicsData || []) as DiscussionTopic[];
    setNamesById(lookupNames);
    setAssignedTutorNames(tNames);
    setPeers(peerList);
    setTopics(loadedTopics);
    setComments((commentsData || []) as DiscussionComment[]);

    if (loadedTopics.length > 0 && !selectedTopicId) {
      setSelectedTopicId(loadedTopics[0].id);
    }

    setLoading(false);
  }

  useLoadOnMount(loadPeerCommunity);

  function triggerTagDiscussion(peer: PeerMember) {
    setTaggedPeer(peer);
    const mention = `@${peer.full_name} `;
    setCommentBody((prev) =>
      prev.startsWith(mention) ? prev : `${mention}${prev}`
    );
    const el = document.getElementById("peer-discussion-composer");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  async function handlePostComment(e: React.FormEvent) {
    e.preventDefault();
    if (!studentId || !selectedTopicId) {
      toast.error("Please select a discussion topic first.");
      return;
    }

    const cleanBody = commentBody.trim();
    if (!cleanBody) {
      toast.error("Write a message or question before posting.");
      return;
    }

    setPosting(true);
    try {
      const { error } = await supabase.from("community_comments").insert({
        topic_id: selectedTopicId,
        author_id: studentId,
        tutor_id: primaryTutorId,
        tagged_student_id: taggedPeer ? taggedPeer.id : null,
        body: cleanBody,
      });

      if (error) throw error;

      toast.success("Comment posted to your tutor-group discussion.");
      setCommentBody("");
      setTaggedPeer(null);
      await loadPeerCommunity();
    } catch (err) {
      console.error(err);
      toast.error(errorMessage(err, "Could not post comment."));
    } finally {
      setPosting(false);
    }
  }

  const filteredPeers = peers.filter((peer) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      peer.full_name.toLowerCase().includes(q) ||
      peer.course_title.toLowerCase().includes(q) ||
      (peer.discipline || "").toLowerCase().includes(q)
    );
  });

  const activeTopic =
    topics.find((t) => t.id === selectedTopicId) || topics[0] || null;
  const activeTopicComments = activeTopic
    ? comments.filter((c) => c.topic_id === activeTopic.id)
    : [];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="student" />

      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 pt-16 lg:pt-10 max-w-full overflow-x-hidden space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#f2b42c] mb-1">
              Assigned Tutor Peer Group
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#512d7c]">
              My Tutor-Group Peers &amp; Discussions
            </h1>
            <p className="text-sm text-gray-600 mt-1 max-w-2xl">
              Only learners assigned under your same tutor appear here. Tag a
              peer into an ongoing discussion topic to collaborate—no phone
              numbers, emails, or private contact details are shown.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              aria-label="Search peers or courses"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search peer or course..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-gray-200 rounded-xl text-black focus:outline-none focus:ring-2 focus:ring-[#512d7c]"
            />
          </div>
        </div>

        {/* Assigned Tutor Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-gray-100 shadow-sm px-5 py-3.5 text-xs">
          <div className="inline-flex flex-wrap items-center gap-2 font-semibold text-[#512d7c]">
            <Users className="w-4 h-4 text-[#f2b42c]" />
            <span>
              {assignedTutorNames.length > 0
                ? `Tutor Group: ${assignedTutorNames.join(", ")} (${filteredPeers.length} peer${filteredPeers.length === 1 ? "" : "s"})`
                : "No tutor assigned yet"}
            </span>
          </div>
          <a
            href="/dashboard/student/peer-sessions"
            className="font-bold text-[#512d7c] hover:underline"
          >
            Go to Peer Prep Sessions →
          </a>
        </div>

        {/* Peers Grid (Only Assigned Tutor Group) */}
        {loading ? (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-sm text-gray-600">
            Loading peers assigned under your tutor...
          </div>
        ) : filteredPeers.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-sm text-gray-600">
            No peers assigned under your tutor yet. Once your admin links
            learners to your tutor, they will show up here.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredPeers.map((peer) => {
              const initials = peer.full_name
                .split(" ")
                .map((part) => part[0])
                .slice(0, 2)
                .join("")
                .toUpperCase();

              return (
                <div
                  key={peer.id}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="h-11 w-11 rounded-full bg-[#512d7c] text-[#f2b42c] font-bold flex items-center justify-center shrink-0">
                      {initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h2 className="text-sm sm:text-base font-bold text-gray-900 truncate">
                          {peer.full_name}
                        </h2>
                        {peer.isSelf && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 shrink-0">
                            You
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#512d7c] font-semibold line-clamp-2 mt-0.5">
                        {peer.course_title}
                      </p>
                      {peer.school_institution && (
                        <p className="text-[11px] text-gray-500 flex items-center gap-1 truncate mt-1">
                          <GraduationCap className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span className="truncate">
                            {peer.school_institution}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>

                  {!peer.isSelf && (
                    <button
                      type="button"
                      onClick={() => triggerTagDiscussion(peer)}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-purple-50 hover:bg-purple-100 text-[#512d7c] text-xs font-bold transition cursor-pointer"
                    >
                      <AtSign className="w-3.5 h-3.5 text-[#f2b42c]" />
                      <span>Tag in Ongoing Discussion</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Ongoing Topic Selection & Peer-Tagged Comment Thread */}
        {assignedTutorNames.length > 0 && (
          <div
            id="peer-discussion-composer"
            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-[#512d7c] flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-[#f2b42c]" />
                  <span>Ongoing Discussion Topics &amp; Peer Comments</span>
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Pick an ongoing topic below, tag a peer from your tutor group,
                  and post your comment.
                </p>
              </div>

              <div className="w-full sm:w-80">
                <label htmlFor="community-page-f1" className="block text-[11px] font-bold uppercase text-gray-600 mb-1">
                  Select Ongoing Topic
                </label>
                <select id="community-page-f1"
                  value={selectedTopicId ?? ""}
                  onChange={(e) => setSelectedTopicId(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-xs font-semibold text-black bg-white"
                >
                  {topics.length === 0 ? (
                    <option value="">No topics created yet</option>
                  ) : (
                    topics.map((topic) => (
                      <option key={topic.id} value={topic.id}>
                        {topic.title}
                      </option>
                    ))
                  )}
                </select>
              </div>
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

            {/* Comment Composer with Optional Peer Tag */}
            <form onSubmit={handlePostComment} className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-gray-700">Tag Peer:</span>
                <select
                  aria-label="Tag a peer"
                  value={taggedPeer?.id || ""}
                  onChange={(e) => {
                    const found =
                      peers.find((p) => p.id === e.target.value) || null;
                    setTaggedPeer(found);
                  }}
                  className="px-3 py-1.5 border border-gray-200 rounded-xl text-xs text-black bg-white"
                >
                  <option value="">No specific peer tagged</option>
                  {peers
                    .filter((p) => !p.isSelf)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        @{p.full_name}
                      </option>
                    ))}
                </select>

                {taggedPeer && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-950 font-semibold">
                    @{taggedPeer.full_name}
                    <button
                      type="button"
                      onClick={() => setTaggedPeer(null)}
                      aria-label={`Remove tag @${taggedPeer.full_name}`}
                      className="cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  aria-label="Your comment"
                  type="text"
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  placeholder="Write your comment or question for your tutor group..."
                  className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-sm text-black"
                />
                <button
                  type="submit"
                  disabled={posting || !activeTopic}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#512d7c] text-white text-xs sm:text-sm font-bold hover:bg-[#3f2361] disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{posting ? "Posting..." : "Comment"}</span>
                </button>
              </div>
            </form>

            {/* Comments Feed */}
            <div className="space-y-2.5 pt-2">
              {activeTopicComments.length === 0 ? (
                <p className="text-xs text-gray-500">
                  No comments on this topic in your tutor group yet. Start the
                  conversation above!
                </p>
              ) : (
                activeTopicComments.map((c) => {
                  const authorName = namesById[c.author_id] || "Peer";
                  const taggedName = c.tagged_student_id
                    ? namesById[c.tagged_student_id]
                    : null;

                  return (
                    <div
                      key={c.id}
                      className="p-3.5 rounded-xl bg-gray-50 border border-gray-100 text-xs space-y-1"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#512d7c]">
                            {authorName}
                          </span>
                          {taggedName && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-semibold">
                              tagged @{taggedName}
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