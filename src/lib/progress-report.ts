import "server-only";
// Lesson-by-lesson progress report for one learner and one course, written as
// plain text so it can go into their Messages (web and app) and by email.
// Same "read" rule as progress-rule.ts: lesson k of a module is read when the
// module's lessons are all done or current_lesson_index has reached k.
import { createAdminClient } from "@/lib/supabase-admin";
import { bundleCovers, coursePct, scoreModule } from "@/lib/progress-rule";

const MAX_BODY = 5000; // mail_messages.body limit

const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

export type ReportCourse = { id: number; title: string };

/** Courses the learner is in (enrolled, free for them, or started). */
export async function reportableCourses(userId: string): Promise<{ kind: "student" | "teen"; courses: ReportCourse[] } | null> {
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

  const list = (courses ?? []).filter((c) => {
    const isTeenCourse = String(c.course_type ?? "").startsWith("teen_");
    if (isTeenCourse !== teen) return false;
    return (
      paid.has(c.id) ||
      started.has(c.id) ||
      (teen && c.course_type === "teen_free") ||
      (!teen && bundleCovers(c.course_type, who))
    );
  });
  return { kind: teen ? "teen" : "student", courses: list.map((c) => ({ id: c.id, title: c.title })) };
}

/** The report text for one course. Returns null if the course doesn't exist. */
export async function buildCourseReport(userId: string, courseId: number): Promise<{ title: string; text: string } | null> {
  const db = createAdminClient();
  const cid = String(courseId);
    const [
    { data: course },
    { data: modules },
    { data: lessons },
    { data: quizzes },
    { data: attempts },
    { data: videoSlides },
    { data: views },
  ] = await Promise.all([
    db.from("courses").select("id, title").eq("id", courseId).maybeSingle(),
    db.from("course_modules").select("id, title, sort_order").eq("course_id", courseId).order("sort_order"),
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
  if (!course) return null;

  const mods = modules ?? [];
  const { data: progress } = mods.length
    ? await db
        .from("user_module_progress")
        .select("module_id, current_lesson_index, lessons_completed, assessments_completed")
        .eq("user_id", userId)
        .in("module_id", mods.map((m) => m.id))
    : { data: [] as never[] };
  const progressBy = new Map((progress ?? []).map((p) => [p.module_id, p]));

  // Lessons and quizzes keyed by module position (lesson_slides / quiz tables use the position).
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

  let scoreSum = 0;
  let doneModules = 0;
  let readTotal = 0;
  let lessonTotal = 0;
  let quizTotal = 0;
    let quizPassed = 0;
  let videoTotal = 0;
  let videoWatched = 0;
  const sections: string[] = [];

  mods.forEach((m, i) => {
    const pos = String(i + 1);
    const ls = (lessonsBy.get(pos) ?? []).sort((a, b) => a.n - b.n);
    const row = progressBy.get(m.id);
    const { done, read, score } = scoreModule(
      row ?? { lessons_completed: false, assessments_completed: false, current_lesson_index: 0 },
      ls.length
    );
    scoreSum += score;
    if (done) doneModules++;
    readTotal += read;
    lessonTotal += ls.length;

    const lines: string[] = [];
    let modQuizzes = 0;
        let modPassed = 0;
    let modVideos = 0;
    let modWatched = 0;
    for (const l of ls) {
      const isRead = !!row?.lessons_completed || l.n <= (row?.current_lesson_index ?? 0);
      const key = `${pos}:${l.n}`;
      let quiz = "no quiz";
      if (hasQuiz.has(key)) {
        modQuizzes++;
        const b = best.get(key);
        if (b?.passed || (row?.assessments_completed && !b)) {
          modPassed++;
          quiz = b ? `✓ Quiz passed (${b.score}%)` : "✓ Quiz passed";
        } else quiz = b ? `✗ Quiz tried, not passed yet (${b.score}%)` : "✗ Quiz not done yet";
      }
            let video = "";
      if (hasVideo.has(key)) {
        modVideos++;
        if (watched.has(key)) modWatched++;
        video = watched.has(key) ? " · ✓ Video watched" : " · ✗ Video not watched yet";
      }
      lines.push(`  Lesson ${l.n}: ${cut(l.title || `Lesson ${l.n}`, 48)}\n    ${isRead ? "✓ Read" : "✗ Not read yet"}${video} · ${quiz}`);
    }
    quizTotal += modQuizzes;
        quizPassed += modPassed;
    videoTotal += modVideos;
    videoWatched += modWatched;


    const head = `Module ${i + 1}: ${cut(m.title, 60)}`;
    if (!ls.length) sections.push(`${head}\n  No lessons yet.`);
    else if (read === ls.length && modPassed === modQuizzes)
            sections.push(
        `${head}\n  ✓ All ${ls.length} lessons read${modQuizzes ? " · ✓ all quizzes passed" : ""}${
          modVideos ? ` · ${modWatched === modVideos ? "✓ all" : `${modWatched} of ${modVideos}`} videos watched` : ""
        }`
      );
        else if (read === 0 && !modWatched && ![...best.keys()].some((k) => k.startsWith(`${pos}:`)))
      sections.push(`${head}\n  ✗ Not started yet (${ls.length} lesson${ls.length === 1 ? "" : "s"})`);
    else sections.push(`${head}\n${lines.join("\n")}`);
  });

  const pct = coursePct(scoreSum, doneModules, mods.length);
  const summary =
    `PROGRESS REPORT: ${course.title}\n` +
    `Overall: ${pct}% · ${doneModules} of ${mods.length} modules done · ${readTotal} of ${lessonTotal} lessons read` +
          (videoTotal ? ` · ${videoWatched} of ${videoTotal} videos watched` : "") +
    (quizTotal ? ` · ${quizPassed} of ${quizTotal} quizzes passed` : "");

  let text = `${summary}\n\n${sections.join("\n\n")}`;
  if (text.length > MAX_BODY - 600) {
    // Very long course: keep the summary and as many modules as fit.
    const kept: string[] = [];
    let len = summary.length + 100;
    for (const s of sections) {
      if (len + s.length + 2 > MAX_BODY - 700) break;
      kept.push(s);
      len += s.length + 2;
    }
    text = `${summary}\n\n${kept.join("\n\n")}\n\n…and ${sections.length - kept.length} more modules. Open the course to see the rest.`;
  }
  return { title: course.title, text };
}

/** Full message body: the admin's note, then the report. Fits the 5000-character limit. */
export function reportBody(note: string, report: string) {
  const n = note.trim();
  const body = n ? `${n}\n\n${report}` : report;
  return body.slice(0, MAX_BODY);
}
