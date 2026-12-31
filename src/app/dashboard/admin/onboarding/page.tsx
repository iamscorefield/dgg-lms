"use client";

// Admin → Onboarding Tracker
// Three lists the onboarding team works through:
//   • Consultation calls: requests from the "Book a FREE consultation call" form
//   • New sign-ups: every new account, New → Contacted → Consultation done → Approved
//   • Assessment calls: times pending students and tutors booked on their pending page
// Sign-ups and assessment calls can be filtered by who they are (student, tutor, parent).
import { Suspense, useCallback, useMemo, useState } from "react";
import { useLoadOnMount } from "@/lib/use-load";
import { useSearchParams } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import toast from "react-hot-toast";
import { PhoneCall, UserPlus, RefreshCw, Search, MessageCircle, Mail, Video, Phone, CalendarClock } from "lucide-react";
import { createBrowser } from "@/lib/supabase-client";
import { errorMessage } from "@/lib/errors";
import { CONSULTATION_STATUSES, DEFAULT_TEAM_EMAILS, SIGNUP_STATUSES } from "@/lib/onboarding-config";
import type { Database } from "@/lib/database.types";
import { slotLabel } from "@/lib/assessment";

type Call = Database["public"]["Tables"]["consultation_requests"]["Row"];
type Followup = Database["public"]["Tables"]["onboarding_followups"]["Row"];
type SignupRow = {
  id: string;
  full_name: string | null;
  email: string | null;
  whatsapp_number: string | null;
  role: string | null;
  status: string | null;
  education_level: string | null;
  discipline: string | null;
  institution_name: string | null;
    created_at: string | null;
  terms_accepted_at?: string | null;
  followup: Followup | null;
};
type BookingRow = SignupRow & { slot: string; phone: string };
type Tab = "calls" | "signups" | "assessments";
type Who = "all" | "student" | "tutor" | "parent";

const WHO_OPTIONS: { value: Who; label: string }[] = [
  { value: "all", label: "Everyone" },
  { value: "student", label: "Students" },
  { value: "tutor", label: "Tutors" },
  { value: "parent", label: "Parents" },
];

function whoOf(role: string | null): Exclude<Who, "all"> {
  if (role === "pending_tutor" || role === "tutor") return "tutor";
  if (role === "parent") return "parent";
  return "student";
}
const WHO_CHIP: Record<Exclude<Who, "all">, { label: string; cls: string }> = {
  student: { label: "Student", cls: "bg-purple-100 text-[#512d7c]" },
  tutor: { label: "Tutor", cls: "bg-[#f2b42c]/30 text-[#7a5500]" },
  parent: { label: "Parent", cls: "bg-sky-100 text-sky-800" },
};
const PROFILE_FIELDS =
  "id, full_name, email, whatsapp_number, role, status, education_level, discipline, institution_name, created_at, terms_accepted_at";

const STATUS_COLOURS: Record<string, string> = {
  new: "bg-indigo-100 text-indigo-700",
  contacted: "bg-amber-100 text-amber-800",
  scheduled: "bg-orange-100 text-orange-800",
  completed: "bg-emerald-100 text-emerald-700",
  consultation_done: "bg-emerald-100 text-emerald-700",
  converted: "bg-green-200 text-green-900",
  approved: "bg-green-200 text-green-900",
  no_show: "bg-rose-100 text-rose-700",
  not_interested: "bg-slate-200 text-slate-600",
  closed: "bg-slate-200 text-slate-600",
};

function wa(phone: string | null | undefined) {
  const d = String(phone ?? "").replace(/\D/g, "");
  if (!d) return null;
  return `https://wa.me/${d.startsWith("0") ? `234${d.slice(1)}` : d}`;
}

function fmtDate(iso: string | null | undefined) {
  if (!iso) return "";
  return new Date(iso).toLocaleString("en-NG", { timeZone: "Africa/Lagos", dateStyle: "medium", timeStyle: "short" });
}

export default function OnboardingTrackerPage() {
  return (
    <Suspense fallback={<p className="p-10 text-sm text-slate-500">Loading…</p>}>
      <OnboardingTracker />
    </Suspense>
  );
}

