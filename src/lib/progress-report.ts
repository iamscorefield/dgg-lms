import "server-only";
// Learning progress report for one learner: every course in the chosen
// package(s), module by module and lesson by lesson (read, video watched,
// quiz). Used for the PDF emailed to the learner (or a teen's parent) and the
// shorter text that goes into their Messages.
// Same "read" rule as progress-rule.ts: lesson k of a module is read when the
// module's lessons are all done or current_lesson_index has reached k.
import { createAdminClient } from "@/lib/supabase-admin";
import { bundleCovers, coursePct, scoreModule } from "@/lib/progress-rule";
import { PACKAGE_LABEL, type PackageKey } from "@/lib/admin-progress-labels";

const MAX_BODY = 5000; // mail_messages.body limit

const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

export type ReportCourse = { id: number; title: string; pkg: PackageKey };

const STUDENT_PKGS: PackageKey[] = ["free", "prep", "business", "main"];
const TEEN_PKGS: PackageKey[] = ["teen_free", "teen_prep", "teen_main"];

/**
 * Courses the learner has: every free course for their audience, paid courses,
 * Prep/Business packages, and anything they've started. Grouped by package.
 */
export async function reportableCourses(
  userId: string
): Promise<{ kind: "student" | "teen"; courses: ReportCourse[]; packages: PackageKey[] } | null> {
  const db = createAdminClient();
  const { data: who } = await db.from("profiles").select("role, prep_paid, business_paid").eq("id", userId).maybeSingle();
  if (!who || (who.role !== "student" && who.role !== "teen")) return null;
  const teen = who.role === "teen";

  const [{ data: courses }, { data: enrolled }, { data: progress }] = await Promise.all([
    db.from("courses").select("id, title, course_type").eq("status", "published").order("id"),
    db.from("enrollments").select("course_id").eq("student_id", userId).eq("payment_status", "paid"),
    db.from("user_module_progress").select("module_id").eq("user_id", userId),
  ]);
  const moduleIds = (progress ?? []).map((p) => p.module_id);
  const { data: startedMods } = moduleIds.length
    ? await db.from("course_modules").select("course_id").in("id", moduleIds)
    : { data: [] as { course_id: number }[] };
  const started = new Set((startedMods ?? []).map((m) => m.course_id));
  const paid = new Set((enrolled ?? []).map((e) => e.course_id));
  const allowedPkgs = teen ? TEEN_PKGS : STUDENT_PKGS;

  const list: ReportCourse[] = [];
  for (const c of courses ?? []) {
    const pkg = String(c.course_type ?? "main") as PackageKey;
    if (!allowedPkgs.includes(pkg)) continue;
    const has =
      pkg === "free" ||
      pkg === "teen_free" ||
      paid.has(c.id) ||
      started.has(c.id) ||
      (!teen && bundleCovers(c.course_type, who));
    if (has) list.push({ id: c.id, title: c.title, pkg });
  }
  const packages = allowedPkgs.filter((p) => list.some((c) => c.pkg === p));
  return { kind: teen ? "teen" : "student", courses: list, packages };
}

export type LessonRow = {
  n: number;
  title: string;
  read: boolean;
  video: boolean | null; // null: this lesson has no video
  quiz: { passed: boolean; score: number | null } | "none" | "not_yet";
};
export type ModuleRow = { position: number; title: string; done: boolean; read: number; lessons: LessonRow[] };
export type CourseReport = {
  id: number;
  title: string;
  pkg: PackageKey;
  pct: number;
  doneModules: number;
  totalModules: number;
  lessonsRead: number;
  lessonsTotal: number;
  videosWatched: number;
  videosTotal: number;
  quizzesPassed: number;
  quizzesTotal: number;
  lastActive: string | null;
  modules: ModuleRow[];
};

