#!/usr/bin/env node
// Builds AI-avatar video scripts (HeyGen / Synthesia) for every lesson of a course content JSON.
// Usage: node scripts/content/build-lesson-video-scripts.mjs <course.json>... --out docs/lesson-videos/main
// Per course it writes:
//   <slug>.md                  — readable script book (all lessons, scene by scene, with on-screen text)
//   <slug>.csv                 — one row per scene (lesson, scene, on-screen text, voiceover) for bulk/scene import
//   <slug>/M<m>-L<l>.txt       — voiceover only, scenes separated by blank lines, ready to paste into HeyGen/Synthesia
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const outIdx = args.indexOf('--out');
const outDir = outIdx >= 0 ? args[outIdx + 1] : 'docs/lesson-videos';
const files = args.filter((a, i) => a !== '--out' && i !== outIdx + 1);
if (!files.length) { console.error('usage: build-lesson-video-scripts.mjs <course.json>... --out <dir>'); process.exit(1); }
fs.mkdirSync(outDir, { recursive: true });

const ACADEMY = 'DGG Academy';
const PRESENTER = '[PRESENTER NAME]';
const WPM = 150; // typical AI-avatar speaking pace

// ---------- text helpers: make written content speakable ----------
const naira = (n, unit) => {
  const u = { k: ' thousand', m: ' million', bn: ' billion', b: ' billion' }[(unit || '').toLowerCase()] || '';
  return `${n}${u} naira`;
};
function speak(s) {
  let t = String(s ?? '');
  t = t.replace(/\*\*(.+?)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');
  // ₦200k–₦500k  → 200 thousand to 500 thousand naira
  t = t.replace(/₦\s?([\d.,]+)\s?(k|m|bn|b)?\s?[–-]\s?₦\s?([\d.,]+)\s?(k|m|bn|b)?(\+)?/gi,
    (_, a, ua, b, ub, plus) => `${a}${ua ? { k: ' thousand', m: ' million', bn: ' billion', b: ' billion' }[ua.toLowerCase()] : ''} to ${naira(b, ub)}${plus ? ' or more' : ''}`);
  t = t.replace(/₦\s?([\d.,]+)\s?(k|m|bn|b)?\b(\+)?/gi, (_, n, u, plus) => naira(n, u) + (plus ? ' or more' : ''));
  t = t.replace(/₦\s?([A-Z])\b/g, '$1 naira').replace(/\(₦\)/g, '(naira)').replace(/₦/g, 'naira ');
  t = t.replace(/\band\/or\b/gi, 'and or').replace(/\[([A-Z][A-Z ]+)\]/g, (_, w) => w.toLowerCase());
  t = t.replace(/(\d)\s?[–-]\s?(\d)/g, '$1 to $2');
  t = t.replace(/\be\.g\.,?/gi, 'for example').replace(/\bi\.e\.,?/gi, 'that is').replace(/\betc\./gi, 'and so on');
  t = t.replace(/\bvs\.?\b/gi, 'versus').replace(/&/g, 'and').replace(/→|⇄|▶|►/g, ' to ').replace(/[▲▼●◆▓═]/g, '');
  t = t.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '');
  t = t.replace(/\s*\/\s*/g, ' or ').replace(/\s+/g, ' ').replace(/\s+([.,;:!?])/g, '$1').trim();
  return t;
}
const onScreen = (s) => String(s ?? '').replace(/\*\*(.+?)\*\*/g, '$1').replace(/\s+/g, ' ').trim();
const words = (s) => (s.match(/\S+/g) || []).length;
function firstSentences(text, maxWords) {
  // drop formula/code-like sentences (e.g. "=NPV(rate, ...)") that an avatar can't read naturally
  const raw = speak(text).match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || [];
  const codey = (p) => /[={}[\]<>|]|\w\(|\band and\b/.test(p);
  if (raw.length && codey(raw[0])) return ''; // block opens with code: skip it entirely
  const parts = raw.filter((p) => !codey(p));
  let out = '';
  for (const p of parts) {
    if (out && words(out + p) > maxWords) break;
    out += p;
  }
  return out.trim();
}
const lcFirst = (s) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
function joinList(items) {
  const xs = items.filter(Boolean);
  if (xs.length <= 1) return xs.join('');
  return `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;
}
// short label for a list item: text before ":" / " — " / "(" if that gives a compact phrase
function label(item) {
  const s = speak(item).replace(/\s*=\s*/g, ' equals ');
  const cut = s.split(/:| — | - |\(/)[0].trim();
  let w = (words(cut) >= 1 && words(cut) <= 12 ? cut : s).split(/\s+/).slice(0, 12);
  while (w.length > 1 && /^(or|and|the|a|an|to|of|in|with|for|on|by|from|your|at)$/i.test(w[w.length - 1])) w.pop();
  return w.join(' ').replace(/[.;,]+$/, '');
}
const ORD = ['One', 'Two', 'Three', 'Four'];
const enumerate = (items) => items.map((x, i) => `${ORD[i]}: ${x}.`).join(' ');
const TRANS = [(t) => `Let's look at ${t}.`, (t) => `Next: ${t}.`, (t) => `Now let's talk about ${t}.`, (t) => `Moving on to ${t}.`];
let transN = 0;

// ---------- one content page → one scene ----------
function pageScene(page) {
  const blocks = page.blocks || [];
  const say = [TRANS[transN++ % TRANS.length](speak(page.title).replace(/[.?!]$/, ''))];
  const lead = blocks.find((b) => b.type === 'lead') || blocks.find((b) => b.type === 'paragraph');
  const leadT = lead ? firstSentences(lead.text, 55) : '';
  if (leadT) say.push(leadT);
  if (!leadT && blocks.some((b) => b.type === 'code')) say.push(`Follow along with the example on screen.`);

  const list = blocks.find((b) => ['bullet-list', 'numbered-list', 'checklist'].includes(b.type));
  const table = blocks.find((b) => b.type === 'table' && b.rows?.length);
  if (list) {
    const items = (list.items || []).slice(0, 4).map(label);
    say.push(`${list.type === 'numbered-list' ? 'Here are the key steps.' : 'Key points to remember.'} ${enumerate(items)}`);
  } else if (table) {
    const firsts = table.rows.slice(0, 4).map((r) => label(r[0])).filter((x) => x && words(x) <= 9);
    if (firsts.length >= 2) say.push(`The table on screen covers ${joinList(firsts)}.`);
  }
  const ex = blocks.find((b) => b.type === 'example');
  const exT = ex ? firstSentences(ex.text, 35) : '';
  if (exT && words(say.join(' ')) < 80) say.push(`For example: ${exT}`);
  const tip = blocks.find((b) => b.type === 'tip') || blocks.find((b) => b.type === 'did-you-know');
  const warn = blocks.find((b) => b.type === 'warning');
  const tipT = tip ? firstSentences(tip.text, 35) : '';
  const warnT = warn ? firstSentences(warn.text, 35) : '';
  if (tipT) say.push(`${tip.type === 'tip' ? 'Pro tip' : 'Did you know'}: ${tipT}`);
  else if (warnT) say.push(`Be careful: ${warnT}`);
  const industry = blocks.find((b) => b.type === 'callout');
  const indT = industry ? firstSentences(industry.text, 30) : '';
  if (indT && words(say.join(' ')) < 70) say.push(`In the industry: ${indT}`);

  
  return { screen: onScreen(page.title), voice: say.join(' ') };
}

// ---------- full lesson script ----------
function lessonScript(course, mod, lesson, shortCourse) {
  const scenes = [];
  const objectives = (lesson.objectives || []).map((o) => lcFirst(speak(o)).replace(/\.$/, ''));
  scenes.push({
    screen: `Module ${mod.module} · Lesson ${lesson.lesson}\n${onScreen(lesson.title)}${lesson.subtitle ? `\n${onScreen(lesson.subtitle)}` : ''}`,
    voice: `Hi, I'm ${PRESENTER}, your ${ACADEMY} tutor for ${shortCourse}. Welcome to Module ${mod.module}, Lesson ${lesson.lesson}: ${speak(lesson.title)}${lesson.subtitle ? ` — ${lcFirst(speak(lesson.subtitle))}` : ''}.`
      + (objectives.length ? ` By the end of this lesson, you'll be able to ${joinList(objectives)}.` : '')
      + ` Let's get started.`,
  });

  const pages = lesson.pages || [];
  const content = pages.filter((p) => !/class ?work|practical/i.test(p.title));
  content.forEach((p) => scenes.push(pageScene(p)));

  const prac = pages.flatMap((p) => p.blocks || []).find((b) => b.type === 'practical');
  const cw = pages.flatMap((p) => p.blocks || []).find((b) => b.type === 'classwork');
  if (prac || cw) {
    const v = [];
    if (cw) v.push(`In class, you'll do a quick activity: ${speak(cw.title)}.`);
    if (prac) {
      const steps = (prac.steps || []).slice(0, 3).map((s) => lcFirst(label(s)));
      v.push(`Then it's your turn with the practical: ${speak(prac.title)}. You'll ${joinList(steps)}.`);
      if (prac.deliverable) v.push(`What you'll submit: ${lcFirst(speak(prac.deliverable))}`);
    }
    scenes.push({ screen: `Class Work & Practical${prac ? `\n${onScreen(prac.title)}` : ''}`, voice: v.join(' ') });
  }

  const covered = (lesson.back?.covered || []).map((c) => lcFirst(speak(c)));
  const tips = (lesson.back?.tips || []).map((c) => lcFirst(speak(c)).replace(/\.$/, ''));
  const next = lesson.back?.next ? speak(lesson.back.next) : '';
  const finalLesson = /course complete/i.test(next);
  const recap = [];
  if (covered.length) recap.push(`Let's recap. Today we covered ${joinList(covered)}.`);
  if (tips.length) recap.push(`Remember: ${joinList(tips)}.`);
  if (lesson.video?.title) recap.push(`Don't forget to watch the recommended video in this lesson, then take the quiz to check your understanding.`);
  if (finalLesson) recap.push(`And that's the end of the course. Congratulations! Submit your capstone and claim your ${ACADEMY} certificate. I'm proud of the work you've done. See you at the top!`);
  else if (next) recap.push(`Up next: ${next.replace(/^Lesson \d+ — /, '').replace(/^Module (\d+) — /, 'Module $1, ')} See you there!`.replace(/\.\s*See/, '. See'));
  scenes.push({ screen: `Recap${next && !finalLesson ? `\nNext: ${onScreen(lesson.back.next)}` : ''}`, voice: recap.join(' ') });

  // final speakability pass on every voiceover
  for (const sc of scenes) {
    sc.voice = sc.voice
      .replace(/\s*===\s*/g, ' triple equals ').replace(/\s*==\s*/g, ' double equals ').replace(/\s*=\s*/g, ' equals ')
      .replace(/\s\+\s/g, ' plus ').replace(/\s*\|\s*/g, ' or ').replace(/:\s*\./g, '.').replace(/\s+/g, ' ').trim();
  }
  const total = scenes.reduce((n, s) => n + words(s.voice), 0);
  return { scenes, words: total, minutes: total / WPM };
}

