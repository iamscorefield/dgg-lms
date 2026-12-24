import "server-only";
// Designed PDF reports (A4) sent by the admin from DGG Academy:
//   - renderProgressPdf: a learner's progress, every course, module and lesson
//     (read, video watched, quiz passed)
//   - renderTutorPdf: a tutor's performance, their students' progress and
//     their sessions and activity
// Both share one look: Inter, purple #512d7c, gold #f2b42c, the crest logo.
import fs from "node:fs";
import path from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type PDFFont, type PDFPage, type RGB } from "pdf-lib";
import { packageLabel, totals, type CourseReport, type LessonRow } from "@/lib/progress-report";
import type { TutorReport } from "@/lib/tutor-report";

const W = 595.28;
const H = 841.89;
const M = 40; // page margin
const PURPLE = rgb(0x51 / 255, 0x2d / 255, 0x7c / 255);
const PURPLE_DARK = rgb(0x2e / 255, 0x1a / 255, 0x47 / 255);
const GOLD = rgb(0xf2 / 255, 0xb4 / 255, 0x2c / 255);
const GOLD_TINT = rgb(0xfd / 255, 0xf6 / 255, 0xe3 / 255);
const LILAC = rgb(0xf4 / 255, 0xef / 255, 0xfa / 255);
const LILAC_LINE = rgb(0xe6 / 255, 0xdd / 255, 0xf1 / 255);
const INK = rgb(0x1e / 255, 0x29 / 255, 0x3b / 255);
const GREY = rgb(0x64 / 255, 0x74 / 255, 0x8b / 255);
const LIGHT = rgb(0x94 / 255, 0xa3 / 255, 0xb8 / 255);
const GREEN = rgb(0x10 / 255, 0xb9 / 255, 0x81 / 255);
const RED = rgb(0xef / 255, 0x44 / 255, 0x44 / 255);
const RED_TINT = rgb(0xfe / 255, 0xe2 / 255, 0xe2 / 255);
const AMBER = rgb(0xf5 / 255, 0x9e / 255, 0x0b / 255);
const WHITE = rgb(1, 1, 1);

// Learner lesson table columns (x positions).
const COL_READ = W - M - 170;
const COL_VIDEO = W - M - 115;
const COL_QUIZ = W - M - 60;
const ROW_H = 17;

const asset = (name: string) => fs.readFileSync(path.join(process.cwd(), "src", "lib", "pdf-assets", name));
const barColour = (pct: number) => (pct >= 100 ? GREEN : pct >= 25 ? PURPLE : GOLD);
const lagosDate = (d: Date | string, long = true) =>
  new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: long ? "long" : "short",
    year: "numeric",
    timeZone: "Africa/Lagos",
  });

