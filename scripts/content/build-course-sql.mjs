#!/usr/bin/env node
// Turns a course content file (content/courses/*.json) into SQL that replaces
// that course's lesson pages (lesson_slides) and quizzes (assessment_banks).
//
//   node scripts/content/build-course-sql.mjs content/courses/free/26-computer-basics.json > out.sql
//
// Each lesson becomes book pages in this order:
//   1. front cover   2..n. content pages   n+1. video page   n+2. back cover
// Only the modules listed in the file are replaced, so a course can be filled
// one module at a time. Everything runs in one transaction.

import fs from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("Usage: node scripts/content/build-course-sql.mjs <content.json>");
  process.exit(1);
}
const course = JSON.parse(fs.readFileSync(file, "utf8"));

const errors = [];
const fail = (msg) => errors.push(msg);
const sql = (v) => (v === null || v === undefined ? "null" : `'${String(v).replace(/'/g, "''")}'`);
const json = (v) => `${sql(JSON.stringify(v))}::jsonb`;

if (!Number.isInteger(course.course_id)) fail("course_id must be an integer");
if (!Array.isArray(course.modules) || course.modules.length === 0) fail("modules must be a non-empty array");

const slideRows = [];
const questionRows = [];
const moduleNumbers = [];

for (const mod of course.modules ?? []) {
  const m = mod.module;
  if (!Number.isInteger(m)) fail(`module number missing (${JSON.stringify(mod).slice(0, 60)})`);
  moduleNumbers.push(m);

  (mod.lessons ?? []).forEach((lesson, li) => {
    const where = `module ${m} lesson ${lesson.lesson ?? li + 1}`;
    const n = lesson.lesson ?? li + 1;
    if (lesson.lesson !== li + 1) fail(`${where}: lessons must be numbered 1, 2, 3… in order`);
    if (!lesson.title) fail(`${where}: title is required`);
    const pages = lesson.pages ?? [];
    if (pages.length < 5 || pages.length > 8) fail(`${where}: needs 5–8 content pages (has ${pages.length})`);
    if (!lesson.video?.youtube) fail(`${where}: video.youtube is required`);
    if (!lesson.back?.covered?.length) fail(`${where}: back.covered is required`);

    let index = 1;
    const push = (title, blocks, practical = null) => slideRows.push({ m, n, index: index++, title, blocks, practical });

    push(lesson.title, [
      {
        type: "cover",
        title: lesson.title,
        subtitle: lesson.subtitle,
        objectives: lesson.objectives ?? [],
        minutes: lesson.minutes,
      },
    ]);

    for (const page of pages) {
      if (!page.title || !Array.isArray(page.blocks) || page.blocks.length === 0) {
        fail(`${where}: every page needs a title and blocks`);
        continue;
      }
      for (const b of page.blocks) if (!b.type) fail(`${where} / "${page.title}": a block has no type`);
      push(page.title, page.blocks);
    }

    const v = lesson.video ?? {};
    push(v.title || "Watch & Learn", [
      ...(v.intro ? [{ type: "paragraph", text: v.intro }] : []),
      { type: "video", youtube_video_code: v.youtube, caption: v.caption },
      ...(v.watch_for?.length ? [{ type: "bullet-list", items: v.watch_for }] : []),
      ...(v.task?.length ? [{ type: "classwork", title: "After the video", steps: v.task }] : []),
    ]);

    push("Back Cover", [
      {
        type: "back-cover",
        title: lesson.back?.title,
        covered: lesson.back?.covered ?? [],
        tips: lesson.back?.tips ?? [],
        next: lesson.back?.next,
        closing: lesson.back?.closing,
      },
    ]);

    const quiz = lesson.quiz ?? [];
    if (quiz.length < 5) fail(`${where}: needs at least 5 quiz questions (has ${quiz.length})`);
    quiz.forEach((q, qi) => {
      const theory = q.type === "theory";
      if (!q.q) fail(`${where} Q${qi + 1}: question text (q) is required`);
      if (!q.why) fail(`${where} Q${qi + 1}: "why" (explanation / model answer) is required`);
      if (!theory) {
        if (!Array.isArray(q.options) || q.options.length < 2) fail(`${where} Q${qi + 1}: needs options`);
        if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= (q.options?.length ?? 0))
          fail(`${where} Q${qi + 1}: answer must be the index of the right option`);
      }
      questionRows.push({
        m, n, qi: qi + 1, q: q.q, why: q.why,
        type: theory ? "theory" : "objective",
        options: theory ? null : q.options,
        answer: theory ? null : q.answer,
      });
    });
  });
}

if (errors.length) {
  console.error(`✖ ${file} has ${errors.length} problem(s):\n  - ${errors.join("\n  - ")}`);
  process.exit(1);
}

const cid = String(course.course_id);
const mods = moduleNumbers.map((m) => sql(String(m))).join(", ");
const out = [];
out.push(`-- Generated from ${file.replace(/\\/g, "/")} by scripts/content/build-course-sql.mjs. Do not edit by hand.`);
out.push(`-- Course ${cid}: ${moduleNumbers.length} module(s), ${new Set(slideRows.map((r) => `${r.m}-${r.n}`)).size} lesson(s), ${slideRows.length} pages, ${questionRows.length} quiz questions.`);
out.push("begin;");
out.push(`do $$ begin if not exists (select 1 from public.courses where id = ${Number(cid)}) then raise exception 'Course ${cid} does not exist'; end if; end $$;`);
if (Array.isArray(course.what_you_learn) && course.what_you_learn.length) {
  out.push(`update public.courses set what_you_learn = ${json(course.what_you_learn)} where id = ${Number(cid)};`);
}
out.push(`delete from public.lesson_slides where course_id = ${sql(cid)} and module_id in (${mods});`);
out.push(`delete from public.assessment_banks where course_id = ${sql(cid)} and module_id in (${mods});`);
for (const r of slideRows) {
  out.push(
    `insert into public.lesson_slides (course_id, module_id, lesson_number, slide_index, slide_title, slide_content, practical_exercise) values (${sql(cid)}, ${sql(String(r.m))}, ${r.n}, ${r.index}, ${sql(r.title)}, ${json(r.blocks)}, ${sql(r.practical)});`
  );
}
for (const q of questionRows) {
  out.push(
    `insert into public.assessment_banks (course_id, module_id, lesson_number, question_index, question_text, question_type, options_array, correct_option_index, explanation) values (${sql(cid)}, ${sql(String(q.m))}, ${q.n}, ${q.qi}, ${sql(q.q)}, ${sql(q.type)}, ${q.options ? json(q.options) : "null"}, ${q.answer ?? "null"}, ${sql(q.why)});`
  );
}
out.push("commit;");
process.stdout.write(out.join("\n") + "\n");
console.error(`✔ course ${cid}: ${slideRows.length} pages, ${questionRows.length} questions`);
