"use client";

// Admin Messages: send notices, reminders and warnings to students, and read
// and answer their replies. Works like email: one conversation per student.
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Inbox, PenSquare, Search } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import { createBrowser } from "@/lib/supabase-client";
import { useLoadOnMount, useLoadWhen } from "@/lib/use-load";
import MailConversation, { KindBadge, when, type MailThread } from "@/components/mail/MailConversation";

type Audience = "ids" | "free_only" | "not_approved" | "all_active";

const AUDIENCE_LABEL: Record<Audience, string> = {
  free_only: "Active students with no paid course yet",
  not_approved: "Students waiting for approval",
  all_active: "All active students",
  ids: "Specific student(s): search and pick",
};

const TEMPLATES: { label: string; kind: "notice" | "reminder" | "warning"; subject: string; body: string }[] = [
  {
    label: "Reminder: enrol in a paid course",
    kind: "reminder",
    subject: "Ready for your next step?",
    body:
      "You've made a good start with our free courses. When you're ready to go further, our Prep package (4 courses, one payment, lifetime access) or an Advanced career track will take you to job-ready skills.\n\nOpen your dashboard to choose a course. If you have any questions, just reply to this message.",
  },
  {
    label: "Reminder: come back and continue",
    kind: "reminder",
    subject: "We miss you in class",
    body:
      "We noticed you haven't studied for a while. Pick up where you stopped: even 30 minutes a day keeps you moving. Use the Study Planner to set your hours.\n\nNeed help? Reply to this message.",
  },
  {
    label: "Warning: account rules",
    kind: "warning",
    subject: "Important: please read",
    body:
      "We've noticed activity on your account that goes against our Terms of Use. Please review them and reply to this message so we can resolve this together. Repeated issues may lead to your account being paused.",
  },
];