/** A report page builder: fonts, text helpers, page breaks, the cover header, note, cards and footer. */
async function startReport(opts: {
  title: string; // e.g. "Learning Progress Report"
  preparedFor: string;
  scope: string;
  note: string;
  runningHead: string; // shown on continuation pages
  docTitle: string;
}) {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(opts.docTitle);
  doc.setAuthor("DGG Academy");
  doc.setCreator("DGG Academy");
  const regular = await doc.embedFont(asset("inter-400.ttf"), { subset: true });
  const bold = await doc.embedFont(asset("inter-700.ttf"), { subset: true });
  const heavy = await doc.embedFont(asset("inter-800.ttf"), { subset: true });
  const crest = await doc.embedPng(asset("logo-crest.png"));
  const supported = new Set(regular.getCharacterSet());
  // Keep only characters the font can draw (no emoji, no unusual symbols).
  const clean = (s: string) =>
    Array.from(s.replace(/[\r\t]/g, " "))
      .filter((ch) => ch === "\n" || supported.has(ch.codePointAt(0)!))
      .join("");

  const k = {
    doc,
    regular,
    bold,
    heavy,
    page: doc.addPage([W, H]) as PDFPage,
    y: H,
    text(s: string, x: number, y: number, size: number, font: PDFFont = regular, color: RGB = INK) {
      k.page.drawText(clean(s), { x, y, size, font, color });
    },
    width: (s: string, size: number, font: PDFFont = regular) => font.widthOfTextAtSize(clean(s), size),
    fit(s: string, max: number, size: number, font: PDFFont = regular) {
      let t = clean(s);
      if (font.widthOfTextAtSize(t, size) <= max) return t;
      while (t.length > 1 && font.widthOfTextAtSize(`${t}…`, size) > max) t = t.slice(0, -1);
      return `${t.trimEnd()}…`;
    },
    wrap(s: string, max: number, size: number, font: PDFFont = regular) {
      const lines: string[] = [];
      for (const para of clean(s).split("\n")) {
        let line = "";
        for (const word of para.split(/\s+/).filter(Boolean)) {
          const next = line ? `${line} ${word}` : word;
          if (font.widthOfTextAtSize(next, size) > max && line) {
            lines.push(line);
            line = word;
          } else line = next;
        }
        lines.push(line);
      }
      return lines;
    },
    /** Continuation pages: a slim purple strip with whose report it is. */
    newPage() {
      k.page = doc.addPage([W, H]);
      k.page.drawRectangle({ x: 0, y: H - 34, width: W, height: 34, color: PURPLE });
      k.text("DGG ACADEMY", M, H - 21, 8, heavy, GOLD);
      const right = k.fit(opts.runningHead, W / 2, 8);
      k.text(right, W - M - k.width(right, 8), H - 21, 8, regular, WHITE);
      k.y = H - 60;
    },
    need(h: number) {
      if (k.y - h < 50) k.newPage();
    },
    /** Four summary cards in a row. */
    cards(list: [string, string][]) {
      const gap = 10;
      const cw = (W - 2 * M - gap * 3) / 4;
      list.slice(0, 4).forEach(([big, label], i) => {
        const x = M + i * (cw + gap);
        k.page.drawRectangle({ x, y: k.y - 58, width: cw, height: 58, color: LILAC, borderColor: LILAC_LINE, borderWidth: 0.8 });
        k.text(k.fit(big, cw - 20, 18, heavy), x + 12, k.y - 30, 18, heavy, PURPLE);
        k.text(k.fit(label, cw - 20, 7.5), x + 12, k.y - 46, 7.5, regular, GREY);
      });
      k.y -= 76;
    },
    /** A section title with a thin rule above it. */
    section(label: string, title: string) {
      k.need(90);
      k.page.drawLine({ start: { x: M, y: k.y }, end: { x: W - M, y: k.y }, thickness: 0.8, color: LILAC_LINE });
      k.y -= 18;
      if (label) {
        k.text(label.toUpperCase(), M, k.y, 7.5, heavy, AMBER);
        k.y -= 16;
      }
      for (const l of k.wrap(title, W - 2 * M - 60, 13, heavy).slice(0, 2)) {
        k.text(l, M, k.y, 13, heavy, PURPLE_DARK);
        k.y -= 16;
      }
    },
    bar(pct: number, x: number, y: number, w: number, h = 7) {
      k.page.drawRectangle({ x, y, width: w, height: h, color: LILAC_LINE });
      if (pct > 0) k.page.drawRectangle({ x, y, width: (w * Math.min(pct, 100)) / 100, height: h, color: barColour(pct) });
    },
    /** Page numbers on every page, then the file. */
    async finish() {
      const pages = doc.getPages();
      pages.forEach((p, i) => {
        const f = clean(`DGG Academy · learning.dglobalgrowthfield.com · Page ${i + 1} of ${pages.length}`);
        p.drawText(f, { x: (W - regular.widthOfTextAtSize(f, 7.5)) / 2, y: 24, size: 7.5, font: regular, color: LIGHT });
      });
      return doc.save();
    },
  };

  // ---- Cover header: purple band, the crest logo, title and who it is for
  const p = k.page;
  p.drawRectangle({ x: 0, y: H - 140, width: W, height: 140, color: PURPLE });
  p.drawCircle({ x: W - 70, y: H - 30, size: 90, color: PURPLE_DARK, opacity: 0.35 });
  p.drawRectangle({ x: 0, y: H - 144, width: W, height: 4, color: GOLD });
  p.drawImage(crest, { x: M - 6, y: H - 124, width: 104, height: 104 });
  const tx = M + 112;
  k.text("DGG ACADEMY", tx, H - 44, 9, heavy, GOLD);
  k.text(k.fit(opts.title, W - tx - M, 23, heavy), tx, H - 74, 23, heavy, WHITE);
  k.text(k.fit(`Prepared for ${opts.preparedFor}`, W - tx - M, 12, bold), tx, H - 98, 12, bold, WHITE);
  k.text(k.fit(`${opts.scope}  ·  ${lagosDate(new Date())}`, W - tx - M, 10), tx, H - 116, 10, regular, rgb(0.86, 0.8, 0.94));
  k.y = H - 170;

  // ---- Admin note
  const note = opts.note.trim();
  if (note) {
    const lines = k.wrap(note, W - 2 * M - 34, 10);
    const h = 30 + lines.length * 14;
    p.drawRectangle({ x: M, y: k.y - h, width: W - 2 * M, height: h, color: GOLD_TINT });
    p.drawRectangle({ x: M, y: k.y - h, width: 4, height: h, color: GOLD });
    k.text("A note from the DGG Academy team", M + 18, k.y - 18, 9, bold, PURPLE);
    lines.forEach((l, i) => k.text(l, M + 18, k.y - 34 - i * 14, 10, regular, INK));
    k.y -= h + 18;
  }
  return k;
}

