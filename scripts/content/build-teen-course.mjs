// Build a Teen Programme course JSON (the format seed-teen-course.mjs loads)
// from a short source file in content/teen-programme/src/<name>.mjs.
//
//   node scripts/content/build-teen-course.mjs content/teen-programme/src/f2-be-safe-online.mjs
//   node scripts/content/build-teen-course.mjs --all
//
// Each lesson gets: cover → teaching pages → "Try it!" → "Watch & learn" video → back cover.
// Prep "module check" lessons get: cover → project brief → back cover (no video).
// Every YouTube ID is checked live (must exist and allow embedding); the caption
// is the real video title and channel. Results are cached in video-cache.json.
//
// Page shorthand (in `pages`): ["Page title", ...blocks]
//   "L:text" lead · "P:text" or plain string = paragraph · "T:" tip · "F:" did-you-know
//   "W:" warning · "E:Title|text" example · "H:" heading · "Q:text" quote
//   [..] bullet list · ["1.", ..] numbered list · {check:[..]} checklist
//   {terms:[[term, meaning], ..]} · {table:[[headers..],[row..],..], title?} · {code:"..."}
// Quiz: [question, [4 options], correctIndex, explanation]

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve("content/teen-programme");
const CACHE = path.join(ROOT, "video-cache.json");
const cache = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, "utf8")) : {};

export async function videoInfo(id) {
  if (cache[id]?.ok) return cache[id];
  const url = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`;
  const res = await fetch(url);
  const info = res.ok ? { ok: true, ...(({ title, author_name }) => ({ title, channel: author_name }))(await res.json()) } : { ok: false, status: res.status };
  cache[id] = info;
  fs.writeFileSync(CACHE, JSON.stringify(cache, null, 2) + "\n");
  return info;
}

function block(x) {
  if (Array.isArray(x)) {
    if (x[0] === "1.") return { type: "numbered-list", items: x.slice(1) };
    return { type: "bullet-list", items: x };
  }
  if (x && typeof x === "object") {
    if (x.check) return { type: "checklist", items: x.check };
    if (x.terms) return { type: "key-terms", items: x.terms.map(([term, meaning]) => ({ term, meaning })) };
    if (x.table) return { type: "table", ...(x.title ? { title: x.title } : {}), headers: x.table[0], rows: x.table.slice(1) };
    if (x.code !== undefined) return { type: "code", text: x.code };
    return x; // already a full block
  }
  const m = String(x).match(/^([LPTFWEHQ]):\s?([\s\S]*)$/);
  if (!m) return { type: "paragraph", text: x };
  const [, k, t] = m;
  if (k === "E") {
    const [title, ...rest] = t.split("|");
    return rest.length ? { type: "example", title: title.trim(), text: rest.join("|").trim() } : { type: "example", text: t };
  }
  return { type: { L: "lead", P: "paragraph", T: "tip", F: "did-you-know", W: "warning", H: "heading", Q: "quote" }[k], text: t };
}

export function videoSlide(lessonTitle, objectives, id, info) {
  return {
    title: "Watch & learn",
    blocks: [
      { type: "paragraph", text: `Watch this short video about **${lessonTitle.replace(/\s*\(.*\)$/, "")}**. Watch it once, then watch again and pause when you learn something new.` },
      { type: "video", youtube_video_code: id, caption: `${info.title} — ${info.channel}` },
      { type: "paragraph", text: "While you watch, look for:" },
      { type: "bullet-list", items: objectives },
      { type: "tip", text: "This video is from another channel, so the words may be a little different from ours. Only watch more YouTube videos with a grown-up's OK." },
    ],
  };
}

export async function buildCourse(src) {
  const errors = [];
  const flat = [];
  src.modules.forEach((m, mi) => m.lessons.forEach((l, li) => flat.push({ m, mi, l, li })));

  const modules = [];
  for (const [mi, m] of src.modules.entries()) {
    const lessons = [];
    for (const [li, l] of m.lessons.entries()) {
      const at = `M${mi + 1}L${li + 1}`;
      const idx = flat.findIndex((f) => f.mi === mi && f.li === li);
      const nxt = flat[idx + 1];
      const next = nxt
        ? nxt.mi === mi
          ? `Next: ${nxt.l.title}`
          : `Next module: ${nxt.m.title}`
        : src.nextCourse
          ? `Next: ${src.nextCourse}`
          : undefined;
      const isCheck = !!l.check;
      const eyebrow = isCheck ? `${src.title} · Module ${mi + 1} · Module check` : `${src.title} · Module ${mi + 1} · Lesson ${li + 1}`;

      const slides = [
        { title: l.title, blocks: [{ type: "cover", eyebrow, title: l.title, subtitle: l.sub, minutes: l.min ?? (isCheck ? 30 : 12), objectives: l.obj }] },
      ];
      for (const p of l.pages ?? []) {
        const [title, ...blocks] = p;
        slides.push({ title, blocks: blocks.map(block) });
      }
      if (l.try) {
        const [title, text, steps, deliverable] = l.try;
        slides.push({ title: `Try it! ${title}`, blocks: [{ type: "classwork", title, text, steps, deliverable }] });
      }
      if (!isCheck) {
        if (!l.vid) errors.push(`${at}: no video`);
        else {
          const info = await videoInfo(l.vid);
          if (!info.ok) errors.push(`${at}: video ${l.vid} failed (${info.status})`);
          else slides.push(videoSlide(l.title, l.obj, l.vid, info));
        }
      }
      slides.push({
        title: l.doneTitle ?? (isCheck ? "Module complete!" : "Well done!"),
        blocks: [{ type: "back-cover", title: l.doneTitle ?? (isCheck ? "Module complete!" : "Well done!"), covered: l.recap, tips: l.tips ?? [], ...(next ? { next } : {}), closing: l.end }],
      });

      if (!l.obj?.length) errors.push(`${at}: no objectives`);
      if (!l.recap?.length) errors.push(`${at}: no recap`);
      const wantQ = isCheck ? 8 : 5;
      if ((l.quiz ?? []).length < wantQ) errors.push(`${at}: ${l.quiz?.length ?? 0} questions, want ${wantQ}`);
      lessons.push({
        title: l.title,
        slides,
        quiz: (l.quiz ?? []).map(([q, options, answer, why]) => ({ q, options, answer, why })),
      });
    }
    modules.push({ title: m.title, summary: m.summary, lessons });
  }
  if (errors.length) throw new Error(`${src.slug}:\n  ` + errors.join("\n  "));
  return { slug: src.slug, course: src.course, modules };
}

async function buildFile(file) {
  const src = (await import(pathToFileURL(path.resolve(file)).href)).default;
  const out = await buildCourse(src);
  const target = path.join(ROOT, "courses", path.basename(file).replace(/\.mjs$/, ".json"));
  fs.writeFileSync(target, JSON.stringify(out, null, 2) + "\n");
  const ls = out.modules.flatMap((m) => m.lessons);
  console.log(`${path.relative(process.cwd(), target)}: ${out.modules.length} modules, ${ls.length} lessons, ${ls.reduce((n, l) => n + l.slides.length, 0)} slides, ${ls.reduce((n, l) => n + l.quiz.length, 0)} questions`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  const files = args.includes("--all")
    ? fs.readdirSync(path.join(ROOT, "src")).filter((f) => f.endsWith(".mjs")).sort().map((f) => path.join(ROOT, "src", f))
    : args;
  let failed = 0;
  for (const f of files) {
    try {
      await buildFile(f);
    } catch (e) {
      failed++;
      console.error(e.message);
    }
  }
  process.exit(failed ? 1 : 0);
}
