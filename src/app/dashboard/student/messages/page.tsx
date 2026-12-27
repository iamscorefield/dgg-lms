"use client";

// Student Messages: notices, reminders and warnings from DGG Academy, with replies.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Inbox } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import { createBrowser } from "@/lib/supabase-client";
import { useLoadOnMount } from "@/lib/use-load";
import MailConversation, { KindBadge, when, type MailThread } from "@/components/mail/MailConversation";

export default function StudentMessagesPage() {
  const supabase = createBrowser();
  const router = useRouter();
  const [threads, setThreads] = useState<MailThread[] | null>(null);
  const [openId, setOpenId] = useState<number | null>(null);

  async function load() {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) {
      router.replace("/login");
      return;
    }
    const { data } = await supabase
      .from("mail_threads")
      .select("id, student_id, kind, subject, student_unread, admin_unread, last_message_at, created_at")
      .eq("student_id", auth.user.id)
      .order("last_message_at", { ascending: false })
      .limit(200);
    setThreads(data ?? []);
  }
  useLoadOnMount(load);

  const open = (threads ?? []).find((t) => t.id === openId) ?? null;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar role="student" />
      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 pt-16 lg:pt-10 max-w-full overflow-x-hidden space-y-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#512d7c] tracking-tight">Messages</h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            Notices and reminders from the DGG Academy team. Open one to read it and reply.
          </p>
        </div>

        <div className="grid lg:grid-cols-[minmax(260px,360px)_1fr] gap-5">
          <ul className={`bg-white rounded-2xl border border-slate-200 p-2 divide-y divide-slate-100 h-fit ${open ? "hidden lg:block" : ""}`}>
            {threads === null ? (
              <li className="p-4 text-sm text-slate-500">Loading...</li>
            ) : threads.length === 0 ? (
              <li className="p-8 text-center text-sm text-slate-500">
                <Inbox className="w-7 h-7 mx-auto mb-2 text-slate-300" />
                No messages yet.
              </li>
            ) : (
              threads.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => setOpenId(t.id)}
                    className={`w-full text-left p-3 rounded-xl border-0 cursor-pointer ${openId === t.id ? "bg-purple-50" : "bg-transparent hover:bg-slate-50"}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <KindBadge kind={t.kind} />
                      <span className="text-[10px] text-slate-400 whitespace-nowrap">{when(t.last_message_at)}</span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span className={`text-sm truncate ${t.student_unread ? "font-black text-[#512d7c]" : "font-semibold text-slate-800"}`}>
                        {t.subject}
                      </span>
                      {t.student_unread && <span className="ml-auto h-2 w-2 rounded-full bg-[#f2b42c] shrink-0" aria-label="Unread" />}
                    </div>
                  </button>
                </li>
              ))
            )}
          </ul>

          <div className={`bg-white rounded-2xl border border-slate-200 p-5 min-h-[50vh] ${open ? "" : "hidden lg:block"}`}>
            {open ? (
              <>
                <button
                  type="button"
                  onClick={() => setOpenId(null)}
                  className="lg:hidden mb-3 text-xs font-bold text-[#512d7c] border-0 bg-transparent cursor-pointer p-0"
                >
                  ← All messages
                </button>
                <MailConversation key={open.id} thread={open} viewer="student" onChanged={load} />
              </>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 py-16">
                <Inbox className="w-10 h-10 text-slate-300 mb-3" />
                <p className="text-sm">Choose a message to read it.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
