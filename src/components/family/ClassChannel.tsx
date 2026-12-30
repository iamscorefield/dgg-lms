"use client";

// Teen Programme class channel: one per course, for the teens in it and their
// safeguarding-cleared tutors. Everyone in the class sees every message (no
// private chat with teens). Admins see it too and can hide messages.
// Access is enforced by Row Level Security (private.in_teen_class).
import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { createBrowser } from "@/lib/supabase-client";
import { postJson } from "@/lib/family-client";

type Msg = {
  id: number;
  sender_id: string | null;
  sender_name: string;
  sender_role: string;
  body: string;
  created_at: string;
  hidden_at: string | null;
};

export default function ClassChannel({
  courseId,
  me,
  canModerate = false,
  canPost = true,
}: {
  courseId: number;
  me: string;
  canModerate?: boolean;
  canPost?: boolean;
}) {
  const [supabase] = useState(() => createBrowser());
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const lastCount = useRef(0);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("teen_class_messages")
      .select("id, sender_id, sender_name, sender_role, body, created_at, hidden_at")
      .eq("course_id", courseId)
      .order("created_at", { ascending: true })
      .limit(300);
    if (!error && data) setMsgs(data);
    setLoaded(true);
  }, [supabase, courseId]);

  useEffect(() => {
    // Load now and every 8 seconds (simple, works without realtime setup).
    const first = setTimeout(load, 0);
    const timer = setInterval(load, 8000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [load]);

  useEffect(() => {
    if (msgs.length !== lastCount.current) {
      lastCount.current = msgs.length;
      endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [msgs]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setBusy(true);
    const { error } = await supabase.from("teen_class_messages").insert({ course_id: courseId, sender_id: me, body });
    setBusy(false);
    if (error) return void toast.error("Could not send. You may not be in this class.");
    setText("");
    load();
  }

  async function hide(id: number) {
    if (!window.confirm("Hide this message from the class? It stays in the safeguarding record.")) return;
    const r = await postJson("/api/admin/teens/messages", { id });
    if (!r.ok) return void toast.error(r.data.error ?? "Could not hide.");
    load();
  }

  const roleLabel = (r: string) => (r === "tutor" ? "Tutor" : r === "admin" ? "DGG team" : "");

  return (
    <div className="bg-white rounded-2xl shadow-sm flex flex-col h-[70vh]">
      <div className="px-5 py-3 border-b border-gray-100 text-xs text-gray-600">
        Everyone in this class can see these messages. Be kind, don&apos;t share phone numbers, addresses or social media,
        and never agree to chat privately. Something wrong? Use &ldquo;Report a concern&rdquo;.
      </div>
      <div className="flex-1 overflow-y-auto p-5 space-y-3">
        {!loaded && <p className="text-sm text-gray-500">Loading…</p>}
        {loaded && msgs.length === 0 && <p className="text-sm text-gray-500">No messages yet. Say hello!</p>}
        {msgs.map((m) => {
          const mine = m.sender_id === me;
          return (
            <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                  m.hidden_at ? "bg-gray-100 text-gray-400 line-through" : mine ? "bg-[#512d7c] text-white" : "bg-[#f8f5fc] text-gray-900"
                }`}
              >
                <p className={`text-xs font-bold ${mine ? "text-[#f2b42c]" : "text-[#512d7c]"}`}>
                  {m.sender_name || "Someone"}
                  {roleLabel(m.sender_role) && <span className="ml-1 font-normal opacity-80">· {roleLabel(m.sender_role)}</span>}
                </p>
                <p className="text-sm whitespace-pre-wrap break-words">{m.body}</p>
                <p className={`text-[10px] mt-1 ${mine ? "text-white/70" : "text-gray-500"}`}>
                  {new Date(m.created_at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" })}
                  {m.hidden_at && " · hidden"}
                  {canModerate && !m.hidden_at && (
                    <button type="button" onClick={() => hide(m.id)} className="ml-2 underline">
                      Hide
                    </button>
                  )}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      {canPost && (
        <form onSubmit={send} className="p-3 border-t border-gray-100 flex gap-2">
          <input
            aria-label="Message to the class"
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={1000}
            placeholder="Write a message to the class"
            className="flex-1 px-4 py-3 border border-gray-300 rounded-full text-black focus:outline-none focus:ring-2 focus:ring-[#f2b42c]"
          />
          <button
            type="submit"
            disabled={busy || !text.trim()}
            className="px-5 py-3 rounded-full bg-[#f2b42c] text-black font-bold disabled:opacity-50"
          >
            Send
          </button>
        </form>
      )}
    </div>
  );
}
