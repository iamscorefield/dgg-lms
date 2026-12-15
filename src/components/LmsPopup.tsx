"use client";

// Site-wide course showcase (public pages only).
// A banner of course cards slides in at the bottom-right a few seconds after
// the page loads and rotates through our published courses. "View details"
// opens a modal with the full course info, then "Sign up" or "Book a free
// call". Closing the banner shrinks it to a small "Explore courses" pill for
// the rest of the visit.
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";
import ConsultationPopup from "@/components/ConsultationPopup";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Layers,
  PhoneCall,
  Sparkles,
  X,
} from "lucide-react";
import { useHasMounted } from "@/lib/use-has-mounted";
import type { PopupCourse } from "@/app/api/popup-courses/route";

const CLOSED_KEY = "dgg_course_showcase_closed";
const SHOW_DELAY_MS = 4000;
const ROTATE_MS = 6500;

const TYPE_STYLE: Record<PopupCourse["type"], { badge: string; glow: string; emoji: string }> = {
  main: { badge: "bg-[#512d7c] text-white", glow: "from-[#512d7c] to-[#2a1545]", emoji: "🚀" },
  prep: { badge: "bg-[#f2b42c] text-[#2a1545]", glow: "from-[#6b3fa0] to-[#512d7c]", emoji: "⚡" },
  business: { badge: "bg-emerald-500 text-white", glow: "from-[#3d225d] to-[#1f3b2d]", emoji: "📈" },
  free: { badge: "bg-sky-500 text-white", glow: "from-[#512d7c] to-[#1e3a5f]", emoji: "🎁" },
};

interface LmsPopupProps {
  isFreeUser?: boolean;
}

