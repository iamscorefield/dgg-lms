"use client";
// Admin learning-progress view: summary, search and filters, one card per
// learner with a bar for each course, teens grouped under their parent.
// Refreshes the data every 20 seconds (pause button available).
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Pause, Play, Search, Users, GraduationCap, Activity, Trophy, Send, X } from "lucide-react";
import type { Learner, LearnerCourse, PackageKey } from "@/lib/admin-progress";
import { PACKAGE_LABEL } from "@/lib/admin-progress-labels";

const REFRESH_MS = 20_000;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const when = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Africa/Lagos",
      })
    : "Not started yet";

const timeOnly = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "Africa/Lagos" });

function barColour(pct: number) {
  if (pct >= 100) return "bg-emerald-500";
  if (pct >= 60) return "bg-[#512d7c]";
  if (pct >= 25) return "bg-[#8a5cc2]";
  return "bg-[#f2b42c]";
}

function Bar({ pct, thin = false }: { pct: number; thin?: boolean }) {
  return (
    <div className={`w-full overflow-hidden rounded-full bg-slate-100 ${thin ? "h-1.5" : "h-2.5"}`}>
      <div className={`h-full rounded-full transition-all duration-700 ${barColour(pct)}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

const PKG_ORDER: PackageKey[] = ["free", "prep", "business", "main", "teen_free", "teen_prep", "teen_main"];

type Kind = "all" | "student" | "teen";
type Sort = "recent" | "high" | "low" | "name";

export default function ProgressClient({
  learners,
  loadedAt,
  initialQuery = "",
}: {
  learners: Learner[];
  loadedAt: string;
  initialQuery?: string;
}) {
  const router = useRouter();
  const [kind, setKind] = useState<Kind>("all");
  const [pkg, setPkg] = useState<"all" | PackageKey>("all");
    const [q, setQ] = useState(initialQuery);
  const [sort, setSort] = useState<Sort>("recent");
  const [live, setLive] = useState(true);
  // Coming from "See progress" on Manage Students: open that learner's card straight away.
  const [open, setOpen] = useState<Set<string>>(() => {
    const t = initialQuery.trim().toLowerCase();
    if (!t) return new Set();
    return new Set(learners.filter((l) => [l.email, l.name].some((v) => v && v.toLowerCase() === t)).map((l) => l.id));
  });

  // Live: re-load the data from the server every 20 seconds.
  useEffect(() => {
    if (!live) return;
    const t = window.setInterval(() => router.refresh(), REFRESH_MS);
    return () => window.clearInterval(t);
  }, [live, router]);

  const now = new Date(loadedAt).getTime();

  const stats = useMemo(() => {
    const withCourses = learners.filter((l) => l.courses.length);
    return {
      students: learners.filter((l) => l.kind === "student").length,
      teens: learners.filter((l) => l.kind === "teen").length,
      activeWeek: learners.filter((l) => l.lastActive && now - new Date(l.lastActive).getTime() < WEEK_MS).length,
      completed: learners.reduce((s, l) => s + l.coursesCompleted, 0),
      avg: withCourses.length ? Math.round(withCourses.reduce((s, l) => s + l.overallPct, 0) / withCourses.length) : 0,
    };
  }, [learners, now]);

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = learners
      .filter((l) => kind === "all" || l.kind === kind)
      .filter((l) => pkg === "all" || l.courses.some((c) => c.pkg === pkg))
      .filter(
        (l) =>
          !term ||
          [l.name, l.email, l.username, l.parentName, ...l.courses.map((c) => c.title)]
            .filter(Boolean)
            .some((v) => String(v).toLowerCase().includes(term))
      )
      .map((l) => {
        if (pkg === "all") return l;
        // Filtered to one package: the card's bar and counts follow that package only.
        const cs = l.courses.filter((c) => c.pkg === pkg);
        return {
          ...l,
          courses: cs,
          overallPct: cs.length ? Math.round(cs.reduce((s, c) => s + c.pct, 0) / cs.length) : 0,
          coursesCompleted: cs.filter((c) => c.status === "completed").length,
        };
      });
    const by: Record<Sort, (a: Learner, b: Learner) => number> = {
      recent: (a, b) => (b.lastActive ?? "").localeCompare(a.lastActive ?? ""),
      high: (a, b) => b.overallPct - a.overallPct,
      low: (a, b) => a.overallPct - b.overallPct,
      name: (a, b) => a.name.localeCompare(b.name),
    };
    return [...list].sort(by[sort]);
  }, [learners, kind, pkg, q, sort]);

  const students = shown.filter((l) => l.kind === "student");
  // Teens grouped under their parent.
  const families = useMemo(() => {
    const m = new Map<string, { parentName: string; kids: Learner[] }>();
    for (const t of shown.filter((l) => l.kind === "teen")) {
      const key = t.parentId ?? "none";
      const f = m.get(key) ?? { parentName: t.parentName ?? "Parent", kids: [] };
      f.kids.push(t);
      m.set(key, f);
    }
    return Array.from(m.values());
  }, [shown]);

  const toggle = (id: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const expandAll = () => setOpen(new Set(shown.map((l) => l.id)));
  const collapseAll = () => setOpen(new Set());

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: "Students", value: stats.students, sub: `${stats.teens} teen learner${stats.teens === 1 ? "" : "s"}`, Icon: Users },
          { label: "Active this week", value: stats.activeWeek, sub: "read a lesson or took a quiz", Icon: Activity },
          { label: "Courses completed", value: stats.completed, sub: "all modules and quizzes done", Icon: Trophy },
          { label: "Average progress", value: `${stats.avg}%`, sub: "across courses they're in", Icon: GraduationCap },
        ].map(({ label, value, sub, Icon }) => (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
              <Icon className="h-4 w-4 text-[#f2b42c]" />
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#512d7c]">{value}</p>
            <p className="mt-0.5 text-xs text-slate-500">{sub}</p>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "student", "teen"] as Kind[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition cursor-pointer ${
                kind === k ? "bg-[#512d7c] text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {k === "all" ? "Everyone" : k === "student" ? "Students" : "Teens (by parent)"}
            </button>
          ))}
          <span className="ml-auto inline-flex items-center gap-2 text-xs text-slate-500">
            <span className={`h-2 w-2 rounded-full ${live ? "bg-emerald-500 animate-pulse" : "bg-slate-300"}`} />
            {live ? "Live" : "Paused"} · updated {timeOnly(loadedAt)}
            <button
              type="button"
              onClick={() => setLive((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              {live ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {live ? "Pause" : "Resume"}
            </button>
          </span>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search a name, email, username, parent or course"
              className="w-full rounded-xl border border-slate-300 py-2.5 pl-9 pr-3 text-sm text-slate-900 focus:border-[#512d7c] focus:outline-none focus:ring-4 focus:ring-[#512d7c]/10"
            />
          </label>
          <select
            value={pkg}
            onChange={(e) => setPkg(e.target.value as "all" | PackageKey)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"
            aria-label="Package"
          >
            <option value="all">All packages</option>
            {PKG_ORDER.map((p) => (
              <option key={p} value={p}>
                {PACKAGE_LABEL[p]}
              </option>
            ))}
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900"
            aria-label="Sort"
          >
            <option value="recent">Most recently active</option>
            <option value="high">Highest progress</option>
            <option value="low">Lowest progress</option>
            <option value="name">Name A–Z</option>
          </select>
        </div>
        <div className="flex gap-3 text-xs font-semibold text-[#512d7c]">
          <button type="button" onClick={expandAll} className="hover:underline cursor-pointer">
            Open all
          </button>
          <button type="button" onClick={collapseAll} className="hover:underline cursor-pointer">
            Close all
          </button>
          <span className="ml-auto font-normal text-slate-500">
            Showing {shown.length} learner{shown.length === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      {shown.length === 0 && (
        <p className="rounded-2xl border bg-white p-8 text-center text-sm text-slate-500">No learners match these filters.</p>
      )}

      {kind !== "teen" && students.length > 0 && (
        <section className="space-y-3">
          {kind === "all" && <h2 className="text-lg font-bold text-[#512d7c]">Students</h2>}
          {students.map((l) => (
            <LearnerCard key={l.id} l={l} open={open.has(l.id)} onToggle={() => toggle(l.id)} />
          ))}
        </section>
      )}

      {kind !== "student" && families.length > 0 && (
        <section className="space-y-4">
          {kind === "all" && <h2 className="text-lg font-bold text-[#512d7c]">Teen Programme</h2>}
          {families.map((f) => (
            <div key={f.parentName + f.kids[0].id} className="rounded-2xl border border-[#f2b42c]/40 bg-[#f2b42c]/5 p-3 sm:p-4 space-y-3">
              <p className="text-sm font-bold text-slate-800">
                Parent: {f.parentName}{" "}
                <span className="font-normal text-slate-500">
                  · {f.kids.length} child{f.kids.length === 1 ? "" : "ren"}
                </span>
              </p>
              {f.kids.map((l) => (
                <LearnerCard key={l.id} l={l} open={open.has(l.id)} onToggle={() => toggle(l.id)} />
              ))}
            </div>
          ))}
        </section>
      )}
    </div>
  );
}

function LearnerCard({ l, open, onToggle }: { l: Learner; open: boolean; onToggle: () => void }) {
  const groups = PKG_ORDER.map((p) => ({ pkg: p, courses: l.courses.filter((c) => c.pkg === p) })).filter((g) => g.courses.length);
  const [reporting, setReporting] = useState(false);
  return (
    <article className="rounded-2xl border border-slate-200 bg-white">
      {reporting && <ReportModal l={l} onClose={() => setReporting(false)} />}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center gap-3 p-4 text-left cursor-pointer"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#512d7c]/10 font-bold text-[#512d7c]">
          {l.name.charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2">
            <span className="truncate font-bold text-slate-900">{l.name}</span>
            {l.status && l.status !== "active" && (
              <span className="rounded-full bg-amber-100 px-2 text-[11px] font-semibold capitalize text-amber-900">
                {l.status.replace(/_/g, " ")}
              </span>
            )}
          </span>
          <span className="block truncate text-xs text-slate-500">
            {l.kind === "teen" ? `@${l.username}` : l.email} · last active {when(l.lastActive)}
          </span>
          <span className="mt-2 flex items-center gap-3">
            <Bar pct={l.overallPct} />
            <span className="w-10 shrink-0 text-right text-sm font-bold text-[#512d7c]">{l.overallPct}%</span>
          </span>
        </span>
        <span className="hidden sm:block shrink-0 text-right text-xs text-slate-500">
          {l.courses.length} course{l.courses.length === 1 ? "" : "s"}
          <br />
          {l.coursesCompleted} completed
        </span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-slate-400 transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="border-t border-slate-100 px-4 pb-4 pt-3 space-y-4">
          {/* Free courses are open to everyone, so every learner has something to report on. */}
          {(
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setReporting(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#512d7c] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#3f2261] cursor-pointer border-0"
              >
                <Send className="h-3.5 w-3.5" /> Send progress report
              </button>
            </div>
          )}
          {groups.length === 0 ? (
            <p className="text-sm text-slate-500">Not in any course yet.</p>
          ) : (
            groups.map((g) => (
              <div key={g.pkg}>
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">{PACKAGE_LABEL[g.pkg]}</p>
                <ul className="space-y-2.5">
                  {g.courses.map((c) => (
                    <CourseRow key={c.id} c={c} />
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>
      )}
    </article>
  );
}

function CourseRow({ c }: { c: LearnerCourse }) {
  return (
    <li className="rounded-xl bg-slate-50 p-3">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold text-slate-800">{c.title}</p>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
            c.status === "completed"
              ? "bg-emerald-100 text-emerald-800"
              : c.status === "in_progress"
              ? "bg-[#512d7c]/10 text-[#512d7c]"
              : "bg-slate-200 text-slate-600"
          }`}
        >
          {c.status === "completed" ? "Completed" : c.status === "in_progress" ? "In progress" : "Not started"}
        </span>
      </div>
      <div className="mt-2 flex items-center gap-3">
        <Bar pct={c.pct} thin />
        <span className="w-10 shrink-0 text-right text-sm font-bold text-slate-700">{c.pct}%</span>
      </div>
      <p className="mt-1 text-xs text-slate-500">
        {c.doneModules} of {c.totalModules} modules done · {c.lessonsRead} of {c.totalLessons} lessons read
        {c.lastActive ? ` · last activity ${when(c.lastActive)}` : ""}
                {c.paymentPending ? " · payment not finished" : !c.enrolled ? " · trying it (not enrolled)" : ""}
      </p>
    </li>
  );
}