/** Everything about one course for one learner. Null if the course doesn't exist. */
export async function loadCourseReport(userId: string, course: ReportCourse): Promise<CourseReport | null> {
  const db = createAdminClient();
  const cid = String(course.id);
  const [
    { data: modules },
    { data: lessons },
    { data: quizzes },
    { data: attempts },
    { data: videoSlides },
    { data: views },
  ] = await Promise.all([
    db.from("course_modules").select("id, title, sort_order").eq("course_id", course.id).order("sort_order"),
    db
      .from("lesson_slides")
      .select("module_id, lesson_number, slide_title")
      .eq("course_id", cid)
      .eq("slide_index", 1)
      .order("lesson_number")
      .limit(2000),
    db.from("assessment_banks").select("module_id, lesson_number").eq("course_id", cid).limit(5000),
    db
      .from("quiz_attempts")
      .select("module_id, lesson_number, score, passed")
      .eq("user_id", userId)
      .eq("course_id", cid)
      .limit(2000),
    // Lessons that have a video (a "video" block in one of their slides).
    db
      .from("lesson_slides")
      .select("module_id, lesson_number")
      .eq("course_id", cid)
      .filter("slide_content", "cs", JSON.stringify([{ type: "video" }]))
      .limit(5000),
    db.from("lesson_video_views").select("module_id, lesson_number").eq("user_id", userId).eq("course_id", cid).limit(2000),
  ]);
  if (!modules) return null;

  const { data: progress } = modules.length
    ? await db
        .from("user_module_progress")
        .select("module_id, current_lesson_index, lessons_completed, assessments_completed, updated_at")
        .eq("user_id", userId)
        .in("module_id", modules.map((m) => m.id))
    : { data: [] as never[] };
  const progressBy = new Map((progress ?? []).map((p) => [p.module_id, p]));

  // Lessons, quizzes and videos are keyed by module position (as text) + lesson number.
  const lessonsBy = new Map<string, { n: number; title: string }[]>();
  for (const l of lessons ?? []) {
    const k = String(l.module_id);
    (lessonsBy.get(k) ?? lessonsBy.set(k, []).get(k)!).push({ n: l.lesson_number, title: l.slide_title ?? "" });
  }
  const hasQuiz = new Set((quizzes ?? []).map((q) => `${q.module_id}:${q.lesson_number}`));
  const hasVideo = new Set((videoSlides ?? []).map((v) => `${v.module_id}:${v.lesson_number}`));
  const watched = new Set((views ?? []).map((v) => `${v.module_id}:${v.lesson_number}`));
  const best = new Map<string, { score: number; passed: boolean }>();
  for (const a of attempts ?? []) {
    const k = `${a.module_id}:${a.lesson_number}`;
    const prev = best.get(k);
    const cur = { score: Math.round(Number(a.score ?? 0)), passed: !!a.passed };
    if (!prev || (cur.passed && !prev.passed) || (cur.passed === prev.passed && cur.score > prev.score)) best.set(k, cur);
  }

  const out: CourseReport = {
    id: course.id,
    title: course.title,
    pkg: course.pkg,
    pct: 0,
    doneModules: 0,
    totalModules: modules.length,
    lessonsRead: 0,
    lessonsTotal: 0,
    videosWatched: 0,
    videosTotal: 0,
    quizzesPassed: 0,
    quizzesTotal: 0,
    lastActive: (progress ?? []).reduce<string | null>(
      (m, p) => (p.updated_at && (!m || p.updated_at > m) ? p.updated_at : m),
      null
    ),
    modules: [],
  };
  let scoreSum = 0;

  modules.forEach((m, i) => {
    const pos = String(i + 1);
    const ls = (lessonsBy.get(pos) ?? []).sort((a, b) => a.n - b.n);
    const row = progressBy.get(m.id);
    const { done, read, score } = scoreModule(
      row ?? { lessons_completed: false, assessments_completed: false, current_lesson_index: 0 },
      ls.length
    );
    scoreSum += score;
    if (done) out.doneModules++;
    out.lessonsRead += read;
    out.lessonsTotal += ls.length;

    const rows: LessonRow[] = ls.map((l) => {
      const key = `${pos}:${l.n}`;
      const isRead = !!row?.lessons_completed || l.n <= (row?.current_lesson_index ?? 0);
      let quiz: LessonRow["quiz"] = "none";
      if (hasQuiz.has(key)) {
        out.quizzesTotal++;
        const b = best.get(key);
        // Older progress may only have the module flag, with no attempt row.
        if (b) quiz = { passed: b.passed, score: b.score };
        else quiz = row?.assessments_completed ? { passed: true, score: null } : "not_yet";
        if (typeof quiz === "object" && quiz.passed) out.quizzesPassed++;
      }
      let video: boolean | null = null;
      if (hasVideo.has(key)) {
        out.videosTotal++;
        video = watched.has(key);
        if (video) out.videosWatched++;
      }
      return { n: l.n, title: l.title || `Lesson ${l.n}`, read: isRead, video, quiz };
    });
    out.modules.push({ position: i + 1, title: m.title, done, read, lessons: rows });
  });
  out.pct = coursePct(scoreSum, out.doneModules, modules.length);
  return out;
}

