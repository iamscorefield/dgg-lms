"use client";

// Renders the JSON "blocks" stored in lesson_slides.slide_content.
// Old block types (paragraph, heading, bullet-list, numbered-list, callout,
// table, code, video) keep working; the newer ones give lessons a richer,
// textbook feel. Unknown block types are skipped.

import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  BookMarked,
  Check,
  ClipboardList,
  Copy,
  Hammer,
  Lightbulb,
  MoveHorizontal,
  Quote,
  ShieldAlert,
  Sparkles,
  Target,
  type LucideIcon,
} from "lucide-react";

export type Block = {
  type?: string;
  text?: string;
  title?: string;
  tone?: string;
  items?: unknown[];
  steps?: unknown[];
  headers?: string[];
  rows?: string[][];
  youtube_video_code?: string;
  caption?: string;
  deliverable?: string;
  author?: string;
  [key: string]: unknown;
};

/** Accepts slide_content as stored (array, JSON string or plain text) and returns blocks. */
export function parseBlocks(content: unknown): Block[] {
  let value = content;
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return [{ type: "paragraph", text: value as string }];
    }
  }
  if (Array.isArray(value)) return value.filter((b): b is Block => !!b && typeof b === "object");
  if (value && typeof value === "object") return [value as Block];
  return [];
}

const str = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));
const list = (v: unknown): string[] => (Array.isArray(v) ? v.map(str).filter(Boolean) : []);

/** Highlights **bold** segments inside plain text. */
function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("**") && p.endsWith("**") ? (
          <strong key={i} className="font-bold text-slate-900">
            {p.slice(2, -2)}
          </strong>
        ) : (
          <span key={i}>{p}</span>
        )
      )}
    </>
  );
}

const TONES: Record<string, { icon: LucideIcon; label: string; box: string; head: string; body: string }> = {
  tip: { icon: Lightbulb, label: "Pro tip", box: "bg-emerald-50 border-emerald-200", head: "text-emerald-800", body: "text-emerald-950" },
  fact: { icon: Sparkles, label: "Did you know?", box: "bg-sky-50 border-sky-200", head: "text-sky-800", body: "text-sky-950" },
  warning: { icon: ShieldAlert, label: "Watch out", box: "bg-rose-50 border-rose-200", head: "text-rose-800", body: "text-rose-950" },
  note: { icon: BookMarked, label: "Note", box: "bg-amber-50 border-amber-200", head: "text-amber-800", body: "text-amber-950" },
};

function Callout({ tone, title, text }: { tone: string; title?: string; text: string }) {
  const t = TONES[tone] ?? TONES.note;
  const Icon = t.icon;
  return (
    <aside className={`my-5 rounded-2xl border p-4 sm:p-5 ${t.box}`}>
      <p className={`flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.14em] ${t.head}`}>
        <Icon className="h-4 w-4" /> {title || t.label}
      </p>
      <p className={`mt-2 text-sm leading-relaxed ${t.body}`}>
        <Rich text={text} />
      </p>
    </aside>
  );
}