function OnboardingTracker() {
  const supabase = useMemo(() => createBrowser(), []);
  const params = useSearchParams();
    const startTab = params.get("tab");
  const [tab, setTab] = useState<Tab>(startTab === "signups" || startTab === "assessments" ? startTab : "calls");
  const [calls, setCalls] = useState<Call[]>([]);
  const [signups, setSignups] = useState<SignupRow[]>([]);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
    const [who, setWho] = useState<Who>("all");
  // When the lists were last loaded: "upcoming" and "past" are judged from this.
  const [loadedAt, setLoadedAt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("open");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, { status?: string; assigned?: string; notes?: string }>>({});

  const load = useCallback(async () => {
    try {
      const since = new Date(Date.now() - 120 * 86400000).toISOString();
            const [callsRes, profilesRes, followRes, bookRes] = await Promise.all([
        supabase.from("consultation_requests").select("*").order("created_at", { ascending: false }).limit(500),
        supabase
          .from("profiles")
          .select(PROFILE_FIELDS)
          .in("role", ["student", "pending_tutor", "tutor", "parent"])
          .gte("created_at", since)
          .order("created_at", { ascending: false })
          .limit(500),
                supabase.from("onboarding_followups").select("*"),
        supabase.from("assessment_bookings").select("user_id, slot_start, phone").order("slot_start").limit(500),
      ]);
      if (callsRes.error) throw callsRes.error;
      if (profilesRes.error) throw profilesRes.error;
      if (followRes.error) throw followRes.error;
      if (bookRes.error) throw bookRes.error;
      const fu = new Map((followRes.data ?? []).map((f) => [f.user_id, f]));
      setCalls(callsRes.data ?? []);
      setSignups((profilesRes.data ?? []).map((p) => ({ ...p, followup: fu.get(p.id) ?? null })));
      // Booked people can be older than the sign-ups window, so load them by id.
      const ids = (bookRes.data ?? []).map((b) => b.user_id);
      const bookedProfiles = ids.length
        ? await supabase.from("profiles").select(PROFILE_FIELDS).in("id", ids)
        : { data: [], error: null };
      if (bookedProfiles.error) throw bookedProfiles.error;
      const byId = new Map((bookedProfiles.data ?? []).map((p) => [p.id, p]));
      setBookings(
        (bookRes.data ?? []).flatMap((b) => {
          const p = byId.get(b.user_id);
          return p ? [{ ...p, followup: fu.get(p.id) ?? null, slot: b.slot_start, phone: b.phone }] : [];
        })
      );
            setDrafts({});
      setLoadedAt(Date.now());
    } catch (err) {
      toast.error(errorMessage(err, "Could not load the onboarding tracker."));
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useLoadOnMount(load);

  const closedCall = (s: string) => ["completed", "converted", "no_show", "closed"].includes(s);
  const closedSignup = (s: string) => ["approved", "not_interested"].includes(s);

  const q = query.trim().toLowerCase();
  const match = (...v: (string | null | undefined)[]) => !q || v.some((x) => (x ?? "").toLowerCase().includes(q));

  const shownCalls = calls.filter(
    (c) =>
      match(c.full_name, c.email, c.phone, c.interested_skill) &&
      (statusFilter === "all" || (statusFilter === "open" ? !closedCall(c.status) : c.status === statusFilter))
  );
    const whoOk = (role: string | null) => who === "all" || whoOf(role) === who;
  const shownSignups = signups.filter((s) => {
    const st = s.followup?.status ?? "new";
    return (
      whoOk(s.role) &&
      match(s.full_name, s.email, s.whatsapp_number) &&
      (statusFilter === "all" || (statusFilter === "open" ? !closedSignup(st) : st === statusFilter))
    );
  });
  // A call counts as upcoming until 30 minutes after it starts.
  const upcoming = (b: BookingRow) => new Date(b.slot).getTime() > loadedAt - 30 * 60000;
  const shownBookings = bookings
    .filter(
      (b) =>
        whoOk(b.role) &&
        match(b.full_name, b.email, b.phone, b.whatsapp_number) &&
        (statusFilter === "all" || (statusFilter === "past" ? !upcoming(b) : upcoming(b)))
    )
    .sort((a, b) => (statusFilter === "past" ? b.slot.localeCompare(a.slot) : a.slot.localeCompare(b.slot)));

  const openCalls = calls.filter((c) => !closedCall(c.status)).length;
  const openSignups = signups.filter((s) => !closedSignup(s.followup?.status ?? "new")).length;
  const upcomingBookings = bookings.filter(upcoming).length;
  const pickTab = (t: Tab) => {
    setTab(t);
    setStatusFilter(t === "assessments" ? "upcoming" : "open");
  };

  const draft = (id: string) => drafts[id] ?? {};
  const setDraft = (id: string, patch: { status?: string; assigned?: string; notes?: string }) =>
    setDrafts((d) => ({ ...d, [id]: { ...d[id], ...patch } }));

  async function saveCall(c: Call) {
    const d = draft(`c${c.id}`);
    setSavingId(`c${c.id}`);
    try {
      const status = d.status ?? c.status;
      const { error } = await supabase
        .from("consultation_requests")
        .update({
          status,
          assigned_email: d.assigned ?? c.assigned_email,
          staff_notes: d.notes ?? c.staff_notes,
          contacted_at: c.contacted_at ?? (status !== "new" ? new Date().toISOString() : null),
          updated_at: new Date().toISOString(),
        })
        .eq("id", c.id);
      if (error) throw error;
      toast.success(`Saved ${c.full_name}.`);
      await load();
    } catch (err) {
      toast.error(errorMessage(err, "Could not save."));
    } finally {
      setSavingId(null);
    }
  }

  async function saveSignup(s: SignupRow) {
    const d = draft(`s${s.id}`);
    setSavingId(`s${s.id}`);
    try {
      const status = d.status ?? s.followup?.status ?? "new";
      const { error } = await supabase.from("onboarding_followups").upsert(
        {
          user_id: s.id,
          status,
          assigned_email: d.assigned ?? s.followup?.assigned_email ?? null,
          notes: d.notes ?? s.followup?.notes ?? null,
          heard_from: s.followup?.heard_from ?? null,
          contacted_at: s.followup?.contacted_at ?? (status !== "new" ? new Date().toISOString() : null),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );
      if (error) throw error;
      toast.success(`Saved ${s.full_name ?? s.email}.`);
      await load();
    } catch (err) {
      toast.error(errorMessage(err, "Could not save."));
    } finally {
      setSavingId(null);
    }
  }

    const statusOptions = tab === "calls" ? CONSULTATION_STATUSES : tab === "signups" ? SIGNUP_STATUSES : [];
  const selectCls = "w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700";

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar role="admin" />
      <div className="flex-1 min-w-0 lg:ml-64 max-lg:pt-16! p-4 sm:p-6 lg:p-10 pt-16 lg:pt-10 max-w-full overflow-x-hidden space-y-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#512d7c]">Onboarding Tracker</h1>
            <p className="text-sm text-slate-500 mt-1">
                            Free consultation calls, new sign-ups and booked assessment calls. Update each person as you go.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void load();
            }}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-[#512d7c] hover:bg-slate-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
                        onClick={() => pickTab("calls")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold border ${
              tab === "calls" ? "bg-[#512d7c] text-white border-[#512d7c]" : "bg-white text-[#512d7c] border-slate-200"
            }`}
          >
            <PhoneCall size={15} /> Consultation calls
            <span className="rounded-full bg-[#f2b42c] text-black text-[11px] px-2 py-0.5">{openCalls}</span>
          </button>
          <button
            type="button"
                        onClick={() => pickTab("signups")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold border ${
              tab === "signups" ? "bg-[#512d7c] text-white border-[#512d7c]" : "bg-white text-[#512d7c] border-slate-200"
            }`}
          >
                        <UserPlus size={15} /> New sign-ups
            <span className="rounded-full bg-[#f2b42c] text-black text-[11px] px-2 py-0.5">{openSignups}</span>
          </button>
          <button
            type="button"
            onClick={() => pickTab("assessments")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold border ${
              tab === "assessments" ? "bg-[#512d7c] text-white border-[#512d7c]" : "bg-white text-[#512d7c] border-slate-200"
            }`}
          >
            <CalendarClock size={15} /> Assessment calls
            <span className="rounded-full bg-[#f2b42c] text-black text-[11px] px-2 py-0.5">{upcomingBookings}</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              aria-label="Search onboarding"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, email, phone…"
              className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2.5 text-sm"
            />
          </div>
                    {tab !== "calls" && (
            <select
              aria-label="Who"
              value={who}
              onChange={(e) => setWho(e.target.value as Who)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold"
            >
              {WHO_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          )}
          <select aria-label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold">
            {tab === "assessments" ? (
              <>
                <option value="upcoming">Upcoming calls</option>
                <option value="past">Past calls</option>
                <option value="all">All</option>
              </>
            ) : (
              <>
                <option value="open">Open (needs action)</option>
                <option value="all">All</option>
              </>
            )}
            {statusOptions.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Loading…</p>
        ) : tab === "calls" ? (
          shownCalls.length === 0 ? (
            <p className="text-sm text-slate-500 bg-white border border-slate-200 rounded-2xl p-6">No consultation calls here.</p>
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {shownCalls.map((c) => {
                const id = `c${c.id}`;
                const d = draft(id);
                const link = wa(c.phone);
                return (
                  <div key={c.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-extrabold text-slate-900">{c.full_name}</h3>
                        <p className="text-xs text-slate-500">Requested {fmtDate(c.created_at)}</p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${STATUS_COLOURS[c.status] ?? ""}`}>
                        {CONSULTATION_STATUSES.find((s) => s.value === c.status)?.label ?? c.status}
                      </span>
                    </div>
                    <div className="rounded-xl bg-purple-50 border border-purple-100 px-3 py-2 text-sm font-bold text-[#512d7c] flex items-center gap-2">
                      {c.call_method === "google_meet" ? <Video size={15} /> : <Phone size={15} />}
                      {c.call_method === "google_meet" ? "Google Meet" : "WhatsApp call"} ·{" "}
                      {new Date(`${c.preferred_date}T12:00:00`).toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short", timeZone: "Africa/Lagos" })} at {c.preferred_time}
                    </div>
                    <dl className="grid grid-cols-[auto,1fr] gap-x-3 gap-y-1 text-xs">
                      <dt className="font-bold text-slate-500">Interested in</dt><dd className="text-slate-800">{c.interested_skill}</dd>
                      {c.education_level && (<><dt className="font-bold text-slate-500">Education</dt><dd className="text-slate-800">{c.education_level}</dd></>)}
                      {c.discipline && (<><dt className="font-bold text-slate-500">Discipline</dt><dd className="text-slate-800">{c.discipline}</dd></>)}
                      {c.institution && (<><dt className="font-bold text-slate-500">School</dt><dd className="text-slate-800">{c.institution}</dd></>)}
                      {c.existing_skills && (<><dt className="font-bold text-slate-500">Skills already</dt><dd className="text-slate-800 whitespace-pre-wrap">{c.existing_skills}</dd></>)}
                      {c.goals && (<><dt className="font-bold text-slate-500">Goals</dt><dd className="text-slate-800 whitespace-pre-wrap">{c.goals}</dd></>)}
                      {c.heard_from && (<><dt className="font-bold text-slate-500">Heard from</dt><dd className="text-slate-800">{c.heard_from}</dd></>)}
                    </dl>
                    <div className="flex flex-wrap gap-2">
                      {link && (
                        <a href={link} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] text-white px-3 py-1.5 text-xs font-bold">
                          <MessageCircle size={13} /> WhatsApp {c.phone}
                        </a>
                      )}
                      <a href={`tel:${c.phone}`} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 text-slate-700 px-3 py-1.5 text-xs font-bold"><Phone size={13} /> Call</a>
                      <a href={`mailto:${c.email}`} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 text-slate-700 px-3 py-1.5 text-xs font-bold"><Mail size={13} /> {c.email}</a>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2">
                      <select aria-label="Call status" className={selectCls} value={d.status ?? c.status} onChange={(e) => setDraft(id, { status: e.target.value })}>
                        {CONSULTATION_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                      <select aria-label="Assigned to" className={selectCls} value={d.assigned ?? c.assigned_email ?? ""} onChange={(e) => setDraft(id, { assigned: e.target.value })}>
                        <option value="">Unassigned</option>
                        {Array.from(new Set([...DEFAULT_TEAM_EMAILS, ...(c.assigned_email ? [c.assigned_email] : [])])).map((e) => <option key={e} value={e}>{e}</option>)}
                      </select>
                    </div>
                    <textarea
                      aria-label="Call notes"
                      rows={2}
                      placeholder="Notes from the call (recommended course, next step…)"
                      value={d.notes ?? c.staff_notes ?? ""}
                      onChange={(e) => setDraft(id, { notes: e.target.value })}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => void saveCall(c)}
                      disabled={savingId === id}
                      className="w-full rounded-lg bg-[#512d7c] text-white py-2 text-xs font-black uppercase tracking-wider hover:bg-[#3f2160] disabled:opacity-60"
                    >
                      {savingId === id ? "Saving…" : "Save"}
                    </button>
                  </div>
                );
              })}
            </div>
          )
                ) : (tab === "signups" ? shownSignups : shownBookings).length === 0 ? (
          <p className="text-sm text-slate-500 bg-white border border-slate-200 rounded-2xl p-6">
            {tab === "signups" ? "No sign-ups here." : "No assessment calls here."}
          </p>
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            {(tab === "signups" ? shownSignups : shownBookings).map((s) => {
              const booking = tab === "assessments" ? (s as BookingRow) : null;
              const id = `s${s.id}`;
              const d = draft(id);
              const st = s.followup?.status ?? "new";
              const phone = booking?.phone || s.whatsapp_number;
              const link = wa(phone);
              const kind = whoOf(s.role);
              const isTutor = kind === "tutor";
              const callIsPast = booking ? new Date(booking.slot).getTime() < loadedAt : false;
              return (
                <div key={s.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-extrabold text-slate-900">{s.full_name || "Unnamed"}</h3>
                      <p className="text-xs text-slate-500">Signed up {fmtDate(s.created_at)}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${STATUS_COLOURS[st] ?? ""}`}>
                        {SIGNUP_STATUSES.find((x) => x.value === st)?.label ?? st}
                      </span>
                                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${WHO_CHIP[kind].cls}`}>
                        {WHO_CHIP[kind].label} · {s.status === "active" && s.role !== "pending_tutor" ? "Approved on LMS" : "Pending"}
                      </span>
                    </div>
                  </div>
                  {booking && (
                    <div
                      className={`rounded-xl border px-3 py-2 text-sm font-bold flex items-center gap-2 ${
                        callIsPast ? "bg-slate-50 border-slate-200 text-slate-600" : "bg-purple-50 border-purple-100 text-[#512d7c]"
                      }`}
                    >
                      <CalendarClock size={15} /> {slotLabel(booking.slot)}
                      {callIsPast && <span className="text-[11px] font-semibold">· past</span>}
                    </div>
                  )}
                  {booking && (
                    <p className="text-xs">
                      <span className="font-bold text-slate-500">Terms / consent: </span>
                      <span className={s.terms_accepted_at ? "font-bold text-emerald-700" : "font-bold text-amber-700"}>
                        {s.terms_accepted_at ? `Agreed ${fmtDate(s.terms_accepted_at)}` : "Not yet agreed"}
                      </span>
                    </p>
                  )}
                  <dl className="grid grid-cols-[auto,1fr] gap-x-3 gap-y-1 text-xs">
                    {s.education_level && (<><dt className="font-bold text-slate-500">Education</dt><dd className="text-slate-800">{s.education_level.replace(/_/g, " ")}</dd></>)}
                    {s.discipline && (<><dt className="font-bold text-slate-500">Discipline</dt><dd className="text-slate-800">{s.discipline}</dd></>)}
                    {s.institution_name && (<><dt className="font-bold text-slate-500">School</dt><dd className="text-slate-800">{s.institution_name}</dd></>)}
                    {s.followup?.heard_from && (<><dt className="font-bold text-slate-500">Heard from</dt><dd className="text-slate-800">{s.followup.heard_from}</dd></>)}
                  </dl>
                  <div className="flex flex-wrap gap-2">
                    {link && (
                      <a href={link} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] text-white px-3 py-1.5 text-xs font-bold">
                                                <MessageCircle size={13} /> WhatsApp {phone}
                      </a>
                    )}
                    {booking && (
                      <a href={`tel:${booking.phone}`} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 text-slate-700 px-3 py-1.5 text-xs font-bold"><Phone size={13} /> Call</a>
                    )}
                    {s.email && (
                      <a href={`mailto:${s.email}`} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 text-slate-700 px-3 py-1.5 text-xs font-bold"><Mail size={13} /> {s.email}</a>
                    )}
                    <a
                                                                  href={`/dashboard/admin/${isTutor ? "tutors" : "students"}?q=${encodeURIComponent(s.email || s.full_name || "")}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-purple-50 text-[#512d7c] px-3 py-1.5 text-xs font-bold"
                    >
                      Open in Admin →
                    </a>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2">
                    <select aria-label="Follow-up status" className={selectCls} value={d.status ?? st} onChange={(e) => setDraft(id, { status: e.target.value })}>
                      {SIGNUP_STATUSES.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}
                    </select>
                    <select aria-label="Assigned to" className={selectCls} value={d.assigned ?? s.followup?.assigned_email ?? ""} onChange={(e) => setDraft(id, { assigned: e.target.value })}>
                      <option value="">Unassigned</option>
                      {Array.from(new Set([...DEFAULT_TEAM_EMAILS, ...(s.followup?.assigned_email ? [s.followup.assigned_email] : [])])).map((e) => <option key={e} value={e}>{e}</option>)}
                    </select>
                  </div>
                  <textarea
                    aria-label="Follow-up notes"
                    rows={2}
                    placeholder="Notes (assessment result, recommended course, next step…)"
                    value={d.notes ?? s.followup?.notes ?? ""}
                    onChange={(e) => setDraft(id, { notes: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => void saveSignup(s)}
                    disabled={savingId === id}
                    className="w-full rounded-lg bg-[#512d7c] text-white py-2 text-xs font-black uppercase tracking-wider hover:bg-[#3f2160] disabled:opacity-60"
                  >
                    {savingId === id ? "Saving…" : "Save"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
