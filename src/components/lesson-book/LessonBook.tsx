"use client";

// The lesson reader: an open textbook with a hard front cover, turning pages
// and a back cover. Content comes from lesson_slides (one row per page).
// A lesson may supply its own cover/back cover pages (blocks of type "cover" /
// "back-cover"); otherwise they are generated from the slide titles.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  Lightbulb,
  PlayCircle,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { BlockView, parseBlocks, type Block } from "./blocks";

export type BookSlide = {
  id: number;
  slide_index: number;
  slide_title: string;
  slide_content: unknown;
  practical_exercise: string | null;
};

type Page =
  | { kind: "cover"; data: CoverData }
  | { kind: "content"; title: string; blocks: Block[]; practical: string | null; isVideo: boolean }
  | { kind: "back"; data: BackData };

type CoverData = { title: string; subtitle?: string; objectives: string[]; minutes?: number; eyebrow?: string };
type BackData = { title?: string; covered: string[]; tips: string[]; next?: string; closing?: string };

const list = (v: unknown): string[] =>
  Array.isArray(v) ? v.map((x) => (typeof x === "string" ? x : "")).filter(Boolean) : [];
const text = (v: unknown) => (typeof v === "string" && v.trim() ? v : undefined);

function buildPages(slides: BookSlide[]): Page[] {
  let cover: CoverData | null = null;
  let back: BackData | null = null;
  const content: Page[] = [];

  for (const s of slides) {
    const blocks = parseBlocks(s.slide_content);
    const coverBlock = blocks.find((b) => b.type === "cover");
    const backBlock = blocks.find((b) => b.type === "back-cover");
    if (coverBlock) {
      cover = {
        title: text(coverBlock.title) || s.slide_title,
        subtitle: text(coverBlock.subtitle),
        objectives: list(coverBlock.objectives),
        minutes: typeof coverBlock.minutes === "number" ? coverBlock.minutes : undefined,
        eyebrow: text(coverBlock.eyebrow),
      };
      continue;
    }
    if (backBlock) {
      back = {
        title: text(backBlock.title),
        covered: list(backBlock.covered),
        tips: list(backBlock.tips),
        next: text(backBlock.next),
        closing: text(backBlock.closing),
      };
      continue;
    }
    content.push({
      kind: "content",
      title: s.slide_title,
      blocks,
      practical: s.practical_exercise,
      isVideo: blocks.some((b) => b.type === "video"),
    });
  }

  const titles = content.map((p) => (p.kind === "content" ? p.title : "")).filter(Boolean);
  return [
    { kind: "cover", data: cover ?? { title: titles[0] || "Lesson", objectives: titles.slice(0, 6) } },
    ...content,
    { kind: "back", data: back ?? { covered: titles, tips: [] } },
  ];
}

