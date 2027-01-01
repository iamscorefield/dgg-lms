"use client";

// One mail conversation (admin <-> student), shown like an email thread:
// newest at the bottom, reply box underneath. Used by the admin and student inboxes.
import { useState } from "react";
import toast from "react-hot-toast";
import { FileDown } from "lucide-react";
import { createBrowser } from "@/lib/supabase-client";
import { readAlerts } from "@/lib/unread";
import { useLoadWhen } from "@/lib/use-load";

export type MailThread = {
  id: number;
  student_id: string;
  kind: string;
  subject: string;
  student_unread: boolean;
  admin_unread: boolean;
  last_message_at: string;
  created_at: string;
  student?: { full_name: string | null; email: string | null } | null;
};

type Msg = { id: number; from_admin: boolean; body: string; created_at: string };

export const KIND_STYLE: Record<string, string> = {
  notice: "bg-purple-50 text-[#512d7c] border-purple-200",
  reminder: "bg-amber-50 text-amber-800 border-amber-200",
  warning: "bg-red-50 text-red-700 border-red-200",
};

export function KindBadge({ kind }: { kind: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-black uppercase tracking-wide ${KIND_STYLE[kind] ?? KIND_STYLE.notice}`}
    >
      {kind}
    </span>
  );
}

export const when = (iso: string) =>
  new Date(iso).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" });

export default function MailConversation({
  thread,
  viewer,
  onChanged,
}: {
  thread: MailThread;
  viewer: "admin" | "student";
  onChanged?: () => void;
}) {
  const supabase = createBrowser();
  const [messages, setMessages] = useState<Msg[] | null>(null);
  const [reply, setReply] = useState("");
  const [emailToo, setEmailToo] = useState(true);
  const [sending, setSending] = useState(false);
  const endpoint = viewer === "admin" ? `/api/admin/mail/${thread.id}` : `/api/mail/${thread.id}`;

  async function load() {
    const { data, error } = await supabase
      .from("mail_messages")
      .select("id, from_admin, body, created_at")
      .eq("thread_id", thread.id)
      .order("created_at", { ascending: true });
    if (error) {
      toast.error("Couldn't load this message.");
      return;
    }
    setMessages(data ?? []);
    const unread = viewer === "admin" ? thread.admin_unread : thread.student_unread;
    if (unread) {
      await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "read" }),
      }).catch(() => {});
      void readAlerts(viewer === "admin" ? "/dashboard/admin/messages" : "/dashboard/student/messages");
      onChanged?.();
    }
  }
  useLoadWhen(load, thread.id);

  async function send() {
    if (!reply.trim()) return;
    setSending(true);
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reply", body: reply, email: emailToo }),
      });
      const b = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(b.error || "Couldn't send your reply.");
      setReply("");
      toast.success("Reply sent.");
      await load();
      onChanged?.();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't send your reply.");
    } finally {
      setSending(false);
    }
  }

    // Progress reports sent by the team carry a PDF (kept privately; the link lasts 5 minutes).
  const hasReport = /(progress|performance) report/i.test(thread.subject);
  const [opening, setOpening] = useState(false);
  async function openReport() {
    setOpening(true);
    const tab = window.open("", "_blank");
    try {
      const res = await fetch(`/api/mail/${thread.id}/report`);
      const j = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !j.url) throw new Error(j.error || "Couldn't open the PDF.");
      if (tab) tab.location.href = j.url;
      else window.location.assign(j.url);
    } catch (e) {
      tab?.close();
      toast.error(e instanceof Error ? e.message : "Couldn't open the PDF.");
    } finally {
      setOpening(false);
    }
  }

  const otherName = viewer === "admin" ? thread.student?.full_name || thread.student?.email || "Student" : "DGG Academy";

  return (
    <div className="flex flex-col h-full">
      <div className="border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <KindBadge kind={thread.kind} />
          <h2 className="text-lg font-black text-[#512d7c]">{thread.subject}</h2>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          {viewer === "admin" ? `To ${otherName}` : "From DGG Academy"}
                                        {viewer === "admin" && thread.student?.email && !thread.student.email.endsWith(".invalid") ? ` · ${thread.student.email}` : ""}
        </p>
        {hasReport && (
          <button
            type="button"
            onClick={openReport}
            disabled={opening}
            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#512d7c] px-4 py-2 text-xs font-bold text-white hover:bg-[#3f2261] disabled:opacity-60 cursor-pointer border-0"
          >
            <FileDown className="h-4 w-4" /> {opening ? "Opening..." : "Download PDF report"}
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto py-4 space-y-3">
        {messages === null ? (
          <p className="text-sm text-slate-500">Loading...</p>
        ) : (
          messages.map((m) => {
            const mine = (viewer === "admin") === m.from_admin;
            return (
              <div
                key={m.id}
                className={`rounded-2xl border p-4 ${mine ? "bg-purple-50/50 border-purple-100" : "bg-white border-slate-200"}`}
              >
                <div className="flex justify-between gap-3 text-xs">
                  <span className="font-bold text-slate-800">
                    {m.from_admin ? "DGG Academy" : viewer === "admin" ? otherName : "You"}
                  </span>
                  <span className="text-slate-400">{when(m.created_at)}</span>
                </div>
                <p className="mt-2 text-sm text-slate-800 whitespace-pre-wrap break-words">{m.body}</p>
              </div>
            );
          })
        )}
      </div>

      <div className="border-t border-slate-100 pt-3">
        <textarea
          aria-label="Your reply"
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          maxLength={5000}
          rows={4}
          placeholder={viewer === "admin" ? "Write a reply to the student..." : "Write your reply to DGG Academy..."}
          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-black focus:outline-none focus:ring-2 focus:ring-[#512d7c]"
        />
        <div className="mt-2 flex items-center justify-between gap-3 flex-wrap">
          {viewer === "admin" ? (
            <label className="flex items-center gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={emailToo}
                onChange={(e) => setEmailToo(e.target.checked)}
                className="accent-[#512d7c]"
              />
              Also send it to their email
            </label>
          ) : (
            <span className="text-xs text-slate-500">Our team will see your reply here and by email.</span>
          )}
          <button
            type="button"
            disabled={sending || !reply.trim()}
            onClick={send}
            className="px-5 py-2.5 rounded-xl border-0 bg-[#512d7c] hover:bg-[#3f2361] disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
          >
            {sending ? "Sending..." : "Send reply"}
          </button>
        </div>
      </div>
    </div>
  );
}
