"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDownWideNarrow,
  BookOpen,
  Briefcase,
  CircleCheck,
  CircleDashed,
  ClipboardCheck,
  Clock,
  Eye,
  EyeOff,
  Gift,
  GraduationCap,
  Layers,
  LayoutGrid,
  List,
  LoaderCircle,
  Pencil,
  Plus,
  Presentation,
  Rocket,
  Search,
  Sparkles,
  Star,
  Trash2,
  TriangleAlert,
  Users,
  X,
} from "lucide-react";
import { createBrowser } from "@/lib/supabase-client";
import { errorMessage } from "@/lib/errors";

export type AdminCourse = {
  id: number;
  title: string;
  short_description: string | null;
  category: string | null;
  level: string | null;
  course_type: string | null;
  price: number | null;
  basic_price: number | null;
  standard_price: number | null;
  advance_price: number | null;
  is_free: boolean | null;
  is_featured: boolean | null;
  status: string | null;
  duration_weeks: number | null;
  thumbnail_url: string | null;
  created_at: string | null;
  modules: number;
  slides: number;
  questions: number;
  students: number;
};

type Track = "free" | "prep" | "business" | "main" | "other";
type TrackFilter = "all" | Track;
type StatusFilter = "all" | "published" | "draft";
type SortKey = "track" | "newest" | "title" | "students" | "readiness";

const TRACKS: Record<
  Track,
  { label: string; order: number; icon: typeof Gift; gradient: string; chip: string; ring: string }
> = {
  free: {
    label: "Free",
    order: 0,
    icon: Gift,
    gradient: "from-emerald-500 to-teal-600",
    chip: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    ring: "ring-emerald-500",
  },
  prep: {
    label: "Prep",
    order: 1,
    icon: Rocket,
    gradient: "from-sky-500 to-indigo-600",
    chip: "bg-sky-50 text-sky-700 ring-sky-200",
    ring: "ring-sky-500",
  },
  business: {
    label: "Business",
    order: 2,
    icon: Briefcase,
    gradient: "from-amber-400 to-orange-600",
    chip: "bg-amber-50 text-amber-800 ring-amber-200",
    ring: "ring-amber-500",
  },
  main: {
    label: "Main",
    order: 3,
    icon: GraduationCap,
    gradient: "from-[#6b3fa0] to-[#3b1f5c]",
    chip: "bg-purple-50 text-[#512d7c] ring-purple-200",
    ring: "ring-[#512d7c]",
  },
  other: {
    label: "Other",
    order: 4,
    icon: BookOpen,
    gradient: "from-slate-500 to-slate-700",
    chip: "bg-slate-100 text-slate-700 ring-slate-200",
    ring: "ring-slate-500",
  },
};

function trackOf(c: AdminCourse): Track {
  const t = (c.course_type || "").toLowerCase();
  if (t === "free" || t === "prep" || t === "business" || t === "main") return t;
  if (c.is_free) return "free";
  return "other";
}

/** 0–3: has modules, has lesson slides, has assessment questions. */
function readiness(c: AdminCourse): number {
  return (c.modules > 0 ? 1 : 0) + (c.slides > 0 ? 1 : 0) + (c.questions > 0 ? 1 : 0);
}

const naira = new Intl.NumberFormat("en-NG", { maximumFractionDigits: 0 });
function shortNaira(n: number): string {
  if (n >= 1000 && n % 1000 === 0) return `₦${naira.format(n / 1000)}k`;
  return `₦${naira.format(n)}`;
}

