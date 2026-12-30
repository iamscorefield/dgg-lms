"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { CalendarClock, CheckCircle2, XCircle, Users } from "lucide-react";
import { createBrowser } from "@/lib/supabase-client";
import { errorMessage } from "@/lib/errors";
import type { Tables } from "@/lib/database.types";
import { STATUS_STYLE, formatWhen } from "./GroupStudyStudent";

type Session = Tables<"group_study_sessions"> & {
  group_study_participants: { student_id: string; joined_at: string }[];
  courses: { title: string } | null;
};

export default function GroupStudyTutor() {
  const supabase = useMemo(() => createBrowser(), []);
  const [loading, setLoading] = useState(true);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data: auth } = await supabase.auth.getUser();
    const me = auth.user?.id;
    if (!me) return;
    const { data, error } = await supabase
      .from("group_study_sessions")
      .select("*, group_study_participants(student_id, joined_at), courses(title)")
      .eq("tutor_id", me)
      .order("scheduled_date", { ascending: true })
      .order("start_time", { ascending: true });
    if (error) toast.error("Could not load group sessions.");
    const list = (data ?? []) as Session[];
    const ids = [...new Set(list.flatMap((s) => s.group_study_participants.map((p) => p.student_id)))];
    const { data: cards } = ids.length
      ? await supabase.from("profile_cards").select("id, full_name").in("id", ids)
      : { data: [] as { id: string | null; full_name: string | null }[] };
    const map: Record<string, string> = {};
    (cards ?? []).forEach((c) => {
      if (c.id) map[c.id] = c.full_name || "Student";
    });
    setNames(map);
    setSessions(list);
  }, [supabase]);

  useEffect(() => {
    let active = true;
    void (async () => {
      await load();
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [load]);

  const decide = async (s: Session, status: "approved" | "declined") => {
    setBusyId(s.id);
    const note = (notes[s.id] ?? "").trim();
    const { error } = await supabase
      .from("group_study_sessions")
      .update({ status, tutor_note: note || null })
      .eq("id", s.id);
    setBusyId(null);
    if (error) {
      toast.error(errorMessage(error, "Could not update the session."));
      return;
    }
    toast.success(status === "approved" ? "Session approved. Students can see it." : "Session declined.");
    await load();
  };

  if (loading) return <p className="text-xs text-slate-400">Loading…</p>;

  const pending = sessions.filter((s) => s.status === "pending");
  const decided = sessions.filter((s) => s.status !== "pending");

  return (
    <div className="space-y-8 text-left">
      <section className="space-y-3">
        <h2 className="text-sm font-black uppercase tracking-widest text-[#512d7c]">Waiting for your approval ({pending.length})</h2>
        {pending.length === 0 && (
          <p className="text-sm text-slate-500 bg-white border border-slate-200 rounded-xl p-4">
            No group sessions waiting. When your students propose one, it shows up here with everyone who joined.
          </p>
        )}
        {pending.map((s) => {
          const ids = s.group_study_participants.map((p) => p.student_id);
          return (
            <div key={s.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-xs">
              <div>
                <div className="font-black text-slate-800">{s.title}</div>
                <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                  <CalendarClock size={12} /> {formatWhen(s.scheduled_date, s.start_time, s.duration_hours)}
                  {s.courses?.title ? ` · ${s.courses.title}` : ""}
                </div>
              </div>
              {s.notes && <p className="text-xs text-slate-600">{s.notes}</p>}
              <div className="text-xs">
                <div className="font-bold text-slate-700 flex items-center gap-1.5 mb-1">
                  <Users size={12} /> {ids.length} student{ids.length === 1 ? "" : "s"} joined
                  <span className="font-normal text-slate-400">(proposed by {names[s.created_by] ?? "a student"})</span>
                </div>
                <ul className="flex flex-wrap gap-1.5">
                  {ids.map((id) => (
                    <li key={id} className="px-2 py-0.5 rounded-md bg-purple-50 border border-purple-100 text-[#512d7c] font-semibold">
                      {names[id] ?? "Student"}
                    </li>
                  ))}
                </ul>
              </div>
              <textarea
                aria-label="Session notes"
                rows={2}
                maxLength={500}
                value={notes[s.id] ?? ""}
                onChange={(e) => setNotes({ ...notes, [s.id]: e.target.value })}
                placeholder="Optional note to the group (e.g. meeting link, or why it was declined)"
                className="w-full p-2.5 border border-slate-200 rounded-lg text-xs"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={busyId === s.id}
                  onClick={() => decide(s, "approved")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black uppercase rounded-lg disabled:opacity-50"
                >
                  <CheckCircle2 size={13} /> Approve
                </button>
                <button
                  type="button"
                  disabled={busyId === s.id}
                  onClick={() => decide(s, "declined")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-red-200 text-red-600 text-[11px] font-black uppercase rounded-lg disabled:opacity-50"
                >
                  <XCircle size={13} /> Decline
                </button>
              </div>
            </div>
          );
        })}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-black uppercase tracking-widest text-slate-400">Decided sessions</h2>
        {decided.length === 0 && <p className="text-xs text-slate-500">Nothing yet.</p>}
        {decided.map((s) => {
          const st = STATUS_STYLE[s.status] ?? STATUS_STYLE.pending;
          const ids = s.group_study_participants.map((p) => p.student_id);
          return (
            <div key={s.id} className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="font-bold text-slate-800 text-sm">{s.title}</div>
                <div className="text-xs text-slate-500">
                  {formatWhen(s.scheduled_date, s.start_time, s.duration_hours)} · {ids.map((id) => names[id] ?? "Student").join(", ")}
                </div>
              </div>
              <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md border self-start ${st.cls}`}>{st.label}</span>
            </div>
          );
        })}
      </section>
    </div>
  );
}