export default function LessonBook({
  slides,
  courseTitle,
  moduleTitle,
  moduleNumber,
  lessonNumber,
  trackLabel,
  onClose,
  onFinish,
}: {
  slides: BookSlide[];
  courseTitle: string;
  moduleTitle: string;
  moduleNumber: string | number;
  lessonNumber: number;
  trackLabel?: string;
  onClose: () => void;
  onFinish: () => void | Promise<void>;
}) {
  const pages = useMemo(() => buildPages(slides), [slides]);
  const [[index, direction], setPage] = useState<[number, number]>([0, 1]);
  const [finishing, setFinishing] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  const page = pages[Math.min(index, pages.length - 1)];
  const isLast = index >= pages.length - 1;
  const lessonTitle = pages[0].kind === "cover" ? pages[0].data.title : "Lesson";

  const go = useCallback(
    (next: number) => {
      if (next < 0 || next >= pages.length || next === index) return;
      setPage([next, next > index ? 1 : -1]);
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [index, pages.length]
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      if (e.key === "ArrowRight") go(index + 1);
      else if (e.key === "ArrowLeft") go(index - 1);
      else if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, onClose]);

  async function finish() {
    setFinishing(true);
    try {
      await onFinish();
    } finally {
      setFinishing(false);
    }
  }

  const contentPageNumber = (i: number) => i; // cover is page 0, so content pages start at 1

  return (
    <div ref={topRef} className="mx-auto w-full max-w-4xl scroll-mt-6">
      {/* top bar */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.16em] text-[#512d7c]">
            <BookOpen className="h-3.5 w-3.5" /> Module {moduleNumber} · Lesson {lessonNumber}
          </p>
          <p className="truncate text-sm font-semibold text-slate-500">{courseTitle}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-600 shadow-sm ring-1 ring-slate-200 hover:text-[#512d7c]"
        >
          <X className="h-4 w-4" /> Close book
        </button>
      </div>

            {/* the book: paper pages, so it stays light in dark mode */}
      <div className="keep-light relative" style={{ perspective: 2200 }}>
        {/* stacked page edges */}
        <div className="pointer-events-none absolute inset-y-3 -right-2 left-4 rounded-r-3xl bg-[#ece6dc] shadow-md" />
        <div className="pointer-events-none absolute inset-y-1.5 -right-1 left-3 rounded-r-3xl bg-[#f4efe6]" />

        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={index}
            custom={direction}
            initial={{ rotateY: direction > 0 ? 18 : -18, opacity: 0, x: direction > 0 ? 30 : -30 }}
            animate={{ rotateY: 0, opacity: 1, x: 0 }}
            exit={{ rotateY: direction > 0 ? -14 : 14, opacity: 0, x: direction > 0 ? -24 : 24 }}
            transition={{ duration: 0.32, ease: [0.22, 0.8, 0.3, 1] }}
            style={{ transformOrigin: direction > 0 ? "left center" : "right center" }}
            className="relative"
          >
            {page.kind === "cover" ? (
              <FrontCover
                data={page.data}
                courseTitle={courseTitle}
                moduleTitle={moduleTitle}
                moduleNumber={moduleNumber}
                lessonNumber={lessonNumber}
                trackLabel={trackLabel}
                pages={pages.length - 2}
              />
            ) : page.kind === "back" ? (
              <BackCover data={page.data} lessonTitle={lessonTitle} />
            ) : (
              <PaperPage
                title={page.title}
                blocks={page.blocks}
                practical={page.practical}
                isVideo={page.isVideo}
                runningHead={lessonTitle}
                pageNumber={contentPageNumber(index)}
                total={pages.length - 2}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* navigation */}
      <div className="mt-6 flex flex-col-reverse items-center gap-4 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={() => go(index - 1)}
          disabled={index === 0}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-slate-600 shadow-sm ring-1 ring-slate-200 transition hover:text-[#512d7c] disabled:opacity-40 sm:w-auto"
        >
          <ArrowLeft className="h-4 w-4" /> {index === 1 ? "Front cover" : "Previous page"}
        </button>

        <div className="flex flex-wrap items-center justify-center gap-1.5" aria-label="Pages">
          {pages.map((p, i) => (
            <button
              key={i}
              type="button"
              onClick={() => go(i)}
              aria-label={p.kind === "cover" ? "Front cover" : p.kind === "back" ? "Back cover" : `Page ${i}`}
              aria-current={i === index ? "page" : undefined}
              className={`h-2.5 rounded-full transition-all ${
                i === index ? "w-8 bg-[#512d7c]" : i < index ? "w-2.5 bg-[#f2b42c]" : "w-2.5 bg-slate-300 hover:bg-slate-400"
              }`}
            />
          ))}
        </div>

        {isLast ? (
          <button
            type="button"
            onClick={finish}
            disabled={finishing}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-900/20 transition hover:bg-emerald-700 disabled:opacity-60 sm:w-auto"
          >
            {finishing ? "Saving…" : "Finish & take the quiz"} <Award className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => go(index + 1)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#512d7c] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-purple-900/20 transition hover:bg-[#43246a] sm:w-auto"
          >
            {index === 0 ? "Open the book" : index === pages.length - 2 ? "Back cover" : "Next page"} <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>
      <p className="mt-3 hidden text-center text-[11px] text-slate-400 sm:block">Tip: use the ← → keys to turn pages.</p>
    </div>
  );
}

// =========================================================== covers & pages

function Leather({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-r-3xl rounded-l-lg bg-gradient-to-br from-[#5b3290] via-[#43246a] to-[#24113d] text-white shadow-2xl shadow-purple-950/40">
      {/* spine */}
      <div className="absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-black/45 via-black/15 to-transparent" />
      <div className="absolute inset-y-0 left-5 w-px bg-white/10" />
      {/* texture & glow */}
      <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:14px_14px]" />
      <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#f2b42c]/20 blur-3xl" />
      {/* gold frame */}
      <div className="relative m-4 rounded-2xl border border-[#f2b42c]/45 p-1 sm:m-6">
        <div className="rounded-xl border border-[#f2b42c]/20 px-5 py-8 sm:px-10 sm:py-12">{children}</div>
      </div>
    </div>
  );
}

function Crest() {
  return (
    <div className="relative mx-auto h-20 w-20">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#ffd36b] to-[#d9981a] p-1 shadow-lg ring-4 ring-[#f2b42c]/25">
        <div className="flex h-full w-full items-center justify-center rounded-full bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element -- small static brand logo */}
          <img src="/images/logo.png" alt="DGG Academy" className="h-12 w-12 object-contain" />
        </div>
      </div>
      {/* graduation cap resting on the crest */}
      <span className="absolute -right-2 -top-3 flex h-9 w-9 rotate-12 items-center justify-center rounded-full bg-[#512d7c] text-[#f2b42c] shadow-md ring-2 ring-[#f2b42c]">
        <GraduationCap className="h-5 w-5" />
      </span>
    </div>
  );
}

function FrontCover({
  data,
  courseTitle,
  moduleTitle,
  moduleNumber,
  lessonNumber,
  trackLabel,
  pages,
}: {
  data: CoverData;
  courseTitle: string;
  moduleTitle: string;
  moduleNumber: string | number;
  lessonNumber: number;
  trackLabel?: string;
  pages: number;
}) {
  return (
    <Leather>
      <div className="text-center">
        <Crest />
        <p className="mt-4 text-[11px] font-black uppercase tracking-[0.3em] text-[#f2b42c]">DGG Academy</p>
        <p className="mt-1 line-clamp-2 text-xs font-medium text-purple-100/70">{courseTitle}</p>

        <div className="mx-auto my-6 h-px w-24 bg-gradient-to-r from-transparent via-[#f2b42c] to-transparent" />

        <p className="text-xs font-bold uppercase tracking-[0.2em] text-purple-100/80">
          {data.eyebrow || `Module ${moduleNumber} · Lesson ${lessonNumber}`}
        </p>
        <h1 className="mx-auto mt-3 max-w-2xl font-serif text-3xl font-bold leading-tight sm:text-4xl">{data.title}</h1>
        {data.subtitle && <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-purple-100/85 sm:text-base">{data.subtitle}</p>}
        <p className="mt-3 text-xs font-semibold text-purple-200/70">{moduleTitle}</p>
      </div>

      {data.objectives.length > 0 && (
        <div className="mx-auto mt-8 max-w-xl rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10">
          <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.18em] text-[#f2b42c]">
            <Target className="h-4 w-4" /> By the end of this lesson you will
          </p>
          <ul className="mt-3 space-y-2">
            {data.objectives.map((o, i) => (
              <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-purple-50">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#f2b42c]" /> {o}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold text-purple-100/80">
        {trackLabel && <span className="rounded-full bg-[#f2b42c] px-3 py-1 uppercase tracking-wider text-[#2a1545]">{trackLabel}</span>}
        <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1">
          <BookOpen className="h-3 w-3" /> {pages} pages
        </span>
        {data.minutes ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1">
            <Clock className="h-3 w-3" /> About {data.minutes} min
          </span>
        ) : null}
      </div>
    </Leather>
  );
}

function BackCover({ data, lessonTitle }: { data: BackData; lessonTitle: string }) {
  return (
    <Leather>
      <p className="text-center text-[11px] font-black uppercase tracking-[0.3em] text-[#f2b42c]">Lesson complete</p>
      <h2 className="mt-2 text-center font-serif text-2xl font-bold sm:text-3xl">{data.title || lessonTitle}</h2>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {data.covered.length > 0 && (
          <div className="rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10">
            <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.18em] text-[#f2b42c]">
              <CheckCircle2 className="h-4 w-4" /> What you covered
            </p>
            <ul className="mt-3 space-y-2">
              {data.covered.map((c, i) => (
                <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-purple-50">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f2b42c]" /> {c}
                </li>
              ))}
            </ul>
          </div>
        )}
        {data.tips.length > 0 && (
          <div className="rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10">
            <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.18em] text-[#f2b42c]">
              <Lightbulb className="h-4 w-4" /> Quick tips to remember
            </p>
            <ul className="mt-3 space-y-2">
              {data.tips.map((t, i) => (
                <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-purple-50">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#f2b42c]" /> {t}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {data.next && (
        <p className="mx-auto mt-6 max-w-xl rounded-2xl bg-[#f2b42c]/15 px-4 py-3 text-center text-sm text-purple-50 ring-1 ring-[#f2b42c]/30">
          <span className="font-black text-[#f2b42c]">Up next: </span>
          {data.next}
        </p>
      )}

      <div className="mt-10 text-center">
        <Crest />
        <p className="mt-4 font-serif text-sm italic text-purple-100/85">
          {data.closing || "Keep going — every page you finish is a step forward."}
        </p>
        <p className="mt-4 text-[11px] font-black uppercase tracking-[0.25em] text-[#f2b42c]">
          Published by DGG Academy
        </p>
        <p className="mt-1 text-[11px] text-purple-200/60">…Inspired by Growth · Curriculum Team</p>
      </div>
    </Leather>
  );
}

function PaperPage({
  title,
  blocks,
  practical,
  isVideo,
  runningHead,
  pageNumber,
  total,
}: {
  title: string;
  blocks: Block[];
  practical: string | null;
  isVideo: boolean;
  runningHead: string;
  pageNumber: number;
  total: number;
}) {
  return (
    <article className="relative overflow-hidden rounded-r-3xl rounded-l-lg bg-[#fffdf8] shadow-2xl shadow-purple-950/15 ring-1 ring-black/5">
      {/* binding shadow */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-black/[0.09] via-black/[0.03] to-transparent" />
      <div className="px-6 py-6 sm:px-12 sm:py-9">
        <header className="flex items-center justify-between gap-4 border-b border-[#512d7c]/10 pb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
          <span className="truncate">{runningHead}</span>
          <span className="shrink-0 text-[#512d7c]">DGG Academy</span>
        </header>

        <div className="pt-6">
          <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-[0.2em] text-[#f2b42c]">
            {isVideo ? <PlayCircle className="h-3.5 w-3.5" /> : null}
            {isVideo ? "Watch & learn" : `Page ${pageNumber}`}
          </p>
          <h2 className="mt-1 font-serif text-2xl font-bold leading-tight text-[#2a1545] sm:text-3xl">{title}</h2>
          <div className="mt-2 h-1 w-14 rounded-full bg-[#f2b42c]" />

          <div className="mt-6">
            {blocks.map((b, i) => (
              <BlockView key={i} block={b} />
            ))}
          </div>

          {practical && (
            <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-[11px] font-black uppercase tracking-[0.16em] text-amber-800">Practical activity</p>
              <p className="mt-1.5 text-sm leading-relaxed text-amber-950">{practical}</p>
            </div>
          )}
        </div>

        <footer className="mt-10 flex items-center justify-center gap-3 text-xs font-semibold text-slate-400">
          <span className="h-px w-10 bg-slate-200" />
          {pageNumber} of {total}
          <span className="h-px w-10 bg-slate-200" />
        </footer>
      </div>
    </article>
  );
}
