// Seed (or re-seed) one Teen Programme course from a JSON file in
// content/teen-programme/courses/. Idempotent: the course is found by slug;
// on re-run only THAT course's modules, slides and quiz rows are replaced.
// It never touches any other course. New courses are created as 'draft'.
//
//   node scripts/content/seed-teen-course.mjs content/teen-programme/courses/f1-hello-computer.json [--dry]
//
// Reads NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY from .env.local.

import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const file = process.argv[2];
const dry = process.argv.includes("--dry");
if (!file) throw new Error("Usage: node scripts/content/seed-teen-course.mjs <course.json> [--dry]");

for (const line of fs.readFileSync(path.resolve(".env.local"), "utf8").split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
}

const data = JSON.parse(fs.readFileSync(path.resolve(file), "utf8"));

// ---------------------------------------------------------------- validate
const errors = [];
if (!data.slug?.startsWith("teen-")) errors.push("slug must start with teen-");
if (!["teen_free", "teen_prep", "teen_main"].includes(data.course?.course_type)) errors.push("course_type must be teen_*");
data.modules.forEach((m, mi) => {
  m.lessons.forEach((l, li) => {
    const at = `M${mi + 1}L${li + 1}`;
    if (!l.slides?.length) errors.push(`${at}: no slides`);
    l.slides.forEach((s, si) => {
      if (!s.title || !Array.isArray(s.blocks) || !s.blocks.length) errors.push(`${at}S${si + 1}: missing title/blocks`);
    });
    if (l.slides[0]?.blocks?.[0]?.type !== "cover") errors.push(`${at}: first slide should be a cover`);
    const last = l.slides.at(-1)?.blocks ?? [];
    const beforeLast = l.slides.at(-2)?.blocks ?? [];
    if (last[0]?.type !== "back-cover") errors.push(`${at}: last slide should be the back cover`);
    if (!/^Module Check/i.test(l.title) && !beforeLast.some((b) => b.type === "video" && b.youtube_video_code))
      errors.push(`${at}: needs a video slide just before the back cover`);
    l.quiz.forEach((q, qi) => {
      if (!q.q || q.options?.length !== 4) errors.push(`${at}Q${qi + 1}: need question and 4 options`);
      if (!(q.answer >= 0 && q.answer <= 3)) errors.push(`${at}Q${qi + 1}: bad answer index`);
      if (new Set(q.options).size !== 4) errors.push(`${at}Q${qi + 1}: duplicate options`);
    });
  });
});
if (errors.length) {
  console.error("Validation failed:\n" + errors.join("\n"));
  process.exit(1);
}

const lessons = data.modules.flatMap((m) => m.lessons);
console.log(
  `${data.course.title}: ${data.modules.length} modules, ${lessons.length} lessons, ` +
    `${lessons.reduce((n, l) => n + l.slides.length, 0)} slides, ${lessons.reduce((n, l) => n + l.quiz.length, 0)} questions`
);
if (dry) {
  console.log("Dry run: valid, nothing written.");
  process.exit(0);
}

// ------------------------------------------------------------------ write
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});
const must = (res, what) => {
  if (res.error) throw new Error(`${what}: ${res.error.message}`);
  return res.data;
};

const existing = must(await db.from("courses").select("id, status, course_type").eq("slug", data.slug), "find course");
if (existing.length > 1) throw new Error(`More than one course has slug ${data.slug}; fix by hand.`);
let courseId;
if (existing.length === 1) {
  if (!existing[0].course_type?.startsWith("teen_")) throw new Error("Slug belongs to a non-teen course; refusing.");
  courseId = existing[0].id;
  // Keep the current status (an admin may have published it); update the rest.
  const rest = { ...data.course };
  delete rest.status;
  must(await db.from("courses").update({ ...rest, slug: data.slug }).eq("id", courseId), "update course");
  console.log(`Updating course ${courseId} (status kept: ${existing[0].status})`);
} else {
  const row = must(
    await db.from("courses").insert({ ...data.course, slug: data.slug, status: "draft" }).select("id").single(),
    "insert course"
  );
  courseId = row.id;
  console.log(`Created course ${courseId} as draft`);
}

const cid = String(courseId);
must(await db.from("assessment_banks").delete().eq("course_id", cid), "clear quiz");
must(await db.from("lesson_slides").delete().eq("course_id", cid), "clear slides");
must(await db.from("course_modules").delete().eq("course_id", courseId), "clear modules");

must(
  await db.from("course_modules").insert(
    data.modules.map((m, i) => ({ course_id: courseId, sort_order: i + 1, title: m.title, summary: m.summary ?? null }))
  ),
  "insert modules"
);

const slides = [];
const questions = [];
data.modules.forEach((m, mi) => {
  m.lessons.forEach((l, li) => {
    const base = { course_id: cid, module_id: String(mi + 1), lesson_number: li + 1 };
    l.slides.forEach((s, si) => {
      slides.push({
        ...base,
        slide_index: si + 1,
        slide_title: s.title,
        slide_content: s.blocks,
        practical_exercise: null, // the classwork block already shows the task
      });
    });
    l.quiz.forEach((q, qi) => {
      questions.push({
        ...base,
        question_index: qi + 1,
        question_type: "objective",
        question_text: q.q,
        options_array: q.options,
        correct_option_index: q.answer,
        explanation: q.why ?? null,
      });
    });
  });
});
must(await db.from("lesson_slides").insert(slides), "insert slides");
must(await db.from("assessment_banks").insert(questions), "insert quiz");

console.log(`Done: course ${courseId}, ${slides.length} slides, ${questions.length} questions.`);
console.log(`Preview: /dashboard/learning/${courseId}`);