/** Reports for the chosen packages (or all of them). */
export async function loadReports(userId: string, courses: ReportCourse[]) {
  const list = await Promise.all(courses.map((c) => loadCourseReport(userId, c)));
  return list.filter((r): r is CourseReport => !!r);
}

export const packageLabel = (p: PackageKey) => PACKAGE_LABEL[p] ?? p;

export function totals(reports: CourseReport[]) {
  const sum = (k: keyof CourseReport) => reports.reduce((s, r) => s + (r[k] as number), 0);
  return {
    courses: reports.length,
    completed: reports.filter((r) => r.totalModules > 0 && r.doneModules === r.totalModules).length,
    pct: reports.length ? Math.round(reports.reduce((s, r) => s + r.pct, 0) / reports.length) : 0,
    lessonsRead: sum("lessonsRead"),
    lessonsTotal: sum("lessonsTotal"),
    videosWatched: sum("videosWatched"),
    videosTotal: sum("videosTotal"),
    quizzesPassed: sum("quizzesPassed"),
    quizzesTotal: sum("quizzesTotal"),
  };
}

const quizText = (q: LessonRow["quiz"]) =>
  q === "none"
    ? "no quiz"
    : q === "not_yet"
    ? "✗ Quiz not done yet"
    : q.passed
    ? `✓ Quiz passed${q.score != null ? ` (${q.score}%)` : ""}`
    : `✗ Quiz tried, not passed yet (${q.score}%)`;

function courseText(r: CourseReport) {
  const head =
    `${r.title}\n${r.pct}% · ${r.doneModules} of ${r.totalModules} modules done · ${r.lessonsRead} of ${r.lessonsTotal} lessons read` +
    (r.videosTotal ? ` · ${r.videosWatched} of ${r.videosTotal} videos watched` : "") +
    (r.quizzesTotal ? ` · ${r.quizzesPassed} of ${r.quizzesTotal} quizzes passed` : "");
  const mods = r.modules.map((m) => {
    const h = `  Module ${m.position}: ${cut(m.title, 60)}`;
    const touched = m.read > 0 || m.lessons.some((l) => l.video || (typeof l.quiz === "object"));
    if (!m.lessons.length) return `${h}\n    No lessons yet.`;
    const allQuiz = m.lessons.every((l) => l.quiz === "none" || (typeof l.quiz === "object" && l.quiz.passed));
    const allVideo = m.lessons.every((l) => l.video !== false);
    if (m.read === m.lessons.length && allQuiz && allVideo) return `${h}\n    ✓ Everything done`;
    if (!touched) return `${h}\n    ✗ Not started yet`;
    return `${h}\n${m.lessons
      .map(
        (l) =>
          `    Lesson ${l.n}: ${l.read ? "✓ Read" : "✗ Not read"}${
            l.video == null ? "" : l.video ? " · ✓ Video" : " · ✗ Video"
          } · ${quizText(l.quiz)}`
      )
      .join("\n")}`;
  });
  return { head, detail: mods.join("\n") };
}

/**
 * Text for Messages: the admin's note, the totals, each course's line, then as
 * much lesson detail as fits in one message. The PDF always has everything.
 */
export function messageBody(opts: { note: string; scope: string; reports: CourseReport[]; tail: string }) {
  const t = totals(opts.reports);
  const parts: string[] = [];
  if (opts.note.trim()) parts.push(opts.note.trim());
  parts.push(
    `PROGRESS REPORT: ${opts.scope}\n` +
      `${t.courses} course${t.courses === 1 ? "" : "s"} · average ${t.pct}% · ${t.lessonsRead} of ${t.lessonsTotal} lessons read` +
      (t.videosTotal ? ` · ${t.videosWatched} of ${t.videosTotal} videos watched` : "") +
      (t.quizzesTotal ? ` · ${t.quizzesPassed} of ${t.quizzesTotal} quizzes passed` : "")
  );
  const texts = opts.reports.map(courseText);
  parts.push(texts.map((x) => x.head).join("\n\n"));
  const tail = opts.tail;

  let body = parts.join("\n\n");
  const room = MAX_BODY - tail.length - 40;
  const details: string[] = [];
  for (const x of texts) {
    const block = `${x.head.split("\n")[0]}\n${x.detail}`;
    if (body.length + 2 + details.join("\n\n").length + block.length + 20 > room) break;
    details.push(block);
  }
  if (details.length) body += `\n\nLESSON BY LESSON\n\n${details.join("\n\n")}`;
  if (details.length < texts.length) body += "\n\n(More courses are in the PDF.)";
  return `${body}\n\n${tail}`.slice(0, MAX_BODY);
}