type Kit = Awaited<ReturnType<typeof startReport>>;

// ======================================================= Learner progress

export async function renderProgressPdf(opts: {
  learnerName: string;
  scope: string;
  note: string;
  reports: CourseReport[];
}): Promise<Uint8Array> {
  const k = await startReport({
    title: "Learning Progress Report",
    preparedFor: opts.learnerName,
    scope: opts.scope,
    note: opts.note,
    runningHead: `Progress report · ${opts.learnerName}`,
    docTitle: `Progress report: ${opts.learnerName}`,
  });
  const { bold, heavy, regular } = k;

  const t = totals(opts.reports);
  k.cards([
    [`${t.pct}%`, `Average · ${t.courses} course${t.courses === 1 ? "" : "s"}`],
    [`${t.lessonsRead}/${t.lessonsTotal}`, "Lessons read"],
    [`${t.videosWatched}/${t.videosTotal}`, "Videos watched"],
    [`${t.quizzesPassed}/${t.quizzesTotal}`, "Quizzes passed"],
  ]);

  // Legend
  const legendY = k.y - 4;
  let lx = M;
  const legend = (draw: (page: PDFPage, cx: number, cy: number) => void, label: string) => {
    draw(k.page, lx + 5, legendY + 3);
    k.text(label, lx + 14, legendY, 8, regular, GREY);
    lx += 14 + k.width(label, 8) + 18;
  };
  legend(tick, "Done");
  legend(cross, "Not yet");
  legend(tried, "Quiz tried, not passed");
  legend(dash, "No video / quiz in this lesson");
  k.y -= 26;

  for (const r of opts.reports) {
    k.need(120);
    k.section(packageLabel(r.pkg), r.title);
    const barW = W - 2 * M - 50;
    k.bar(r.pct, M, k.y - 2, barW);
    const pctS = `${r.pct}%`;
    k.text(pctS, W - M - k.width(pctS, 11, heavy), k.y - 2, 11, heavy, PURPLE);
    k.y -= 18;
    const stats =
      `${r.doneModules} of ${r.totalModules} modules done  ·  ${r.lessonsRead} of ${r.lessonsTotal} lessons read` +
      (r.videosTotal ? `  ·  ${r.videosWatched} of ${r.videosTotal} videos watched` : "") +
      (r.quizzesTotal ? `  ·  ${r.quizzesPassed} of ${r.quizzesTotal} quizzes passed` : "");
    k.text(k.fit(stats, W - 2 * M, 8.5), M, k.y, 8.5, regular, GREY);
    k.y -= 20;

    const header = () => {
      k.text("LESSON", M + 8, k.y, 7, bold, LIGHT);
      for (const [label, x] of [["READ", COL_READ], ["VIDEO", COL_VIDEO], ["QUIZ", COL_QUIZ]] as const)
        k.text(label, x - k.width(label, 7, bold) / 2, k.y, 7, bold, LIGHT);
      k.y -= 20;
    };
    header();

    for (const m of r.modules) {
      k.need(ROW_H * 2 + 6);
      k.page.drawRectangle({ x: M, y: k.y - 6, width: W - 2 * M, height: ROW_H + 2, color: LILAC });
      const status = !m.lessons.length ? "No lessons yet" : m.done ? "Module done" : `${m.read} of ${m.lessons.length} read`;
      const sw = k.width(status, 8, bold);
      k.text(k.fit(`Module ${m.position} · ${m.title}`, W - 2 * M - sw - 30, 9, bold), M + 8, k.y, 9, bold, PURPLE);
      k.text(status, W - M - 8 - sw, k.y, 8, bold, m.done ? GREEN : GREY);
      k.y -= ROW_H + 4;

      for (const l of m.lessons) {
        if (k.y - ROW_H < 50) {
          k.newPage();
          k.text(k.fit(`${r.title} (continued)`, W - 2 * M, 9, bold), M, k.y, 9, bold, PURPLE);
          k.y -= 16;
          header();
        }
        k.text(k.fit(`${l.n}. ${l.title}`, COL_READ - M - 30, 8.5), M + 8, k.y, 8.5, regular, INK);
        mark(k.page, COL_READ, k.y + 3, l.read);
        if (l.video == null) dash(k.page, COL_VIDEO, k.y + 3);
        else mark(k.page, COL_VIDEO, k.y + 3, l.video);
        quizMark(k, l.quiz);
        k.page.drawLine({ start: { x: M + 8, y: k.y - 6 }, end: { x: W - M, y: k.y - 6 }, thickness: 0.4, color: LILAC_LINE });
        k.y -= ROW_H;
      }
      k.y -= 4;
    }
    k.y -= 10;
  }

  if (!opts.reports.length) k.text("No courses to report on yet.", M, k.y, 11, regular, GREY);
  return k.finish();
}

