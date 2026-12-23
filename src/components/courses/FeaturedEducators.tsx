"use client";
/* eslint-disable @next/next/no-img-element -- channel pictures come straight from YouTube's image server. */

// "Learn from top educators": the YouTube channels whose free videos appear in
// our lessons. Two rows scroll in opposite directions, pause on hover, and a
// click opens a short card about the educator. Credit only: not affiliated.
import { useEffect, useState } from "react";
import { X, ExternalLink, PlayCircle } from "lucide-react";
import { FEATURED_EDUCATORS, TOTAL_VIDEO_LESSONS, type Educator } from "@/lib/featured-educators";

function Chip({ e, onOpen }: { e: Educator; onOpen: (e: Educator) => void }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(e)}
      className="group shrink-0 flex items-center gap-3 rounded-full border border-slate-200 bg-white pl-1.5 pr-5 py-1.5 shadow-sm hover:border-[#f2b42c] hover:shadow-md hover:-translate-y-0.5 transition focus:outline-none focus:ring-2 focus:ring-[#f2b42c]"
      aria-label={`About ${e.name}`}
    >
      <img src={e.avatar} alt="" width={44} height={44} loading="lazy" className="h-11 w-11 rounded-full object-cover ring-2 ring-[#512d7c]/10 group-hover:ring-[#f2b42c]" />
      <span className="text-left leading-tight">
        <span className="block text-sm font-bold text-[#2f1652] whitespace-nowrap">{e.name}</span>
        <span className="block text-[11px] text-slate-500 whitespace-nowrap">
          {e.lessons} lesson{e.lessons === 1 ? "" : "s"}
        </span>
      </span>
    </button>
  );
}

function Row({ items, direction, onOpen }: { items: Educator[]; direction: "left" | "right"; onOpen: (e: Educator) => void }) {
  // Two copies side by side so the loop is seamless.
  return (
    <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
      <div className={`flex w-max gap-4 py-2 ${direction === "left" ? "dgg-marquee-left" : "dgg-marquee-right"}`}>
        {[...items, ...items].map((e, i) => (
          <div key={`${e.handle}-${i}`} aria-hidden={i >= items.length ? true : undefined}>
            <Chip e={e} onOpen={onOpen} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function FeaturedEducators() {
  const [open, setOpen] = useState<Educator | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (ev: KeyboardEvent) => ev.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const half = Math.ceil(FEATURED_EDUCATORS.length / 2);
  const rowA = FEATURED_EDUCATORS.slice(0, half);
  const rowB = FEATURED_EDUCATORS.slice(half);

  return (
    <section className="py-16 bg-gradient-to-b from-white to-[#f8f5fc]" aria-labelledby="educators-heading">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-xs font-bold tracking-widest text-[#b7820f] uppercase">Learn from the best</p>
        <h2 id="educators-heading" className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#2f1652]">
          Top educators in every lesson
        </h2>
        <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
          All {TOTAL_VIDEO_LESSONS} lessons include a hand-picked video from respected educators on YouTube. We credit
          them in every lesson. Tap anyone to learn more.
        </p>
      </div>

      <div className="dgg-marquee mt-8 space-y-3">
        <Row items={rowA} direction="right" onOpen={setOpen} />
        <Row items={rowB} direction="left" onOpen={setOpen} />
      </div>

      <p className="mt-6 px-4 text-center text-[11px] text-slate-500">
        Videos are embedded from YouTube and credited to their creators. These educators are not affiliated with DGG Academy.
      </p>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200"
          onClick={() => setOpen(null)}
          role="dialog"
          aria-modal="true"
          aria-label={open.name}
        >
          <div
            className="relative w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl animate-in zoom-in-95 duration-200"
            onClick={(ev) => ev.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(null)}
              className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close"
            >
              <X size={18} />
            </button>
            <div className="flex items-center gap-4">
              <img src={open.avatar} alt="" width={72} height={72} className="h-18 w-18 rounded-full object-cover ring-4 ring-[#f2b42c]/40" />
              <div className="text-left">
                <h3 className="text-lg font-extrabold text-[#2f1652] leading-tight">{open.name}</h3>
                {open.subscribers && <p className="text-xs text-slate-500 mt-0.5">{open.subscribers} on YouTube</p>}
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-700 text-left">{open.about}</p>
            <div className="mt-4 rounded-2xl bg-[#f8f5fc] p-4 text-left">
              <p className="flex items-center gap-2 text-sm font-bold text-[#512d7c]">
                <PlayCircle size={16} /> Featured in {open.lessons} DGG lesson{open.lessons === 1 ? "" : "s"}
              </p>
              {open.courses.length > 0 && (
                <ul className="mt-2 space-y-1 text-xs text-slate-600 list-disc pl-5">
                  {open.courses.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              )}
            </div>
            <a
              href={`https://www.youtube.com/${open.handle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-[#512d7c] hover:bg-[#3f2162] px-4 py-3 text-sm font-bold text-white transition"
            >
              <ExternalLink size={16} /> Visit their YouTube channel
            </a>
            <p className="mt-3 text-center text-[10px] text-slate-400">Not affiliated with DGG Academy.</p>
          </div>
        </div>
      )}
    </section>
  );
}