export default function LmsPopup({ isFreeUser = true }: LmsPopupProps) {
  const pathname = usePathname();
  const hasMounted = useHasMounted();

  const [courses, setCourses] = useState<PopupCourse[]>([]);
  const [mode, setMode] = useState<"hidden" | "banner" | "pill">("hidden");
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const [selected, setSelected] = useState<PopupCourse | null>(null);
  const [callOpen, setCallOpen] = useState(false);
  const closeCall = useCallback(() => setCallOpen(false), []);
  const loadedRef = useRef(false);

  // Never inside the student, tutor, admin, family or teen areas.
  const isInsideApp =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/classroom") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/family") ||
    pathname.startsWith("/teen-login") ||
    pathname.startsWith("/signup");

  const enabled = hasMounted && isFreeUser && !isInsideApp;

  // Load the course list once.
  useEffect(() => {
    if (!enabled || loadedRef.current) return;
    loadedRef.current = true;
    fetch("/api/popup-courses")
      .then((r) => (r.ok ? r.json() : { courses: [] }))
      .then((d: { courses?: PopupCourse[] }) => setCourses(d.courses ?? []))
      .catch(() => setCourses([]));
  }, [enabled]);

  // Slide in after a short delay, or show the pill if closed earlier.
  useEffect(() => {
    if (!enabled || courses.length === 0 || mode !== "hidden") return;
    const closed = window.sessionStorage.getItem(CLOSED_KEY) === "1";
    const t = window.setTimeout(() => setMode(closed ? "pill" : "banner"), closed ? 800 : SHOW_DELAY_MS);
    return () => window.clearTimeout(t);
  }, [enabled, courses.length, mode]);

  const go = useCallback(
    (step: number) => {
      if (courses.length === 0) return;
      setDirection(step);
      setIndex((i) => (i + step + courses.length) % courses.length);
    },
    [courses.length]
  );

  // Auto-rotate while the banner is open and not hovered.
  useEffect(() => {
    if (mode !== "banner" || paused || selected || courses.length < 2) return;
    const t = window.setInterval(() => go(1), ROTATE_MS);
    return () => window.clearInterval(t);
  }, [mode, paused, selected, courses.length, go]);

  // Modal: Escape closes, page behind does not scroll.
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [selected]);

  const closeBanner = () => {
    window.sessionStorage.setItem(CLOSED_KEY, "1");
    setMode("pill");
  };

  const bookCall = () => {
    setSelected(null);
    // The consultation pop-up (home and sign-up pages) listens for this event.
    const w = window as Window & { __dggConsultationReady?: boolean };
    if (w.__dggConsultationReady) {
      window.dispatchEvent(new Event("dgg:open-consultation"));
    } else {
      // Pages without the call pop-up: open our own copy of the same form.
      setCallOpen(true);
    }
  };

  if (!enabled || courses.length === 0) return null;

  const course = courses[index];
  const style = TYPE_STYLE[course.type];

  return (
    <>
      {callOpen && <ConsultationPopup embedded onClose={closeCall} />}
      <AnimatePresence>
        {mode === "banner" && !selected && !callOpen && (
          <motion.aside
            key="course-banner"
            aria-label="Explore our courses"
            initial={{ opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 160, damping: 20 }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="fixed bottom-3 right-3 left-3 sm:left-auto sm:bottom-6 sm:right-6 z-[9985] sm:w-[360px]"
          >
            <div className="rounded-3xl bg-white shadow-2xl shadow-[#512d7c]/25 ring-1 ring-[#512d7c]/10 overflow-hidden">
              {/* Banner header */}
              <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-gradient-to-r from-[#512d7c] via-[#6b3fa0] to-[#512d7c]">
                <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-white">
                  <Sparkles size={13} className="text-[#f2b42c]" /> Explore our courses
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-white/70 tabular-nums">
                    {index + 1} / {courses.length}
                  </span>
                  <button
                    type="button"
                    onClick={closeBanner}
                    aria-label="Close"
                    className="h-6 w-6 inline-flex items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/30"
                  >
                    <X size={13} />
                  </button>
                </div>
              </div>

              {/* Rotating course card */}
              <div className="relative h-[232px] overflow-hidden">
                <AnimatePresence initial={false} custom={direction} mode="popLayout">
                  <motion.div
                    key={course.slug}
                    custom={direction}
                    initial={{ opacity: 0, x: direction * 60 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: direction * -60 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                    className="absolute inset-0 p-4 flex flex-col"
                  >
                    <div className={`relative rounded-2xl bg-gradient-to-br ${style.glow} p-4 text-white overflow-hidden`}>
                      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[#f2b42c]/20" />
                      <div className="absolute right-3 bottom-2 text-4xl opacity-90 select-none" aria-hidden>
                        {style.emoji}
                      </div>
                      <span className={`inline-block text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${style.badge}`}>
                        {course.trackName}
                      </span>
                      <h3 className="mt-2 pr-10 text-[15px] font-extrabold leading-snug line-clamp-2">{course.title}</h3>
                      <p className="mt-1 text-xs font-black text-[#f2b42c]">{course.priceLabel}</p>
                    </div>

                    <p className="mt-3 text-[12px] leading-relaxed text-slate-600 line-clamp-2">{course.shortDescription}</p>

                    <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => go(-1)}
                          aria-label="Previous course"
                          className="h-8 w-8 inline-flex items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:border-[#512d7c] hover:text-[#512d7c]"
                        >
                          <ChevronLeft size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => go(1)}
                          aria-label="Next course"
                          className="h-8 w-8 inline-flex items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:border-[#512d7c] hover:text-[#512d7c]"
                        >
                          <ChevronRight size={16} />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelected(course)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#f2b42c] px-4 py-2 text-xs font-black text-[#2a1545] hover:bg-[#e0a51f] shadow-sm"
                      >
                        View details <ArrowRight size={14} />
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Progress bar */}
              <div className="h-1 bg-slate-100">
                <div
                  className="h-full bg-[#f2b42c] transition-all duration-500"
                  style={{ width: `${((index + 1) / courses.length) * 100}%` }}
                />
              </div>
            </div>
          </motion.aside>
        )}

        {mode === "pill" && !selected && (
          <motion.button
            key="course-pill"
            type="button"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            onClick={() => setMode("banner")}
            className="fixed bottom-5 right-5 z-[9985] inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-black text-[#512d7c] shadow-xl shadow-[#512d7c]/20 ring-2 ring-[#f2b42c] hover:bg-[#fff8e6]"
          >
            <BookOpen size={15} /> Explore courses
          </motion.button>
        )}
      </AnimatePresence>

      {/* Course details modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            key="course-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[10000] flex items-end sm:items-center justify-center bg-black/55 p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="course-modal-title"
            onClick={(e) => e.target === e.currentTarget && setSelected(null)}
          >
            <motion.div
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              transition={{ type: "spring", stiffness: 180, damping: 22 }}
              className="relative w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="absolute top-4 right-4 z-10 h-9 w-9 inline-flex items-center justify-center rounded-full bg-white/90 text-gray-600 hover:bg-gray-100"
              >
                <X size={18} />
              </button>

              {/* Hero */}
              <div className={`relative overflow-hidden bg-gradient-to-br ${TYPE_STYLE[selected.type].glow} px-6 pt-7 pb-6 text-white`}>
                <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#f2b42c]/15" />
                <span className={`inline-block text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full ${TYPE_STYLE[selected.type].badge}`}>
                  {selected.trackName}
                </span>
                <h2 id="course-modal-title" className="mt-3 pr-10 text-2xl font-extrabold leading-tight">
                  {selected.title}
                </h2>
                <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-bold">
                  {selected.level && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 capitalize">
                      <BarChart3 size={12} /> {selected.level.replace(/-/g, " ")}
                    </span>
                  )}
                  {selected.duration && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1">
                      <Clock size={12} /> {selected.duration}
                    </span>
                  )}
                  {selected.modules.length > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1">
                      <Layers size={12} /> {selected.modules.length} modules
                    </span>
                  )}
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Price */}
                <div className="rounded-2xl border border-[#f2b42c]/50 bg-[#fff8e6] p-4">
                  <p className="text-[11px] font-black uppercase tracking-widest text-[#512d7c]">Price</p>
                  {selected.tiers ? (
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {selected.tiers.map((t) => (
                        <div key={t.name} className="rounded-xl bg-white p-2.5 text-center ring-1 ring-[#512d7c]/10">
                          <p className="text-[10px] font-black uppercase text-slate-500">{t.name}</p>
                          <p className="text-sm font-extrabold text-[#512d7c]">{t.price}</p>
                          <p className="text-[10px] text-slate-500">{t.note}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-1 text-lg font-extrabold text-[#512d7c]">{selected.priceLabel}</p>
                  )}
                  <p className="mt-2 text-xs text-slate-600">{selected.priceNote}</p>
                </div>

                {/* About */}
                {selected.fullDescription && (
                  <div>
                    <h3 className="text-sm font-black text-[#512d7c]">About this course</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 whitespace-pre-line">
                      {selected.fullDescription}
                    </p>
                  </div>
                )}

                {/* Outcomes */}
                {selected.outcomes.length > 0 && (
                  <div>
                    <h3 className="text-sm font-black text-[#512d7c]">What you&apos;ll learn</h3>
                    <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                      {selected.outcomes.map((o) => (
                        <li key={o} className="flex gap-2 text-sm text-slate-700">
                          <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-500" />
                          <span>{o}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Modules */}
                {selected.modules.length > 0 && (
                  <div>
                    <h3 className="text-sm font-black text-[#512d7c]">Modules</h3>
                    <ol className="mt-2 space-y-1.5">
                      {selected.modules.map((m, i) => (
                        <li key={`${i}-${m}`} className="flex gap-3 text-sm text-slate-700">
                          <span className="h-6 w-6 shrink-0 inline-flex items-center justify-center rounded-full bg-[#512d7c]/10 text-[11px] font-black text-[#512d7c]">
                            {i + 1}
                          </span>
                          <span className="pt-0.5">{m}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                <Link
                  href={`/courses/${selected.slug}`}
                  onClick={() => setSelected(null)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#512d7c] underline decoration-[#f2b42c] decoration-2 underline-offset-4"
                >
                  See the full course page <ArrowRight size={13} />
                </Link>
              </div>

              {/* Actions */}
              <div className="sticky bottom-0 flex flex-col-reverse sm:flex-row gap-2 border-t border-slate-100 bg-white/95 backdrop-blur px-6 py-4">
                <button
                  type="button"
                  onClick={bookCall}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[#512d7c] px-4 py-3 text-sm font-black text-[#512d7c] hover:bg-[#512d7c]/5"
                >
                  <PhoneCall size={16} /> Book a free call
                </button>
                <Link
                  href={selected.signupHref}
                  onClick={() => setSelected(null)}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#512d7c] px-4 py-3 text-sm font-black text-white hover:bg-[#3d225d] shadow-lg shadow-[#512d7c]/25"
                >
                  Sign up now <ArrowRight size={16} className="text-[#f2b42c]" />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