// ======================================================= Tutor performance

export async function renderTutorPdf(opts: { report: TutorReport; note: string }): Promise<Uint8Array> {
  const r = opts.report;
  const k = await startReport({
    title: "Tutor Performance Report",
    preparedFor: r.tutorName,
    scope: "All time",
    note: opts.note,
    runningHead: `Performance report · ${r.tutorName}`,
    docTitle: `Performance report: ${r.tutorName}`,
  });
  const { bold, heavy, regular } = k;
  const avg = r.students.length ? Math.round(r.students.reduce((s, x) => s + x.pct, 0) / r.students.length) : 0;
  const groupRun = r.groupStudy.approved;
  k.cards([
    [String(r.students.length), `Student${r.students.length === 1 ? "" : "s"} assigned`],
    [String(r.sessions.completed), "1-to-1 sessions done"],
    [`${avg}%`, "Average student progress"],
    [String(groupRun + r.peerSessions), "Group & peer sessions"],
  ]);

  // ---- Students
  k.section("Your students", "How each of your students is doing");
  const cols = { prog: M + 205, lessons: M + 305, videos: M + 355, quizzes: M + 405, last: W - M - 8 };
  const header = () => {
    k.text("STUDENT · COURSE", M + 8, k.y, 7, bold, LIGHT);
    k.text("PROGRESS", cols.prog, k.y, 7, bold, LIGHT);
    k.text("LESSONS", cols.lessons, k.y, 7, bold, LIGHT);
    k.text("VIDEOS", cols.videos, k.y, 7, bold, LIGHT);
    k.text("QUIZZES", cols.quizzes, k.y, 7, bold, LIGHT);
    const la = "LAST ACTIVE";
    k.text(la, cols.last - k.width(la, 7, bold), k.y, 7, bold, LIGHT);
    k.y -= 18;
  };
  if (!r.students.length) {
    k.text("No students are assigned to you yet.", M, k.y, 10, regular, GREY);
    k.y -= 24;
  } else {
    header();
    r.students.forEach((s, i) => {
      if (k.y - 30 < 50) {
        k.newPage();
        header();
      }
      if (i % 2 === 0) k.page.drawRectangle({ x: M, y: k.y - 18, width: W - 2 * M, height: 32, color: LILAC });
      k.text(k.fit(`${s.name}${s.teen ? " (Teen)" : ""}`, cols.prog - M - 20, 9, bold), M + 8, k.y, 9, bold, INK);
      k.text(k.fit(s.course, cols.prog - M - 20, 7.5), M + 8, k.y - 11, 7.5, regular, GREY);
      k.bar(s.pct, cols.prog, k.y - 1, 60, 6);
      k.text(`${s.pct}%`, cols.prog + 66, k.y - 1, 8.5, heavy, PURPLE);
      k.text(`${s.lessonsRead}/${s.lessonsTotal}`, cols.lessons, k.y - 1, 8.5, regular, INK);
      k.text(`${s.videosWatched}/${s.videosTotal}`, cols.videos, k.y - 1, 8.5, regular, INK);
      k.text(`${s.quizzesPassed}/${s.quizzesTotal}`, cols.quizzes, k.y - 1, 8.5, regular, INK);
      const last = s.lastActive ? lagosDate(s.lastActive, false) : "Not started";
      k.text(last, cols.last - k.width(last, 8), k.y - 1, 8, regular, s.lastActive ? INK : GREY);
      const ses = `1-to-1: ${s.sessionsDone} done${s.sessionsUpcoming ? `, ${s.sessionsUpcoming} booked` : ""}`;
      k.text(ses, cols.prog, k.y - 12, 7, regular, GREY);
      k.y -= 32;
    });
    k.y -= 6;
  }

  // ---- Sessions & activity
  k.section("Teaching activity", "Sessions and activity");
  const rows: [string, string, RGB?][] = [
    ["1-to-1 sessions done", String(r.sessions.completed)],
    ["1-to-1 sessions booked (coming up)", String(r.sessions.upcoming)],
    ["1-to-1 sessions past their time, not marked done", String(r.sessions.missed), r.sessions.missed ? RED : undefined],
    ["Group study sessions run (approved)", String(r.groupStudy.approved)],
    ["Group study requests waiting / declined / cancelled", `${r.groupStudy.pending} / ${r.groupStudy.declined} / ${r.groupStudy.cancelled}`],
    ["Peer prep sessions created", String(r.peerSessions)],
    ["Resources shared with students", String(r.resources)],
  ];
  if (r.teachesTeens || r.safeguarding) {
    const sg = r.safeguarding;
    const ok = !!sg?.cleared && (!sg.expiresOn || sg.expiresOn >= new Date().toISOString().slice(0, 10));
    rows.push([
      "Safeguarding clearance (Teen Programme)",
      ok ? `Cleared${sg?.expiresOn ? ` until ${lagosDate(sg.expiresOn, false)}` : ""}` : "Not cleared / expired",
      ok ? GREEN : RED,
    ]);
  }
  for (const [label, value, colour] of rows) {
    k.need(22);
    k.text(label, M + 8, k.y, 9.5, regular, INK);
    k.text(value, W - M - 8 - k.width(value, 9.5, bold), k.y, 9.5, bold, colour ?? PURPLE);
    k.page.drawLine({ start: { x: M + 8, y: k.y - 7 }, end: { x: W - M, y: k.y - 7 }, thickness: 0.4, color: LILAC_LINE });
    k.y -= 21;
  }
  return k.finish();
}

