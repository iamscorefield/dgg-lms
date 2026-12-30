"use client";

import { useState } from "react";
import { useLoadOnMount } from "@/lib/use-load";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { createBrowser } from "@/lib/supabase-client";
import toast from "react-hot-toast";
import {
  MessageSquarePlus,
  Pin,
  Trash2,
  MessageSquare,
} from "lucide-react";
import { errorMessage } from "@/lib/errors";

type TopicRow = {
  id: number;
  created_by: string;
  title: string;
  description: string | null;
  is_pinned: boolean;
  created_at: string;
};

type CommentRow = {
  id: number;
  topic_id: number;
  author_id: string;
  tutor_id: string | null;
  tagged_student_id: string | null;
  body: string;
  created_at: string;
};

export default function AdminCommunityPage() {
  const router = useRouter();
  const supabase = createBrowser();

  const [loading, setLoading] = useState(true);
  const [adminId, setAdminId] = useState<string | null>(null);
  const [topics, setTopics] = useState<TopicRow[]>([]);
  const [comments, setComments] = useState<CommentRow[]>([]);
  const [namesById, setNamesById] = useState<Record<string, string>>({});

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isPinned, setIsPinned] = useState(false);
  const [creating, setCreating] = useState(false);

  async function loadAdminCommunity() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.replace("/login");
      return;
    }

    const { data: me } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", session.user.id)
      .maybeSingle();

    if (me?.role !== "admin") {
      router.replace("/dashboard");
      return;
    }

    setAdminId(session.user.id);

    const [
      { data: topicsData, error: topicsErr },
      { data: commentsData },
      { data: profilesData },
    ] = await Promise.all([
      supabase
        .from("community_topics")
        .select("id, created_by, title, description, is_pinned, created_at")
        .order("is_pinned", { ascending: false })
        .order("created_at", { ascending: false }),
      supabase
        .from("community_comments")
        .select(
          "id, topic_id, author_id, tutor_id, tagged_student_id, body, created_at"
        )
        .order("created_at", { ascending: false })
        .limit(100),
      supabase.from("profiles").select("id, full_name"),
    ]);

    if (topicsErr) {
      console.error(topicsErr);
      toast.error("Could not load community topics.");
    }

    const lookup: Record<string, string> = {};
    (profilesData || []).forEach((p) => {
      if (p?.id) lookup[p.id] = p.full_name || "Member";
    });

    setNamesById(lookup);
    setTopics((topicsData || []) as TopicRow[]);
    setComments((commentsData || []) as CommentRow[]);
    setLoading(false);
  }

  useLoadOnMount(loadAdminCommunity);

  async function handleCreateTopic(e: React.FormEvent) {
    e.preventDefault();
    if (!adminId) return;
    if (!title.trim()) {
      toast.error("Please enter a topic title.");
      return;
    }

    setCreating(true);
    try {
      const { error } = await supabase.from("community_topics").insert({
        created_by: adminId,
        title: title.trim(),
        description: description.trim() || null,
        is_pinned: isPinned,
      });

      if (error) throw error;

      toast.success("Discussion topic published to all tutor groups.");
      setTitle("");
      setDescription("");
      setIsPinned(false);
      await loadAdminCommunity();
    } catch (err) {
      console.error(err);
      toast.error(errorMessage(err, "Could not create topic."));
    } finally {
      setCreating(false);
    }
  }

  async function handleTogglePin(topic: TopicRow) {
    try {
      const { error } = await supabase
        .from("community_topics")
        .update({ is_pinned: !topic.is_pinned })
        .eq("id", topic.id);

      if (error) throw error;
      toast.success(topic.is_pinned ? "Topic unpinned." : "Topic pinned.");
      await loadAdminCommunity();
    } catch (err) {
      console.error(err);
      toast.error(errorMessage(err, "Could not update pin state."));
    }
  }

  async function handleDeleteTopic(topicId: number) {
    try {
      const { error } = await supabase
        .from("community_topics")
        .delete()
        .eq("id", topicId);

      if (error) throw error;
      toast.success("Topic deleted.");
      await loadAdminCommunity();
    } catch (err) {
      console.error(err);
      toast.error(errorMessage(err, "Could not delete topic."));
    }
  }

  async function handleDeleteComment(commentId: number) {
    try {
      const { error } = await supabase
        .from("community_comments")
        .delete()
        .eq("id", commentId);

      if (error) throw error;
      toast.success("Comment removed.");
      await loadAdminCommunity();
    } catch (err) {
      console.error(err);
      toast.error(errorMessage(err, "Could not delete comment."));
    }
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="admin" />

      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 pt-16 lg:pt-10 max-w-full overflow-x-hidden space-y-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#f2b42c] mb-1">
            Platform Forum Governance
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#512d7c]">
            Community Topics &amp; Moderation
          </h1>
          <p className="text-sm text-gray-600 mt-1 max-w-2xl">
            Create and pin discussion topics for tutor groups, and moderate
            peer comments across DGG Academy.
          </p>
        </div>

        <form
          onSubmit={handleCreateTopic}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4"
        >
          <div className="flex items-center gap-2 text-base font-bold text-[#512d7c]">
            <MessageSquarePlus className="w-4 h-4 text-[#f2b42c]" />
            <span>Create New Discussion Topic</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label htmlFor="community-page-f1" className="block font-semibold text-gray-700 mb-1">
                Topic Title
              </label>
              <input id="community-page-f1"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Weekly Project Wins & Peer Feedback"
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm text-black"
              />
            </div>

            <div>
              <label htmlFor="community-page-f2" className="block font-semibold text-gray-700 mb-1">
                Description / Prompt (Optional)
              </label>
              <input id="community-page-f2"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Guide students and tutors on what to discuss here..."
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm text-black"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
                className="rounded border-gray-300"
              />
              <span>
                Pin this topic to the top of student &amp; tutor dropdowns
              </span>
            </label>

            <button
              type="submit"
              disabled={creating}
              className="px-6 py-2.5 rounded-full bg-[#512d7c] text-white text-xs sm:text-sm font-semibold hover:bg-[#3f2361] disabled:opacity-50 cursor-pointer"
            >
              {creating ? "Publishing..." : "Publish Topic"}
            </button>
          </div>
        </form>

        {loading ? (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-sm text-gray-600">
            Loading topics and comments...
          </div>
        ) : (
          <div className="space-y-5">
            {topics.map((topic) => {
              const topicComments = comments.filter(
                (c) => c.topic_id === topic.id
              );

              return (
                <div
                  key={topic.id}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 border-b border-gray-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg font-bold text-[#512d7c]">
                          {topic.title}
                        </h2>
                        {topic.is_pinned && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                            Pinned
                          </span>
                        )}
                      </div>
                      {topic.description && (
                        <p className="text-xs text-gray-600 mt-1">
                          {topic.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleTogglePin(topic)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
                      >
                        <Pin className="w-3.5 h-3.5 text-[#512d7c]" />
                        <span>{topic.is_pinned ? "Unpin" : "Pin"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTopic(topic.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-[#f2b42c]" />
                      <span>Recent Comments ({topicComments.length})</span>
                    </p>

                    {topicComments.length === 0 ? (
                      <p className="text-xs text-gray-500">
                        No comments posted under this topic yet.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {topicComments.map((c) => (
                          <div
                            key={c.id}
                            className="p-3 rounded-xl bg-gray-50 border border-gray-100 flex items-start justify-between gap-3 text-xs"
                          >
                            <div className="space-y-0.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-bold text-[#512d7c]">
                                  {namesById[c.author_id] || "Member"}
                                </span>
                                {c.tagged_student_id && (
                                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-semibold">
                                    tagged @
                                    {namesById[c.tagged_student_id] || "Peer"}
                                  </span>
                                )}
                                <span className="text-[11px] text-gray-400">
                                  {new Date(c.created_at).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" })}
                                </span>
                              </div>
                              <p className="text-gray-800">{c.body}</p>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleDeleteComment(c.id)}
                              title="Remove comment"
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-100 shrink-0 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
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