export default function AdminMessagesPage() {
  const supabase = createBrowser();
  const router = useRouter();
  const [threads, setThreads] = useState<MailThread[] | null>(null);
  const [filter, setFilter] = useState<"all" | "replies">("all");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);
  const [composing, setComposing] = useState(false);

  // composer
  const [audience, setAudience] = useState<Audience>("free_only");
  const [chosen, setChosen] = useState<string[]>([]);
  // Student picker (for "Specific student(s)")
  const [roster, setRoster] = useState<{ id: string; full_name: string | null; email: string | null; status: string | null }[] | null>(null);
  const [pickSearch, setPickSearch] = useState("");
  const [kind, setKind] = useState<"notice" | "reminder" | "warning">("reminder");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [emailToo, setEmailToo] = useState(true);
  const [count, setCount] = useState<number | null>(null);
  const [sending, setSending] = useState(false);

  async function loadThreads() {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) {
      router.replace("/login");
      return;
    }
    const { data, error } = await supabase
      .from("mail_threads")
      .select("id, student_id, kind, subject, student_unread, admin_unread, last_message_at, created_at")
      .order("last_message_at", { ascending: false })
      .limit(300);
    if (error) {
      toast.error("Couldn't load messages.");
      setThreads([]);
      return;
    }
    const ids = [...new Set((data ?? []).map((t) => t.student_id))];
    const people = new Map<string, { full_name: string | null; email: string | null }>();
    if (ids.length) {
      const { data: profs } = await supabase.from("profiles").select("id, full_name, email").in("id", ids);
      for (const p of profs ?? []) people.set(p.id, { full_name: p.full_name, email: p.email });
    }
    setThreads((data ?? []).map((t) => ({ ...t, student: people.get(t.student_id) ?? null })));
  }

  // ?to=selected (from Manage Students "Message selected") opens the composer.
  async function readQuery() {
    const to = new URLSearchParams(window.location.search).get("to");
    let ids: string[] = [];
    if (to === "selected") {
      try {
        const v: unknown = JSON.parse(sessionStorage.getItem("mail_to") || "[]");
        if (Array.isArray(v)) ids = v.filter((x): x is string => typeof x === "string").slice(0, 500);
      } catch {}
      sessionStorage.removeItem("mail_to");
    }
    if (ids.length) {
      setChosen(ids);
      setAudience("ids");
      setComposing(true);
    }
    await loadThreads();
  }
  useLoadOnMount(readQuery);

  async function loadRoster() {
    if (audience !== "ids" || roster !== null) return;
    const { data } = await supabase
      .from("profiles")
      .select("id, full_name, email, status")
      .eq("role", "student")
      .order("full_name", { ascending: true });
    setRoster(data ?? []);
  }
  useLoadWhen(loadRoster, `${audience}|${composing}`);

  async function previewCount() {
    if (!composing) return;
    const res = await fetch("/api/admin/mail", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ audience: { type: audience, ids: chosen }, preview: true }),
    });
    const b = (await res.json().catch(() => ({}))) as { count?: number };
    setCount(res.ok ? b.count ?? 0 : null);
  }
  useLoadWhen(previewCount, `${composing}|${audience}|${chosen.length}`);

  async function send() {
    setSending(true);
    try {
      const res = await fetch("/api/admin/mail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audience: { type: audience, ids: chosen }, kind, subject, body, email: emailToo }),
      });
      const b = (await res.json().catch(() => ({}))) as { error?: string; threads?: number; emailed?: number };
      if (!res.ok) throw new Error(b.error || "Couldn't send.");
      toast.success(`Sent to ${b.threads} student${b.threads === 1 ? "" : "s"}${emailToo ? ` (${b.emailed} emailed)` : ""}.`);
      setComposing(false);
      setSubject("");
      setBody("");
      setChosen([]);
      if (window.location.search) window.history.replaceState(null, "", window.location.pathname);
      await loadThreads();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't send.");
    } finally {
      setSending(false);
    }
  }

  const q = search.trim().toLowerCase();
  const shown = (threads ?? []).filter((t) => {
    if (filter === "replies" && !t.admin_unread) return false;
    if (!q) return true;
    return [t.subject, t.student?.full_name, t.student?.email].some((v) => (v || "").toLowerCase().includes(q));
  });
  const unreadReplies = (threads ?? []).filter((t) => t.admin_unread).length;
  const open = (threads ?? []).find((t) => t.id === openId) ?? null;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="admin" />
      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 pt-16 lg:pt-10 max-w-full overflow-x-hidden space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#512d7c] tracking-tight">Messages</h1>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              Send notices, reminders and warnings to students. Their replies come back here (and to the team&apos;s email).
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setComposing(true);
              setOpenId(null);
            }}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border-0 bg-[#f2b42c] hover:bg-[#e0a324] text-[#512d7c] text-xs font-black uppercase tracking-wider cursor-pointer"
          >
            <PenSquare className="w-4 h-4" /> New message
          </button>
        </div>

        <div className="grid lg:grid-cols-[minmax(280px,380px)_1fr] gap-5">
          {/* Inbox list */}
          <div className="bg-white rounded-2xl border border-slate-200 p-3 space-y-3 h-fit">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={`flex-1 px-3 py-2 rounded-lg text-xs font-bold border cursor-pointer ${filter === "all" ? "bg-[#512d7c] text-white border-[#512d7c]" : "bg-white text-slate-700 border-slate-200"}`}
              >
                All sent
              </button>
              <button
                type="button"
                onClick={() => setFilter("replies")}
                className={`flex-1 px-3 py-2 rounded-lg text-xs font-bold border cursor-pointer ${filter === "replies" ? "bg-[#512d7c] text-white border-[#512d7c]" : "bg-white text-slate-700 border-slate-200"}`}
              >
                New replies{unreadReplies ? ` (${unreadReplies})` : ""}
              </button>
            </div>
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                aria-label="Search messages"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search subject, name or email..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl text-black focus:outline-none focus:ring-2 focus:ring-[#512d7c]"
              />
            </div>
            <ul className="divide-y divide-slate-100 max-h-[65vh] overflow-y-auto">
              {threads === null ? (
                <li className="p-4 text-sm text-slate-500">Loading...</li>
              ) : shown.length === 0 ? (
                <li className="p-6 text-center text-sm text-slate-500">
                  <Inbox className="w-6 h-6 mx-auto mb-2 text-slate-300" />
                  {filter === "replies" ? "No new replies." : "No messages yet."}
                </li>
              ) : (
                shown.map((t) => (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenId(t.id);
                        setComposing(false);
                      }}
                      className={`w-full text-left p-3 rounded-xl border-0 cursor-pointer ${openId === t.id ? "bg-purple-50" : "bg-transparent hover:bg-slate-50"}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-sm truncate ${t.admin_unread ? "font-black text-[#512d7c]" : "font-semibold text-slate-800"}`}>
                          {t.student?.full_name || t.student?.email || "Deleted student"}
                        </span>
                        <span className="text-[10px] text-slate-400 whitespace-nowrap">{when(t.last_message_at)}</span>
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <KindBadge kind={t.kind} />
                        <span className="text-xs text-slate-600 truncate">{t.subject}</span>
                        {t.admin_unread && <span className="ml-auto h-2 w-2 rounded-full bg-[#f2b42c] shrink-0" aria-label="New reply" />}
                      </div>
                    </button>
                  </li>
                ))
              )}
            </ul>
          </div>

          {/* Right panel */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 min-h-[60vh]">
            {composing ? (
              <div className="space-y-4">
                <h2 className="text-lg font-black text-[#512d7c]">New message</h2>

                <label className="block text-xs font-bold text-slate-600">
                  Send to
                  <select
                    value={audience}
                    onChange={(e) => setAudience(e.target.value as Audience)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-black bg-white"
                  >
                    {(Object.keys(AUDIENCE_LABEL) as Audience[]).map((a) => (
                      <option key={a} value={a}>
                        {a === "ids" && chosen.length ? `${AUDIENCE_LABEL.ids} (${chosen.length} picked)` : AUDIENCE_LABEL[a]}
                      </option>
                    ))}
                  </select>
                  <span className="block mt-1 font-normal text-slate-500">
                    {count === null ? "Counting..." : `${count} student${count === 1 ? "" : "s"} will get this.`}
                  </span>
                </label>

                {audience === "ids" && (
                  <div className="rounded-2xl border border-slate-200 p-3 space-y-2">
                    {chosen.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {chosen.map((id) => {
                          const p = roster?.find((r) => r.id === id);
                          return (
                            <button
                              key={id}
                              type="button"
                              onClick={() => setChosen((c) => c.filter((x) => x !== id))}
                              className="inline-flex items-center gap-1 rounded-full bg-purple-50 border border-purple-200 px-2.5 py-1 text-[11px] font-semibold text-[#512d7c] cursor-pointer"
                              title="Remove"
                            >
                              {p?.full_name || p?.email || "Student"} ×
                            </button>
                          );
                        })}
                      </div>
                    )}
                    <input
                      aria-label="Search students to message"
                      value={pickSearch}
                      onChange={(e) => setPickSearch(e.target.value)}
                      placeholder="Search students by name or email..."
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-black focus:outline-none focus:ring-2 focus:ring-[#512d7c]"
                    />
                    <ul className="max-h-56 overflow-y-auto divide-y divide-slate-100">
                      {roster === null ? (
                        <li className="p-3 text-xs text-slate-500">Loading students...</li>
                      ) : (
                        roster
                          .filter((r) => {
                            const q = pickSearch.trim().toLowerCase();
                            return !q || (r.full_name || "").toLowerCase().includes(q) || (r.email || "").toLowerCase().includes(q);
                          })
                          .slice(0, 100)
                          .map((r) => {
                            const on = chosen.includes(r.id);
                            return (
                              <li key={r.id}>
                                <label className="flex items-center gap-3 px-2 py-2 cursor-pointer hover:bg-slate-50 rounded-lg">
                                  <input
                                    type="checkbox"
                                    checked={on}
                                    onChange={() =>
                                      setChosen((c) => (on ? c.filter((x) => x !== r.id) : [...c, r.id]))
                                    }
                                    className="accent-[#512d7c]"
                                  />
                                  <span className="min-w-0 flex-1">
                                    <span className="block text-sm font-semibold text-slate-800 truncate">{r.full_name || "Unnamed"}</span>
                                    <span className="block text-[11px] text-slate-500 truncate">{r.email}</span>
                                  </span>
                                  {r.status && r.status !== "active" && (
                                    <span className="text-[10px] font-bold uppercase text-amber-700">{r.status.replace("_", " ")}</span>
                                  )}
                                </label>
                              </li>
                            );
                          })
                      )}
                    </ul>
                  </div>
                )}

                <div>
                  <p className="text-xs font-bold text-slate-600 mb-1">Start from a template (optional)</p>
                  <div className="flex flex-wrap gap-2">
                    {TEMPLATES.map((t) => (
                      <button
                        key={t.label}
                        type="button"
                        onClick={() => {
                          setKind(t.kind);
                          setSubject(t.subject);
                          setBody(t.body);
                        }}
                        className="px-3 py-1.5 rounded-full border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:border-[#512d7c] cursor-pointer"
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid sm:grid-cols-[160px_1fr] gap-3">
                  <label className="block text-xs font-bold text-slate-600">
                    Type
                    <select
                      value={kind}
                      onChange={(e) => setKind(e.target.value as typeof kind)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-black bg-white"
                    >
                      <option value="notice">Notice</option>
                      <option value="reminder">Reminder</option>
                      <option value="warning">Warning</option>
                    </select>
                  </label>
                  <label className="block text-xs font-bold text-slate-600">
                    Subject
                    <input
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      maxLength={150}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-black"
                    />
                  </label>
                </div>

                <label className="block text-xs font-bold text-slate-600">
                  Message
                  <textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    maxLength={5000}
                    rows={9}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-black"
                  />
                  <span className="block mt-1 font-normal text-slate-500">
                    Each student gets their own copy, starting &quot;Hi [first name]&quot; in the email. Their replies come only to the team.
                  </span>
                </label>

                <label className="flex items-center gap-2 text-xs text-slate-700">
                  <input type="checkbox" checked={emailToo} onChange={(e) => setEmailToo(e.target.checked)} className="accent-[#512d7c]" />
                  Also send it to their email (recommended: students waiting for approval can only see it by email)
                </label>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setComposing(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={sending || !subject.trim() || !body.trim() || !count}
                    onClick={() => {
                      if (window.confirm(`Send this ${kind} to ${count} student${count === 1 ? "" : "s"}?`)) void send();
                    }}
                    className="px-5 py-2.5 rounded-xl border-0 bg-[#512d7c] hover:bg-[#3f2361] disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
                  >
                    {sending ? "Sending..." : `Send${count ? ` to ${count}` : ""}`}
                  </button>
                </div>
              </div>
            ) : open ? (
              <MailConversation key={open.id} thread={open} viewer="admin" onChanged={loadThreads} />
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 py-20">
                <Inbox className="w-10 h-10 text-slate-300 mb-3" />
                <p className="text-sm">Choose a message on the left, or press New message.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