// ---------- writers ----------
const csvCell = (s) => `"${String(s).replace(/"/g, '""')}"`;
const mmss = (min) => `${Math.floor(min)}:${String(Math.round((min % 1) * 60)).padStart(2, '0')}`;

for (const file of files) {
  const course = JSON.parse(fs.readFileSync(file, 'utf8'));
  const slug = path.basename(file, '.json');
  const shortCourse = speak(course.course_title.split(':')[0]);
  const lessonDir = path.join(outDir, slug);
  fs.mkdirSync(lessonDir, { recursive: true });

  const md = [];
  const csv = ['lesson_id,module,lesson,lesson_title,scene,on_screen_text,voiceover'];
  md.push(`# ${onScreen(course.course_title)}`, '', `**${ACADEMY} — AI avatar lesson video scripts (HeyGen / Synthesia)**`, '',
    `Replace \`${PRESENTER}\` with the course rep's name. Each scene = one avatar scene; put the **On-screen** text on the slide/background and paste the **Voiceover** into the avatar script box. Pace estimates assume ~${WPM} words per minute.`, '');
  let count = 0, totalMin = 0;

  for (const mod of course.modules) {
    md.push(`## Module ${mod.module}: ${onScreen(mod.title)}`, '');
    for (const lesson of mod.lessons) {
      const id = `M${mod.module}-L${lesson.lesson}`;
      const s = lessonScript(course, mod, lesson, shortCourse);
      count++; totalMin += s.minutes;
      md.push(`### ${id} — ${onScreen(lesson.title)}`, '', `*${s.scenes.length} scenes · ~${s.words} words · ~${mmss(s.minutes)} min*`, '');
      s.scenes.forEach((sc, i) => {
        md.push(`**Scene ${i + 1}**`, '', `> On-screen: ${sc.screen.replace(/\n/g, ' · ')}`, '', sc.voice, '');
        csv.push([id, mod.module, lesson.lesson, onScreen(lesson.title), i + 1, sc.screen.replace(/\n/g, ' | '), sc.voice].map(csvCell).join(','));
      });
      fs.writeFileSync(path.join(lessonDir, `${id}.txt`),
        `${onScreen(course.course_title)}\n${id} — ${onScreen(lesson.title)}\n\n` + s.scenes.map((sc) => sc.voice).join('\n\n') + '\n');
    }
  }
  fs.writeFileSync(path.join(outDir, `${slug}.md`), md.join('\n'));
  fs.writeFileSync(path.join(outDir, `${slug}.csv`), '﻿' + csv.join('\r\n') + '\r\n');
  console.log(`✔ ${slug}: ${count} lesson scripts, ~${Math.round(totalMin)} min of video`);
}