function priceLabel(c: AdminCourse): { main: string; sub?: string } {
  const track = trackOf(c);
  if (c.is_free || track === "free") return { main: "Free" };
  const tiers = [c.basic_price, c.standard_price, c.advance_price].map(Number).filter((n) => n > 0);
  if (tiers.length > 1) {
    return {
      main: `${shortNaira(Math.min(...tiers))} – ${shortNaira(Math.max(...tiers))}`,
      sub: `Basic ${shortNaira(Number(c.basic_price) || 0)} · Standard ${shortNaira(
        Number(c.standard_price) || 0
      )} · Advance ${shortNaira(Number(c.advance_price) || 0)}`,
    };
  }
  const single = Number(c.price) || tiers[0] || 0;
  if (single > 0) return { main: `₦${naira.format(single)}` };
  if (track === "prep" || track === "business") return { main: "Track bundle", sub: "Priced as part of the track" };
  return { main: "—" };
}

function isPublished(c: AdminCourse) {
  return (c.status || "").toLowerCase() === "published";
}

export default function CourseManager({
  initialCourses,
  loadError,
}: {
  initialCourses: AdminCourse[];
  loadError: string | null;
}) {
  const router = useRouter();
  const [courses, setCourses] = useState<AdminCourse[]>(initialCourses);
  const [track, setTrack] = useState<TrackFilter>("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<SortKey>("track");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [toast, setToast] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [deleting, setDeleting] = useState<AdminCourse | null>(null);
  const [, startTransition] = useTransition();

  function flash(kind: "ok" | "error", text: string) {
    setToast({ kind, text });
    window.setTimeout(() => setToast((t) => (t?.text === text ? null : t)), 3500);
  }

  // ------------------------------------------------------------ stats
  const stats = useMemo(() => {
    const byTrack: Record<Track, number> = { free: 0, prep: 0, business: 0, main: 0, other: 0 };
    let published = 0;
    let ready = 0;
    let students = 0;
    let slides = 0;
    let questions = 0;
    for (const c of courses) {
      byTrack[trackOf(c)] += 1;
      if (isPublished(c)) published += 1;
      if (readiness(c) === 3) ready += 1;
      students += c.students;
      slides += c.slides;
      questions += c.questions;
    }
    return { byTrack, published, drafts: courses.length - published, ready, students, slides, questions };
  }, [courses]);

  // ------------------------------------------------------------ filtering
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = courses.filter((c) => {
      if (track !== "all" && trackOf(c) !== track) return false;
      if (status === "published" && !isPublished(c)) return false;
      if (status === "draft" && isPublished(c)) return false;
      if (!q) return true;
      return [c.title, c.short_description, c.category, c.level]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
    const byTitle = (a: AdminCourse, b: AdminCourse) => a.title.localeCompare(b.title);
    list.sort((a, b) => {
      switch (sort) {
        case "newest":
          return (b.created_at || "").localeCompare(a.created_at || "");
        case "title":
          return byTitle(a, b);
        case "students":
          return b.students - a.students || byTitle(a, b);
        case "readiness":
          return readiness(a) - readiness(b) || byTitle(a, b);
        default:
          return TRACKS[trackOf(a)].order - TRACKS[trackOf(b)].order || a.id - b.id;
      }
    });
    return list;
  }, [courses, track, status, sort, query]);

  // ------------------------------------------------------------ actions
  async function updateCourse(c: AdminCourse, patch: { status?: string; is_featured?: boolean }, okText: string) {
    setBusyId(c.id);
    try {
      const { error } = await createBrowser().from("courses").update(patch).eq("id", c.id);
      if (error) throw error;
      setCourses((prev) => prev.map((x) => (x.id === c.id ? { ...x, ...patch } : x)));
      flash("ok", okText);
      startTransition(() => router.refresh());
    } catch (err) {
      flash("error", errorMessage(err, "Could not update the course."));
    } finally {
      setBusyId(null);
    }
  }

  const togglePublish = (c: AdminCourse) =>
    updateCourse(
      c,
      { status: isPublished(c) ? "draft" : "published" },
      isPublished(c) ? `“${c.title}” moved to draft — students can no longer see it.` : `“${c.title}” is now live.`
    );

  const toggleFeatured = (c: AdminCourse) =>
    updateCourse(c, { is_featured: !c.is_featured }, c.is_featured ? "Removed from featured." : "Marked as featured.");

  function onDeleted(id: number, title: string) {
    setCourses((prev) => prev.filter((c) => c.id !== id));
    setDeleting(null);
    flash("ok", `“${title}” was deleted.`);
    startTransition(() => router.refresh());
  }

  const trackTabs: { key: TrackFilter; label: string; count: number }[] = [
    { key: "all", label: "All courses", count: courses.length },
    ...(["free", "prep", "business", "main"] as const).map((t) => ({
      key: t,
      label: TRACKS[t].label,
      count: stats.byTrack[t],
    })),
    ...(stats.byTrack.other > 0 ? [{ key: "other" as const, label: "Other", count: stats.byTrack.other }] : []),
  ];

  return (
    <div className="mx-auto max-w-7xl">
      {/* ================================================= hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#512d7c] via-[#43246a] to-[#2a1545] p-6 sm:p-8 text-white shadow-xl shadow-purple-900/20">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#f2b42c]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-fuchsia-400/10 blur-3xl" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f2b42c] ring-1 ring-white/15">
              <Sparkles className="h-3.5 w-3.5" /> Course Studio
            </p>
            <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight">Manage Courses</h1>
            <p className="mt-2 max-w-xl text-sm text-purple-100/80">
              Every track in one place — publish, feature, edit and check that each course has its modules,
              lesson slides and assessments ready.
            </p>
          </div>
          <Link
            href="/dashboard/admin/courses/new"
            className="inline-flex items-center justify-center gap-2 self-start rounded-2xl bg-[#f2b42c] px-5 py-3 text-sm font-bold text-[#2a1545] shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:bg-[#ffc443] lg:self-auto"
          >
            <Plus className="h-4 w-4" strokeWidth={3} /> New Course
          </Link>
        </div>

        <div className="relative mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          <HeroStat label="Total courses" value={courses.length} hint={`${stats.published} live · ${stats.drafts} draft`} icon={BookOpen} />
          <HeroStat
            label="Content ready"
            value={`${stats.ready}/${courses.length}`}
            hint="modules + slides + quizzes"
            icon={CircleCheck}
            progress={courses.length ? stats.ready / courses.length : 0}
          />
          <HeroStat label="Lesson slides" value={naira.format(stats.slides)} hint={`${naira.format(stats.questions)} quiz questions`} icon={Presentation} />
          <HeroStat label="Paid enrollments" value={naira.format(stats.students)} hint="across all courses" icon={Users} />
        </div>
      </section>

      {loadError && (
        <div className="mt-6 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <TriangleAlert className="h-4 w-4" /> {loadError}
        </div>
      )}

      {/* ================================================= toolbar */}
      <section className="sticky top-[var(--dash-header-h,0px)] z-10 -mx-4 mt-6 bg-[#f7f5fa]/85 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
        <div className="flex flex-col gap-3">
          <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            {trackTabs.map((t) => {
              const active = track === t.key;
              const Icon = t.key === "all" ? Layers : TRACKS[t.key].icon;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTrack(t.key)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                    active
                      ? "bg-[#512d7c] text-white shadow-md shadow-purple-900/20"
                      : "bg-white text-slate-600 ring-1 ring-slate-200 hover:text-[#512d7c] hover:ring-purple-300"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {t.label}
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {t.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <label className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by title, category or level…"
                className="w-full rounded-2xl border-0 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-800 shadow-sm ring-1 ring-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#512d7c]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </label>

            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-2xl bg-white p-1 shadow-sm ring-1 ring-slate-200">
                {(["all", "published", "draft"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatus(s)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold capitalize transition ${
                      status === s ? "bg-[#512d7c] text-white" : "text-slate-500 hover:text-[#512d7c]"
                    }`}
                  >
                    {s === "all" ? "Any status" : s}
                  </button>
                ))}
              </div>

              <label className="relative">
                <ArrowDownWideNarrow className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  aria-label="Sort courses"
                  className="appearance-none rounded-2xl border-0 bg-white py-2.5 pl-9 pr-8 text-xs font-semibold text-slate-600 shadow-sm ring-1 ring-slate-200 focus:outline-none focus:ring-2 focus:ring-[#512d7c]"
                >
                  <option value="track">Track order</option>
                  <option value="newest">Newest first</option>
                  <option value="title">Title A–Z</option>
                  <option value="students">Most students</option>
                  <option value="readiness">Needs content first</option>
                </select>
              </label>

              <div className="inline-flex rounded-2xl bg-white p-1 shadow-sm ring-1 ring-slate-200">
                <button
                  type="button"
                  onClick={() => setView("grid")}
                  aria-label="Grid view"
                  className={`rounded-xl p-1.5 transition ${view === "grid" ? "bg-[#512d7c] text-white" : "text-slate-400 hover:text-[#512d7c]"}`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setView("list")}
                  aria-label="List view"
                  className={`rounded-xl p-1.5 transition ${view === "list" ? "bg-[#512d7c] text-white" : "text-slate-400 hover:text-[#512d7c]"}`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <p className="mt-2 mb-4 text-xs font-medium text-slate-500">
        Showing {visible.length} of {courses.length} course{courses.length === 1 ? "" : "s"}
      </p>

      {/* ================================================= results */}
      {courses.length === 0 && !loadError ? (
        <EmptyState
          title="No courses yet"
          text="Create your first course to start building your tracks."
          action={
            <Link
              href="/dashboard/admin/courses/new"
              className="inline-flex items-center gap-2 rounded-2xl bg-[#512d7c] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#43246a]"
            >
              <Plus className="h-4 w-4" /> New Course
            </Link>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState
          title="No matching courses"
          text="Try another track, status or search term."
          action={
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setTrack("all");
                setStatus("all");
              }}
              className="rounded-2xl bg-white px-5 py-2.5 text-sm font-bold text-[#512d7c] ring-1 ring-purple-200 hover:bg-purple-50"
            >
              Clear filters
            </button>
          }
        />
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {visible.map((c) => (
            <CourseCard
              key={c.id}
              course={c}
              busy={busyId === c.id}
              onTogglePublish={() => togglePublish(c)}
              onToggleFeatured={() => toggleFeatured(c)}
              onDelete={() => setDeleting(c)}
            />
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
          {visible.map((c) => (
            <CourseRow
              key={c.id}
              course={c}
              busy={busyId === c.id}
              onTogglePublish={() => togglePublish(c)}
              onToggleFeatured={() => toggleFeatured(c)}
              onDelete={() => setDeleting(c)}
            />
          ))}
        </div>
      )}

      {deleting && (
        <DeleteDialog
          course={deleting}
          onClose={() => setDeleting(null)}
          onDeleted={onDeleted}
          onUnpublish={async () => {
            const c = deleting;
            setDeleting(null);
            if (isPublished(c)) await togglePublish(c);
          }}
        />
      )}

      {toast && (
        <div
          role="status"
          className={`fixed bottom-6 left-1/2 z-50 flex max-w-[90vw] -translate-x-1/2 items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold shadow-2xl ${
            toast.kind === "ok" ? "bg-[#2a1545] text-white" : "bg-red-600 text-white"
          }`}
        >
          {toast.kind === "ok" ? <CircleCheck className="h-4 w-4 text-[#f2b42c]" /> : <TriangleAlert className="h-4 w-4" />}
          {toast.text}
        </div>
      )}
    </div>
  );
}

// ==================================================================== pieces

function HeroStat({
  label,
  value,
  hint,
  icon: Icon,
  progress,
}: {
  label: string;
  value: string | number;
  hint: string;
  icon: typeof Gift;
  progress?: number;
}) {
  return (
    <div className="rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/10 backdrop-blur-sm">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-purple-100/70">{label}</p>
        <Icon className="h-4 w-4 text-[#f2b42c]" />
      </div>
      <p className="mt-2 text-2xl font-extrabold tabular-nums">{value}</p>
      {progress !== undefined ? (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15">
          <div className="h-full rounded-full bg-[#f2b42c] transition-all" style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
      ) : null}
      <p className="mt-1.5 text-[11px] text-purple-100/60">{hint}</p>
    </div>
  );
}

function TrackBadge({ course, onDark = false }: { course: AdminCourse; onDark?: boolean }) {
  const t = TRACKS[trackOf(course)];
  const Icon = t.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${
        onDark ? "bg-white/15 text-white ring-1 ring-white/25" : `ring-1 ${t.chip}`
      }`}
    >
      <Icon className="h-3 w-3" /> {t.label}
    </span>
  );
}

function StatusPill({ course }: { course: AdminCourse }) {
  return isPublished(course) ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" /> Live
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold capitalize text-slate-600 ring-1 ring-slate-200">
      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" /> {course.status || "draft"}
    </span>
  );
}

function ReadinessChecks({ course }: { course: AdminCourse }) {
  const items = [
    { label: "Modules", value: course.modules, icon: Layers },
    { label: "Slides", value: course.slides, icon: Presentation },
    { label: "Quiz Qs", value: course.questions, icon: ClipboardCheck },
  ];
  const score = readiness(course);
  return (
    <div>
      <div className="grid grid-cols-3 gap-2">
        {items.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className={`rounded-xl px-2.5 py-2 ring-1 ${
              value > 0 ? "bg-slate-50 ring-slate-200" : "border border-dashed border-amber-300 bg-amber-50/60 ring-transparent"
            }`}
          >
            <div className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              <Icon className="h-3 w-3" /> {label}
            </div>
            <p className={`mt-0.5 text-base font-extrabold tabular-nums ${value > 0 ? "text-slate-800" : "text-amber-600"}`}>
              {value > 0 ? naira.format(value) : "—"}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-2">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all ${score === 3 ? "bg-emerald-500" : score === 0 ? "bg-slate-300" : "bg-[#f2b42c]"}`}
            style={{ width: `${(score / 3) * 100}%` }}
          />
        </div>
        <span
          className={`inline-flex items-center gap-1 text-[11px] font-bold ${score === 3 ? "text-emerald-600" : "text-amber-600"}`}
        >
          {score === 3 ? <CircleCheck className="h-3.5 w-3.5" /> : <CircleDashed className="h-3.5 w-3.5" />}
          {score === 3 ? "Content ready" : "Needs content"}
        </span>
      </div>
    </div>
  );
}

type ItemProps = {
  course: AdminCourse;
  busy: boolean;
  onTogglePublish: () => void;
  onToggleFeatured: () => void;
  onDelete: () => void;
};

function IconButton({
  label,
  onClick,
  disabled,
  danger,
  active,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ring-1 transition disabled:opacity-50 ${
        danger
          ? "bg-white text-slate-400 ring-slate-200 hover:bg-red-50 hover:text-red-600 hover:ring-red-200"
          : active
          ? "bg-amber-50 text-amber-500 ring-amber-200 hover:bg-amber-100"
          : "bg-white text-slate-500 ring-slate-200 hover:bg-purple-50 hover:text-[#512d7c] hover:ring-purple-200"
      }`}
    >
      {children}
    </button>
  );
}

function Actions({ course, busy, onTogglePublish, onToggleFeatured, onDelete }: ItemProps) {
  const live = isPublished(course);
  return (
    <div className="flex items-center gap-1.5">
      <Link
        href={`/dashboard/admin/courses/${course.id}/edit`}
        className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#512d7c] px-3.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#43246a]"
      >
        <Pencil className="h-3.5 w-3.5" /> Edit
      </Link>
      <IconButton label={live ? "Unpublish (move to draft)" : "Publish"} onClick={onTogglePublish} disabled={busy}>
        {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : live ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </IconButton>
      <IconButton
        label={course.is_featured ? "Remove from featured" : "Mark as featured"}
        onClick={onToggleFeatured}
        disabled={busy}
        active={!!course.is_featured}
      >
        <Star className={`h-4 w-4 ${course.is_featured ? "fill-current" : ""}`} />
      </IconButton>
      <IconButton label="Delete course" onClick={onDelete} disabled={busy} danger>
        <Trash2 className="h-4 w-4" />
      </IconButton>
    </div>
  );
}

function CourseCard(props: ItemProps) {
  const { course } = props;
  const t = TRACKS[trackOf(course)];
  const Icon = t.icon;
  const price = priceLabel(course);

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-purple-900/10">
      {/* banner */}
      <div className={`relative h-28 overflow-hidden bg-gradient-to-br ${t.gradient}`}>
        {course.thumbnail_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={course.thumbnail_url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-90" />
        ) : (
          <Icon className="absolute -right-4 -bottom-6 h-32 w-32 text-white/15 transition duration-500 group-hover:rotate-6 group-hover:scale-110" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        <div className="absolute left-4 top-4 flex items-center gap-2">
          <TrackBadge course={course} onDark />
          {course.is_featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#f2b42c] px-2.5 py-1 text-[11px] font-bold text-[#2a1545]">
              <Star className="h-3 w-3 fill-current" /> Featured
            </span>
          )}
        </div>
        <div className="absolute right-4 top-4">
          <StatusPill course={course} />
        </div>
        <p className="absolute bottom-3 left-4 text-[11px] font-semibold uppercase tracking-wider text-white/80">
          #{course.id}
          {course.category ? ` · ${course.category}` : ""}
        </p>
      </div>

      {/* body */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-base font-bold leading-snug text-slate-900 line-clamp-2" title={course.title}>
          {course.title || "Untitled course"}
        </h3>
        {course.short_description && (
          <p className="mt-1.5 text-sm text-slate-500 line-clamp-2">{course.short_description}</p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
          {course.level && (
            <span className="inline-flex items-center gap-1 capitalize">
              <GraduationCap className="h-3.5 w-3.5" /> {course.level}
            </span>
          )}
          {course.duration_weeks ? (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> {course.duration_weeks} weeks
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5" /> {course.students} student{course.students === 1 ? "" : "s"}
          </span>
        </div>

        <div className="mt-4">
          <ReadinessChecks course={course} />
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-slate-100 pt-4 mt-5">
          <div className="min-w-0">
            <p className="text-lg font-extrabold text-[#512d7c]">{price.main}</p>
            {price.sub && <p className="truncate text-[11px] text-slate-400" title={price.sub}>{price.sub}</p>}
          </div>
          <Actions {...props} />
        </div>
      </div>
    </article>
  );
}

function CourseRow(props: ItemProps) {
  const { course } = props;
  const t = TRACKS[trackOf(course)];
  const Icon = t.icon;
  const price = priceLabel(course);
  const score = readiness(course);

  return (
    <div className="flex flex-col gap-4 border-b border-slate-100 p-4 last:border-b-0 transition hover:bg-purple-50/40 lg:flex-row lg:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${t.gradient} text-white shadow-md`}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-sm font-bold text-slate-900" title={course.title}>
              {course.title || "Untitled course"}
            </h3>
            {course.is_featured && <Star className="h-3.5 w-3.5 fill-[#f2b42c] text-[#f2b42c]" />}
          </div>
          <p className="truncate text-xs text-slate-500">
            #{course.id}
            {course.category ? ` · ${course.category}` : ""}
            {course.level ? ` · ${course.level}` : ""}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 lg:gap-5">
        <TrackBadge course={course} />
        <StatusPill course={course} />
        <div className="flex items-center gap-3 text-xs font-semibold tabular-nums text-slate-600">
          <span className="inline-flex items-center gap-1" title="Modules"><Layers className="h-3.5 w-3.5 text-slate-400" />{course.modules}</span>
          <span className="inline-flex items-center gap-1" title="Lesson slides"><Presentation className="h-3.5 w-3.5 text-slate-400" />{course.slides}</span>
          <span className="inline-flex items-center gap-1" title="Quiz questions"><ClipboardCheck className="h-3.5 w-3.5 text-slate-400" />{course.questions}</span>
          <span className="inline-flex items-center gap-1" title="Paid students"><Users className="h-3.5 w-3.5 text-slate-400" />{course.students}</span>
        </div>
        <span title={score === 3 ? "Content ready" : "Needs content"}>
          {score === 3 ? <CircleCheck className="h-4 w-4 text-emerald-500" /> : <CircleDashed className="h-4 w-4 text-amber-500" />}
        </span>
        <span className="w-28 text-right text-sm font-extrabold text-[#512d7c]" title={price.sub}>
          {price.main}
        </span>
        <Actions {...props} />
      </div>
    </div>
  );
}

function EmptyState({ title, text, action }: { title: string; text: string; action: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl bg-white px-6 py-16 text-center border-2 border-dashed border-slate-300">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-50 text-[#512d7c]">
        <BookOpen className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-lg font-bold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>
      <div className="mt-5">{action}</div>
    </div>
  );
}

function DeleteDialog({
  course,
  onClose,
  onDeleted,
  onUnpublish,
}: {
  course: AdminCourse;
  onClose: () => void;
  onDeleted: (id: number, title: string) => void;
  onUnpublish: () => void;
}) {
  const [confirmText, setConfirmText] = useState("");
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasUsage = course.students > 0 || course.modules > 0 || course.slides > 0 || course.questions > 0;
  const canDelete = confirmText.trim().toUpperCase() === "DELETE" && !working;

  async function handleDelete() {
    setWorking(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/courses/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId: course.id }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(body.error || "Could not delete the course.");
      onDeleted(course.id, course.title);
    } catch (err) {
      setError(errorMessage(err, "Could not delete the course."));
      setWorking(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1a0d2e]/60 p-4 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && !working && onClose()}
    >
      <div role="dialog" aria-modal="true" aria-labelledby="delete-title" className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-start gap-3 bg-red-50 p-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-600">
            <Trash2 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 id="delete-title" className="text-base font-bold text-slate-900">Delete this course?</h2>
            <p className="mt-0.5 truncate text-sm text-slate-600" title={course.title}>{course.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={working}
            aria-label="Close"
            className="ml-auto rounded-full p-1 text-slate-400 hover:bg-white hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {hasUsage && (
            <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
              <p className="flex items-center gap-1.5 font-bold">
                <TriangleAlert className="h-4 w-4" /> This course is in use
              </p>
              <p className="mt-1 text-xs leading-relaxed">
                {course.students} paid student{course.students === 1 ? "" : "s"} · {course.modules} modules ·{" "}
                {course.slides} slides · {course.questions} quiz questions. Deleting can be blocked or remove
                learning data. To hide it from students, unpublishing is safer.
              </p>
              {isPublished(course) && (
                <button
                  type="button"
                  onClick={onUnpublish}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-amber-800 ring-1 ring-amber-300 hover:bg-amber-100"
                >
                  <EyeOff className="h-3.5 w-3.5" /> Unpublish instead
                </button>
              )}
            </div>
          )}

          <label className="block">
            <span className="text-xs font-semibold text-slate-600">
              This cannot be undone. Type <span className="font-mono font-bold text-red-600">DELETE</span> to confirm.
            </span>
            <input
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              autoFocus
              className="mt-2 w-full rounded-xl border-0 px-3 py-2.5 text-sm ring-1 ring-slate-300 focus:outline-none focus:ring-2 focus:ring-red-500"
              placeholder="DELETE"
            />
          </label>

          {error && (
            <p className="flex items-start gap-1.5 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={working}
              className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50 disabled:opacity-60"
            >
              Keep it
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={!canDelete}
              className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {working ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              {working ? "Deleting…" : "Delete course"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