// ---- Status icons (drawn, so they look the same in every PDF viewer)
function tick(page: PDFPage, cx: number, cy: number) {
  page.drawCircle({ x: cx, y: cy, size: 5.5, color: GREEN });
  page.drawLine({ start: { x: cx - 2.6, y: cy + 0.1 }, end: { x: cx - 0.7, y: cy - 2 }, thickness: 1.3, color: WHITE });
  page.drawLine({ start: { x: cx - 0.7, y: cy - 2 }, end: { x: cx + 2.8, y: cy + 2.2 }, thickness: 1.3, color: WHITE });
}
function cross(page: PDFPage, cx: number, cy: number) {
  page.drawCircle({ x: cx, y: cy, size: 5.5, color: RED_TINT, borderColor: RED, borderWidth: 0.8 });
  page.drawLine({ start: { x: cx - 2, y: cy - 2 }, end: { x: cx + 2, y: cy + 2 }, thickness: 1.1, color: RED });
  page.drawLine({ start: { x: cx - 2, y: cy + 2 }, end: { x: cx + 2, y: cy - 2 }, thickness: 1.1, color: RED });
}
function tried(page: PDFPage, cx: number, cy: number) {
  page.drawCircle({ x: cx, y: cy, size: 5.5, color: GOLD_TINT, borderColor: AMBER, borderWidth: 0.8 });
  page.drawLine({ start: { x: cx, y: cy + 2.4 }, end: { x: cx, y: cy - 0.6 }, thickness: 1.2, color: AMBER });
  page.drawCircle({ x: cx, y: cy - 2.2, size: 0.7, color: AMBER });
}
function dash(page: PDFPage, cx: number, cy: number) {
  page.drawLine({ start: { x: cx - 3, y: cy }, end: { x: cx + 3, y: cy }, thickness: 1, color: LIGHT });
}
const mark = (page: PDFPage, cx: number, cy: number, ok: boolean) => (ok ? tick(page, cx, cy) : cross(page, cx, cy));

function quizMark(k: Kit, q: LessonRow["quiz"]) {
  const y = k.y;
  if (q === "none") return dash(k.page, COL_QUIZ, y + 3);
  if (q === "not_yet") return cross(k.page, COL_QUIZ, y + 3);
  if (q.passed) tick(k.page, COL_QUIZ - (q.score != null ? 10 : 0), y + 3);
  else tried(k.page, COL_QUIZ - 10, y + 3);
  if (q.score != null) k.text(`${q.score}%`, COL_QUIZ - 2, y, 7.5, k.regular, q.passed ? GREEN : AMBER);
}