// Admin picks a package (or All), writes a short note, previews the PDF and
// sends it: a message in Messages with the PDF attached, plus the PDF by email.
// Teens: choose teen and parent, parent only, or teen only (the email goes to the parent).
type PkgOption = { key: string; label: string; courses: string[] };

function ReportModal({ l, onClose }: { l: Learner; onClose: () => void }) {
  const [pkgs, setPkgs] = useState<PkgOption[] | null>(null);
  const [scope, setScope] = useState("all");
  const [note, setNote] = useState("");
  const [email, setEmail] = useState(true);
  const [to, setTo] = useState<"both" | "parent" | "learner">("both");
  const [busy, setBusy] = useState<"" | "pdf" | "send">("");
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  useEffect(() => {
    let live = true;
    fetch(`/api/admin/progress-report?learner=${encodeURIComponent(l.id)}`)
      .then((r) => r.json())
      .then((j) => {
        if (!live) return;
        if (!j.ok) return setError(j.error || "Could not load this learner's courses.");
        setPkgs(j.packages);
        setScope(j.packages.length === 1 ? j.packages[0].key : "all");
      })
      .catch(() => live && setError("Could not load this learner's courses."));
    return () => {
      live = false;
    };
  }, [l.id]);

  const payload = (extra: object) =>
    JSON.stringify({ learnerId: l.id, scope, note, email, to, ...extra });

  async function previewPdf() {
    setBusy("pdf");
    setError("");
    // Open the tab now (browsers block pop-ups opened after a wait).
    const tab = window.open("", "_blank");
    try {
      const res = await fetch("/api/admin/progress-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload({ preview: "pdf" }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Could not make the PDF.");
      const url = URL.createObjectURL(await res.blob());
      if (tab) tab.location.href = url;
      else window.location.assign(url);
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (e) {
      tab?.close();
      setError(e instanceof Error ? e.message : "Could not make the PDF.");
    } finally {
      setBusy("");
    }
  }

  async function send() {
    setBusy("send");
    setError("");
    try {
      const res = await fetch("/api/admin/progress-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload({}),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "Something went wrong.");
      const who =
        l.kind !== "teen" ? l.name : j.to === "parent" ? "the parent" : j.to === "learner" ? l.name : `${l.name} and the parent`;
      setDone(
        `Sent to ${who} in Messages, with the PDF attached.` +
          (j.attached < j.sent ? " (The PDF couldn't be attached to every message.)" : "") +
          (j.emailed
            ? ` The PDF was also emailed to ${j.emailTo === "parent" ? "the parent" : l.name}.`
            : email && !(l.kind === "teen" && to === "learner")
            ? " The email couldn't be sent (no working email address on file)."
            : "")
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy("");
    }
  }

  const options: PkgOption[] = pkgs
    ? pkgs.length > 1
      ? [...pkgs, { key: "all", label: "All", courses: pkgs.flatMap((p) => p.courses) }]
      : pkgs
    : [];
  const chosen = options.find((o) => o.key === scope);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Send progress report to ${l.name}`}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90dvh] w-full max-w-xl flex-col rounded-3xl bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-5">
          <div>
            <h3 className="text-lg font-black text-[#512d7c]">Send progress report</h3>
            <p className="text-xs text-slate-500">
              {l.name}
              {l.kind === "teen" ? ` · parent: ${l.parentName ?? "on file"}` : ""} · message with the PDF, plus email
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer border-0 bg-transparent">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto p-5">
          {done ? (
            <p className="rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">{done}</p>
          ) : (
            <>
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Which courses?</p>
                {pkgs === null && !error ? (
                  <p className="text-sm text-slate-500">Loading...</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {options.map((o) => (
                      <button
                        key={o.key}
                        type="button"
                        onClick={() => setScope(o.key)}
                        aria-pressed={scope === o.key}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                          scope === o.key ? "border-[#512d7c] bg-[#512d7c] text-white" : "border-slate-200 bg-white text-slate-700"
                        }`}
                      >
                        {o.label} · {o.courses.length}
                      </button>
                    ))}
                  </div>
                )}
                {chosen && (
                  <p className="mt-2 text-xs text-slate-500">
                    {chosen.courses.length} course{chosen.courses.length === 1 ? "" : "s"}: {chosen.courses.join(", ")}
                  </p>
                )}
              </div>
              <label className="block">
                <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">Short note (shown at the top)</span>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={1000}
                  rows={3}
                  placeholder="e.g. We've looked at your progress. Good start! Please watch the videos and finish the Module 2 quizzes this week."
                  className="w-full rounded-xl border border-slate-200 p-3 text-sm focus:border-[#512d7c] focus:outline-none"
                />
              </label>
              {l.kind === "teen" && (
                <div>
                  <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Send to</p>
                  <div className="flex flex-wrap gap-2">
                    {([
                      ["both", "Teen and parent"],
                      ["parent", "Parent only"],
                      ["learner", "Teen only"],
                    ] as const).map(([k, label]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setTo(k)}
                        aria-pressed={to === k}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                          to === k ? "border-[#512d7c] bg-[#512d7c] text-white" : "border-slate-200 bg-white text-slate-700"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={email && !(l.kind === "teen" && to === "learner")}
                  disabled={l.kind === "teen" && to === "learner"}
                  onChange={(e) => setEmail(e.target.checked)}
                  className="h-4 w-4 accent-[#512d7c]"
                />
                Also email the PDF{l.kind === "teen" ? " to the parent" : ""}
              </label>
              {error && <p className="text-sm font-semibold text-red-600">{error}</p>}
            </>
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 p-4">
          {done ? (
            <button type="button" onClick={onClose} className="rounded-xl bg-[#512d7c] px-4 py-2 text-sm font-bold text-white cursor-pointer border-0">
              Close
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={!!busy || !chosen}
                onClick={previewPdf}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-[#512d7c] disabled:opacity-50 cursor-pointer"
              >
                {busy === "pdf" ? "Making PDF..." : "Preview PDF"}
              </button>
              <button
                type="button"
                disabled={!!busy || !chosen}
                onClick={send}
                className="inline-flex items-center gap-2 rounded-xl bg-[#512d7c] px-4 py-2 text-sm font-bold text-white disabled:opacity-50 cursor-pointer border-0"
              >
                <Send className="h-4 w-4" /> {busy === "send" ? "Sending..." : "Send report"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
