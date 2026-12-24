"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { CalendarClock, Users, CheckCircle2, XCircle, Hourglass, Ban, Plus } from "lucide-react";
import { createBrowser } from "@/lib/supabase-client";
import { errorMessage } from "@/lib/errors";
import type { Tables } from "@/lib/database.types";

type Session = Tables<"group_study_sessions"> & {
  group_study_participants: { student_id: string; joined_at: string }[];
};
type Person = { id: string; full_name: string | null };
type CourseOption = { id: number; title: string };

export const STATUS_STYLE: Record<string, { label: string; cls: string }> = {
  pending: { label: "Waiting for tutor", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  approved: { label: "Approved", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  declined: { label: "Declined", cls: "bg-red-50 text-red-700 border-red-200" },
  cancelled: { label: "Cancelled", cls: "bg-slate-100 text-slate-500 border-slate-200" },
};

export function formatWhen(date: string, time: string, hours: number) {
  const d = new Date(`${date}T${time}`);
  const day = d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const t = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
    // Times are entered and stored as Nigeria time.
  return `${day} · ${t} Nigeria time · ${hours}h`;
}

function todayIso() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

export default function GroupStudyStudent() {
  const supabase = useMemo(() => createBrowser(), []);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [tutors, setTutors] = useState<Person[]>([]);
  const [classmates, setClassmates] = useState<Person[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);

  const [form, setForm] = useState({
    tutorId: "",
    courseId: "",
    title: "",
    date: "",
    time: "18:00",
    hours: "1",
    notes: "",
  });

  const load = useCallback(async () => {
    const { data: auth } = await supabase.auth.getUser();
    const me = auth.user?.id ?? null;
    setUserId(me);
    if (!me) return;

    const [{ data: group }, { data: sessionRows, error: sErr }, { data: enrollRows }] = await Promise.all([
      supabase.rpc("get_my_peer_group"),
      supabase
        .from("group_study_sessions")
        .select("*, group_study_participants(student_id, joined_at)")
        .order("scheduled_date", { ascending: true })
        .order("start_time", { ascending: true }),
      supabase.from("enrollments").select("course_id, courses(title)").eq("student_id", me),
    ]);
    if (sErr) toast.error("Could not load group sessions.");

    const tutorIds = [...new Set((group ?? []).map((g) => g.tutor_id))];
    const peerIds = [...new Set((group ?? []).map((g) => g.student_id))].filter((id) => id !== me);
    const list = (sessionRows ?? []) as Session[];
    const participantIds = list.flatMap((s) => s.group_study_participants.map((p) => p.student_id));
    const allIds = [...new Set([...tutorIds, ...peerIds, ...participantIds, me])];

    const { data: cards } = allIds.length
      ? await supabase.from("profile_cards").select("id, full_name").in("id", allIds)
      : { data: [] as Person[] };
    const nameMap: Record<string, string> = {};
    (cards ?? []).forEach((c) => {
      if (c.id) nameMap[c.id] = c.full_name || "Student";
    });

    setNames(nameMap);
    setTutors(tutorIds.map((id) => ({ id, full_name: nameMap[id] ?? "Tutor" })));
    setClassmates(peerIds.map((id) => ({ id, full_name: nameMap[id] ?? "Student" })));
    setSessions(list);
    setCourses(
      (enrollRows ?? [])
        .filter((e) => e.courses)
        .map((e) => ({ id: e.course_id, title: e.courses?.title ?? `Course ${e.course_id}` }))
    );
    setForm((f) => (f.tutorId || tutorIds.length === 0 ? f : { ...f, tutorId: tutorIds[0] }));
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

  const propose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    if (!form.tutorId || !form.title.trim() || !form.date || !form.time) {
      toast.error("Please fill in the tutor, topic, date and time.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("group_study_sessions").insert({
      tutor_id: form.tutorId,
      created_by: userId,
      course_id: form.courseId ? Number(form.courseId) : null,
      title: form.title.trim(),
      notes: form.notes.trim() || null,
      scheduled_date: form.date,
      start_time: form.time,
      duration_hours: Number(form.hours),
    });
    setBusy(false);
    if (error) {
      toast.error(errorMessage(error, "Could not create the session."));
      return;
    }
    toast.success("Session proposed! Classmates can now join, then your tutor will approve it.");
    setShowForm(false);
    setForm((f) => ({ ...f, title: "", notes: "", date: "" }));
    await load();
  };

  const join = async (s: Session) => {
    if (!userId) return;
    const { error } = await supabase.from("group_study_participants").insert({ session_id: s.id, student_id: userId });
    if (error) toast.error(errorMessage(error, "Could not join."));
    else toast.success("You joined this session.");
    await load();
  };

  const leave = async (s: Session) => {
    if (!userId) return;
    const { error } = await supabase
      .from("group_study_participants")
      .delete()
      .eq("session_id", s.id)
      .eq("student_id", userId);
    if (error) toast.error(errorMessage(error, "Could not leave."));
    else toast.success("You left this session.");
    await load();
  };

  const cancel = async (s: Session) => {
    const { error } = await supabase.from("group_study_sessions").update({ status: "cancelled" }).eq("id", s.id);
    if (error) toast.error(errorMessage(error, "Could not cancel."));
    else toast.success("Session cancelled.");
    await load();
  };

  if (loading) {
    return <div className="bg-white rounded-2xl border border-slate-200/80 p-6 text-xs text-slate-400">Loading group study…</div>;
  }

  if (tutors.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 text-left space-y-2">
        <h2 className="text-lg font-black text-[#512d7c] flex items-center gap-2"><Users size={18} /> Group Study</h2>
        <p className="text-sm text-slate-500">
          Group study opens once the admin assigns you to a tutor. You&apos;ll then see classmates under the same tutor and can plan sessions together.
        </p>
      </div>
    );
  }

  const today = todayIso();
  const upcoming = sessions.filter((s) => s.scheduled_date >= today && s.status !== "cancelled");
  const past = sessions.filter((s) => s.scheduled_date < today || s.status === "cancelled");

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-6 text-left space-y-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-[#512d7c] flex items-center gap-2"><Users size={18} /> Group Study</h2>
          <p className="text-xs text-slate-500 mt-1">
            Plan a study session, let classmates under your tutor join, and your tutor approves it once everyone is in.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#512d7c] hover:bg-[#402263] text-white text-[11px] font-black uppercase tracking-widest rounded-xl"
        >
          <Plus size={14} /> {showForm ? "Close" : "Propose a session"}
        </button>
      </div>

      {classmates.length > 0 && (
        <div className="text-xs text-slate-600">
          <span className="font-bold text-slate-800">Your study group: </span>
          {classmates.map((c) => c.full_name).join(", ")}
        </div>
      )}

      {showForm && (
        <form onSubmit={propose} className="grid sm:grid-cols-2 gap-4 p-4 rounded-xl bg-purple-50/40 border border-purple-100">
          {tutors.length > 1 && (
            <label className="text-xs font-bold text-slate-700 space-y-1">
              Tutor
              <select
                value={form.tutorId}
                onChange={(e) => setForm({ ...form, tutorId: e.target.value })}
                className="w-full p-2.5 border border-slate-200 rounded-lg bg-white font-medium"
              >
                {tutors.map((t) => <option key={t.id} value={t.id}>{t.full_name}</option>)}
              </select>
            </label>
          )}
          <label className="text-xs font-bold text-slate-700 space-y-1">
            Course (optional)
            <select
              value={form.courseId}
              onChange={(e) => setForm({ ...form, courseId: e.target.value })}
              className="w-full p-2.5 border border-slate-200 rounded-lg bg-white font-medium"
            >
              <option value="">General</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </label>
          <label className="text-xs font-bold text-slate-700 space-y-1 sm:col-span-2">
            Topic
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              maxLength={150}
              placeholder="e.g. Module 2 revision and practice questions"
              className="w-full p-2.5 border border-slate-200 rounded-lg bg-white font-medium"
            />
          </label>
          <label className="text-xs font-bold text-slate-700 space-y-1">
            Date
            <input
              type="date"
              min={today}
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full p-2.5 border border-slate-200 rounded-lg bg-white font-medium"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-bold text-slate-700 space-y-1">
                            Start time (Nigeria time)

              <input
                type="time"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="w-full p-2.5 border border-slate-200 rounded-lg bg-white font-medium"
              />
            </label>
            <label className="text-xs font-bold text-slate-700 space-y-1">
              Hours
              <select
                value={form.hours}
                onChange={(e) => setForm({ ...form, hours: e.target.value })}
                className="w-full p-2.5 border border-slate-200 rounded-lg bg-white font-medium"
              >
                {[1, 2, 3, 4].map((h) => <option key={h} value={h}>{h}</option>)}
              </select>
            </label>
          </div>
          <label className="text-xs font-bold text-slate-700 space-y-1 sm:col-span-2">
            Notes for classmates (optional)
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              maxLength={1000}
              rows={2}
              placeholder="Meeting link, what to prepare, etc."
              className="w-full p-2.5 border border-slate-200 rounded-lg bg-white font-medium"
            />
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2.5 bg-[#512d7c] text-white text-[11px] font-black uppercase tracking-widest rounded-xl disabled:opacity-50"
            >
              {busy ? "Saving…" : "Propose session"}
            </button>
          </div>
        </form>
      )}

      <SessionList
        title="Upcoming sessions"
        sessions={upcoming}
        names={names}
        userId={userId}
        onJoin={join}
        onLeave={leave}
        onCancel={cancel}
        empty="No upcoming group sessions yet. Propose one to get your group together!"
      />
      {past.length > 0 && (
        <SessionList title="Past & cancelled" sessions={past.slice(-10).reverse()} names={names} userId={userId} empty="" />
      )}
    </div>
  );
}

function SessionList({
  title,
  sessions,
  names,
  userId,
  onJoin,
  onLeave,
  onCancel,
  empty,
}: {
  title: string;
  sessions: Session[];
  names: Record<string, string>;
  userId: string | null;
  onJoin?: (s: Session) => void;
  onLeave?: (s: Session) => void;
  onCancel?: (s: Session) => void;
  empty: string;
}) {
  return (
    <div className="space-y-3">
      <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">{title}</h3>
      {sessions.length === 0 && <p className="text-xs text-slate-500">{empty}</p>}
      {sessions.map((s) => {
        const ids = s.group_study_participants.map((p) => p.student_id);
        const joined = userId ? ids.includes(userId) : false;
        const mine = s.created_by === userId;
        const st = STATUS_STYLE[s.status] ?? STATUS_STYLE.pending;
        const Icon = s.status === "approved" ? CheckCircle2 : s.status === "declined" ? XCircle : s.status === "cancelled" ? Ban : Hourglass;
        return (
          <div key={s.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
              <div>
                <div className="font-black text-slate-800 text-sm">{s.title}</div>
                <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                  <CalendarClock size={12} /> {formatWhen(s.scheduled_date, s.start_time, s.duration_hours)}
                  {" · Tutor: "}{names[s.tutor_id] ?? "Tutor"}
                </div>
              </div>
              <span className={`inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-md border self-start ${st.cls}`}>
                <Icon size={11} /> {st.label}
              </span>
            </div>
            {s.notes && <p className="text-xs text-slate-600">{s.notes}</p>}
            {s.tutor_note && (
              <p className="text-xs text-[#512d7c] bg-purple-50 border border-purple-100 rounded-lg p-2">
                <b>Tutor:</b> {s.tutor_note}
              </p>
            )}
            <div className="text-xs text-slate-600">
              <span className="font-bold">{ids.length} joined: </span>
              {ids.map((id) => names[id] ?? "Student").join(", ")}
            </div>
            {s.status === "pending" && (
              <div className="flex gap-2 pt-1">
                {!joined && onJoin && (
                  <button type="button" onClick={() => onJoin(s)} className="px-3 py-1.5 bg-[#512d7c] text-white text-[10px] font-black uppercase rounded-lg">
                    Join
                  </button>
                )}
                {joined && !mine && onLeave && (
                  <button type="button" onClick={() => onLeave(s)} className="px-3 py-1.5 bg-white border border-slate-300 text-slate-600 text-[10px] font-black uppercase rounded-lg">
                    Leave
                  </button>
                )}
                {mine && onCancel && (
                  <button type="button" onClick={() => onCancel(s)} className="px-3 py-1.5 bg-white border border-red-200 text-red-600 text-[10px] font-black uppercase rounded-lg">
                    Cancel session
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