function Activity({
  kind,
  title,
  text,
  steps,
  deliverable,
}: {
  kind: "classwork" | "practical";
  title?: string;
  text?: string;
  steps: string[];
  deliverable?: string;
}) {
  const isClass = kind === "classwork";
  const Icon = isClass ? ClipboardList : Hammer;
  return (
    <section
      className={`my-6 overflow-hidden rounded-2xl border-2 ${
        isClass ? "border-[#512d7c]/25 bg-purple-50/50" : "border-[#f2b42c]/50 bg-[#fff8e6]"
      }`}
    >
      <div className={`flex items-center gap-2 px-4 py-2.5 ${isClass ? "bg-[#512d7c] text-white" : "bg-[#f2b42c] text-[#2a1545]"}`}>
        <Icon className="h-4 w-4" />
        <span className="text-[11px] font-black uppercase tracking-[0.16em]">{isClass ? "Class work" : "Practical"}</span>
        {title && <span className="truncate text-sm font-bold normal-case tracking-normal">· {title}</span>}
      </div>
      <div className="space-y-3 p-4 sm:p-5">
        {text && (
          <p className="text-sm leading-relaxed text-slate-700">
            <Rich text={text} />
          </p>
        )}
        {steps.length > 0 && (
          <ol className="space-y-2">
            {steps.map((s, i) => (
              <li key={i} className="flex gap-3 text-sm leading-relaxed text-slate-700">
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-black ${
                    isClass ? "bg-[#512d7c] text-white" : "bg-[#2a1545] text-[#f2b42c]"
                  }`}
                >
                  {i + 1}
                </span>
                <span>
                  <Rich text={s} />
                </span>
              </li>
            ))}
          </ol>
        )}
        {deliverable && (
          <p className="flex items-start gap-2 rounded-xl bg-white/80 px-3 py-2.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
            <Target className="mt-0.5 h-4 w-4 shrink-0 text-[#512d7c]" />
            <span>
              <span className="font-black uppercase tracking-wide text-[#512d7c]">You should end with: </span>
              {deliverable}
            </span>
          </p>
        )}
      </div>
    </section>
  );
}

function CodeBlock({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="my-5 overflow-hidden rounded-2xl border border-purple-950/40 shadow-md">
      <div className="flex items-center justify-between bg-[#1b102b] px-4 py-2">
        <span className="font-mono text-[10px] font-black uppercase tracking-widest text-purple-300/80">Worksheet</span>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(text);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
          }}
          className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-purple-200 hover:text-white"
        >
          {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto bg-[#2E1A47] p-4 font-mono text-xs font-semibold leading-relaxed text-purple-50 whitespace-pre">{text}</pre>
    </div>
  );
}

/** Set by the lesson page: called once when the learner has watched the video (80% or to the end). */
export const VideoWatchContext = createContext<(() => void) | null>(null);

const WATCHED_SHARE = 0.8;
const noSubscribe = () => () => {};

export function VideoBlock({ code, caption }: { code: string; caption?: string }) {
  const onWatched = useContext(VideoWatchContext);
  const frame = useRef<HTMLIFrameElement>(null);
  // This page's origin, for YouTube's embed API (empty on the server).
  const origin = useSyncExternalStore(noSubscribe, () => window.location.origin, () => "");

  // YouTube's embed API: once we say we're listening, the player posts its time and state.
  useEffect(() => {
    if (!onWatched) return;
    let done = false;
    let duration = 0; // YouTube sends the length once, then only the time
    const onMessage = (e: MessageEvent) => {
      if (done || e.source !== frame.current?.contentWindow || !/^https:\/\/(www\.)?youtube(-nocookie)?\.com$/.test(e.origin)) return;
      let data: { event?: string; info?: { currentTime?: number; duration?: number; playerState?: number } | number };
      try {
        data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
      } catch {
        return;
      }
      const info = data?.info;
      const ended = data?.event === "onStateChange" ? info === 0 : typeof info === "object" && info?.playerState === 0;
      if (typeof info === "object" && info?.duration) duration = info.duration;
      const far = typeof info === "object" && duration > 0 && (info?.currentTime ?? 0) / duration >= WATCHED_SHARE;
      if (ended || far) {
        done = true;
        onWatched();
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [onWatched]);

  const listen = () => {
    if (!onWatched) return;
    // The player may not be ready the moment the frame loads, so say it a few times.
    for (const ms of [0, 1000, 3000, 6000]) {
      window.setTimeout(() => {
        const w = frame.current?.contentWindow;
        if (!w) return;
        w.postMessage(JSON.stringify({ event: "listening", id: code, channel: "widget" }), "*");
        w.postMessage(JSON.stringify({ event: "command", func: "addEventListener", args: ["onStateChange"], id: code, channel: "widget" }), "*");
      }, ms);
    }
  };

  return (
    <figure className="my-4">
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-slate-900 shadow-lg ring-1 ring-black/10">
        {origin && (
          <iframe
            ref={frame}
            onLoad={listen}
            className="absolute inset-0 h-full w-full border-0"
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(code)}?rel=0&modestbranding=1&enablejsapi=1&origin=${encodeURIComponent(origin)}`}
            title={caption || "Lesson video"}
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        )}
      </div>
      {caption && <figcaption className="mt-2 text-center text-xs italic text-slate-500">{caption}</figcaption>}
    </figure>
  );
}

export function BlockView({ block }: { block: Block }) {
  const text = str(block.text);
  switch (block.type) {
    case "heading":
      return <h3 className="mt-6 mb-2 font-serif text-lg font-bold text-[#512d7c] sm:text-xl">{text}</h3>;

    case "paragraph":
      return (
        <p className="mb-3 text-[15px] leading-[1.8] text-slate-700 sm:text-base">
          <Rich text={text} />
        </p>
      );

    case "lead":
      return (
        <p className="mb-4 font-serif text-lg leading-relaxed text-slate-800 first-letter:float-left first-letter:mr-2 first-letter:font-serif first-letter:text-5xl first-letter:font-bold first-letter:leading-[0.9] first-letter:text-[#512d7c] sm:text-xl">
          <Rich text={text} />
        </p>
      );

    case "bullet-list":
      return (
        <ul className="my-3 space-y-2">
          {list(block.items).map((item, i) => (
            <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-slate-700">
              <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f2b42c]" />
              <span>
                <Rich text={item} />
              </span>
            </li>
          ))}
        </ul>
      );

    case "numbered-list":
      return (
        <ol className="my-3 space-y-2.5">
          {list(block.items).map((item, i) => (
            <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-slate-700">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-xs font-black text-[#512d7c]">
                {i + 1}
              </span>
              <span>
                <Rich text={item} />
              </span>
            </li>
          ))}
        </ol>
      );

    case "checklist":
      return (
        <ul className="my-4 space-y-2">
          {list(block.items).map((item, i) => (
            <li key={i} className="flex gap-3 rounded-xl bg-emerald-50/60 px-3 py-2 text-sm leading-relaxed text-slate-700 ring-1 ring-emerald-100">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                <Rich text={item} />
              </span>
            </li>
          ))}
        </ul>
      );

    case "callout":
      return <Callout tone={str(block.tone) || "note"} title={str(block.title) || undefined} text={text} />;
    case "tip":
      return <Callout tone="tip" title={str(block.title) || undefined} text={text} />;
    case "did-you-know":
      return <Callout tone="fact" title={str(block.title) || undefined} text={text} />;
    case "warning":
      return <Callout tone="warning" title={str(block.title) || undefined} text={text} />;

    case "example":
      return (
        <section className="my-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <p className="text-[11px] font-black uppercase tracking-[0.14em] text-[#512d7c]">
            Real-life example{block.title ? ` · ${str(block.title)}` : ""}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            <Rich text={text} />
          </p>
        </section>
      );

    case "quote":
      return (
        <blockquote className="my-6 border-l-4 border-[#f2b42c] pl-4">
          <Quote className="h-5 w-5 text-[#f2b42c]" />
          <p className="mt-1 font-serif text-lg italic leading-relaxed text-slate-800">{text}</p>
          {block.author ? <footer className="mt-1 text-xs font-semibold text-slate-500">— {str(block.author)}</footer> : null}
        </blockquote>
      );

    case "key-terms": {
      const items = Array.isArray(block.items) ? (block.items as { term?: unknown; meaning?: unknown }[]) : [];
      return (
        <dl className="my-5 grid gap-2 sm:grid-cols-2">
          {items.map((it, i) => (
            <div key={i} className="rounded-xl bg-purple-50/60 p-3 ring-1 ring-purple-100">
              <dt className="text-sm font-black text-[#512d7c]">{str(it?.term)}</dt>
              <dd className="mt-0.5 text-xs leading-relaxed text-slate-600">{str(it?.meaning)}</dd>
            </div>
          ))}
        </dl>
      );
    }

    case "classwork":
    case "practical":
      return (
        <Activity
          kind={block.type}
          title={str(block.title) || undefined}
          text={text || undefined}
          steps={list(block.steps ?? block.items)}
          deliverable={str(block.deliverable) || undefined}
        />
      );

    case "table": {
      const headers = list(block.headers);
      const rows = Array.isArray(block.rows) ? block.rows.filter(Array.isArray) : [];
      return (
        <div className="my-6 space-y-2">
          {block.title && <p className="text-xs font-black uppercase tracking-[0.14em] text-[#512d7c]">{str(block.title)}</p>}
          <p className="flex w-fit items-center gap-1.5 rounded-md bg-purple-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-[#512d7c] md:hidden">
            <MoveHorizontal className="h-3 w-3" /> Swipe to see the whole table
          </p>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#512d7c] text-white">
                  {headers.map((h, i) => (
                    <th key={i} className="whitespace-nowrap px-4 py-3 text-xs font-black uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, r) => (
                  <tr key={r} className="border-t border-slate-100 odd:bg-white even:bg-purple-50/30">
                    {row.map((cell, c) => (
                      <td key={c} className={`px-4 py-3 align-top text-slate-700 ${c === 0 ? "font-bold text-slate-900" : ""}`}>
                        {str(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    case "code":
      return <CodeBlock text={text} />;

    case "video":
      return block.youtube_video_code ? (
        <VideoBlock code={str(block.youtube_video_code)} caption={str(block.caption) || undefined} />
      ) : null;

    default:
      return null;
  }
}
