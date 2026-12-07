#!/usr/bin/env node
// Builds a tutor/rep video-recording guide (Word + PDF) from a course content JSON.
// Usage: node scripts/content/build-video-guide.mjs <course.json> [...more.json] --out docs/video-guides/free
// PDF is printed with headless Edge/Chrome from a generated HTML file.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell,
  WidthType, ShadingType, AlignmentType, PageBreak, Footer, PageNumber, BorderStyle, HeightRule, VerticalAlign, ImageRun,
} from 'docx';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const outIdx = args.indexOf('--out');
const outDir = outIdx >= 0 ? args[outIdx + 1] : 'docs/video-guides';
const files = args.filter((a, i) => a !== '--out' && i !== outIdx + 1);
if (!files.length) { console.error('usage: build-video-guide.mjs <course.json>... --out <dir>'); process.exit(1); }
fs.mkdirSync(outDir, { recursive: true });

const ACADEMY = 'DGG Academy';
// Brand crest (real logo in the gold ring, as on the lesson book cover). Rebuild from public/images/logo.png if the logo changes.
const CREST = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'assets', 'guide-crest.png'));
const CREST_URI = `data:image/png;base64,${CREST.toString('base64')}`;
// DGG brand palette (matches globals.css and the lesson book)
const PURPLE = '512D7C', DEEP = '2A1545', GOLD = 'F2B42C', GOLD_TXT = 'B7820F', TINT = 'F4EFFA', LIGHT = 'FAF9FC';
const clean = (s) => String(s ?? '').replace(/\*\*(.+?)\*\*/g, '$1').trim();
const fmt = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

// ---------- build a recording plan for one lesson ----------
function talkPoints(blocks) {
  const say = [], show = [];
  for (const b of blocks) {
    switch (b.type) {
      case 'lead': case 'paragraph': say.push(clean(b.text)); break;
      case 'heading': say.push(`Introduce: ${clean(b.text)}`); break;
      case 'bullet-list': case 'checklist':
        say.push(...(b.items || []).slice(0, 4).map(clean)); break;
      case 'numbered-list':
        say.push(`Steps: ${(b.items || []).map(clean).join(' → ')}`);
        show.push('Do these steps live on screen while you explain them.'); break;
      case 'key-terms':
        say.push(`Explain each term in simple words: ${(b.items || []).map((t) => t.term).join(', ')}.`); break;
      case 'table': {
        const firstCol = (b.rows || []).map((r) => clean(r[0])).filter(Boolean).slice(0, 6);
        say.push(`Walk through the table${b.title ? ` "${clean(b.title)}"` : ''} (${(b.headers || []).filter(Boolean).map(clean).join(' / ')}): ${firstCol.join(', ')}.`);
        show.push('Zoom into the table and point to each row as you talk.'); break;
      }
      case 'tip': say.push(`Tip: ${clean(b.text)}`); break;
      case 'warning': say.push(`Warning (slow down here): ${clean(b.text)}`); break;
      case 'did-you-know': say.push(`Fun fact: ${clean(b.text)}`); break;
      case 'example': say.push(`Story "${clean(b.title)}" — tell it in your own words, then add a local example of your own.`);
        show.push('Optional: switch to face-cam for the story.'); break;
      case 'quote': say.push(`Read the quote: "${clean(b.text)}"${b.author ? ` — ${b.author}` : ''}`); break;
      case 'code': show.push('Show the template/sample text on screen and point out each part.'); break;
      case 'callout': say.push(clean(b.text)); break;
      default: break;
    }
  }
  return { say, show };
}

function lessonPlan(course, mod, lesson) {
  const segs = [];
  let t = 0;
  const add = (name, secs, say, show) => { segs.push({ name, start: t, end: t + secs, say, show }); t += secs; };

  add('Opening', 45, [
    `"Hello and welcome to ${ACADEMY}. I'm [your name], your tutor for ${clean(course.course_title)}."`,
    `"This is Module ${mod.module}, Lesson ${lesson.lesson}: ${clean(lesson.title)}. ${clean(lesson.subtitle)}"`,
    `"By the end of this video you will be able to: ${lesson.objectives.map(clean).join('; ')}."`,
  ], ['Lesson book front cover (Open the book in the DGG dashboard).', 'Face-cam in a corner is welcome for the opening.']);

  lesson.pages.forEach((p, i) => {
    const isPractice = (p.blocks || []).some((b) => b.type === 'classwork' || b.type === 'practical');
    if (isPractice) {
      const cw = p.blocks.find((b) => b.type === 'classwork');
      const pr = p.blocks.find((b) => b.type === 'practical');
      const say = [];
      if (cw) say.push(`Class work "${clean(cw.title)}": ${(cw.steps || []).map(clean).join(' → ')}`);
      if (pr) say.push(`Practical "${clean(pr.title)}": explain each step, then say what to submit — ${clean(pr.deliverable)}`);
      say.push('"Pause the video and try it now — then come back."');
      add(`Book page ${i + 1}: ${clean(p.title)}`, 120, say,
        [`Lesson book page ${i + 1}.`, 'Then do a short live demo of the practical yourself (start it; you do not need to finish).']);
    } else {
      const { say, show } = talkPoints(p.blocks || []);
      add(`Book page ${i + 1}: ${clean(p.title)}`, 90, say,
        [`Lesson book page ${i + 1} — "${clean(p.title)}".`, ...(show.length ? show : ['Where possible, show the idea live (app, browser or device) instead of only reading the page.'])]);
    }
  });

  add('Recap', 60, [
    `"Let's recap. Today we covered: ${lesson.back.covered.map(clean).join('; ')}."`,
    ...(lesson.back.tips?.length ? [`Quick tips: ${lesson.back.tips.map(clean).join(' • ')}`] : []),
  ], ['Lesson book back cover.']);

  add('Close & call to action', 30, [
    `"Now take the lesson quiz: ${lesson.quiz.filter((q) => q.type !== 'theory').length} objective questions (60 seconds each) and 1 theory question (5 minutes). You need 80% to pass, and you'll see your marks straight away."`,
    `"Next: ${clean(lesson.back.next)}"`,
    `"Thank you for learning with ${ACADEMY}. See you in the next lesson!"`,
  ], ['End card: DGG logo / course name.']);

  return { segs, total: t };
}

// ---------- shared general guidance ----------
const GENERAL = [
  { h: 'Before you record', items: [
    'Read the full lesson in the DGG lesson book first, and do the practical yourself once.',
    'Use a quiet room. A cheap clip-on microphone sounds far better than the laptop microphone.',
    'Close WhatsApp, email and other notifications (Windows: Focus / Do not disturb). Close unrelated browser tabs.',
    'Never show passwords, personal emails, bank details or student data on screen.',
    'Set browser zoom to 125% so text is readable on phones. Record in 1080p (1920×1080) if possible.',
  ] },
  { h: 'Recording tools (all free)', items: [
    'OBS Studio (obsproject.com) — screen + face-cam, best quality.',
    'Xbox Game Bar on Windows — press Win + Alt + R to start/stop recording one app window.',
    'Loom or Google Meet recording — quick and simple.',
    'Phone: use the built-in screen recorder and talk through the DGG book on your phone.',
  ] },
  { h: 'How to present', items: [
    'Follow the recording plan for the lesson: it lists what to say, what to show and how long each part should take.',
    'Do not just read the page — explain it in your own words and add Nigerian, everyday examples.',
    'Speak slowly and clearly, as if to one student. Smile — it can be heard.',
    'Show things live whenever possible (open the app, click the menu, type the formula).',
    'Target length: 10–14 minutes. It is fine to be a little shorter or longer; do not rush.',
    'Small mistakes are fine. If you make a big mistake, pause for 3 seconds and repeat the sentence — it can be cut later.',
  ] },
  { h: 'Uploading to YouTube', items: [
    'Upload to the academy YouTube channel (or your own if the admin has agreed).',
    'Title format: "DGG | <Course> | Module X Lesson Y — <Lesson title>".',
    'Visibility: Unlisted (or Public if the admin asks). Do NOT choose Private — private videos cannot play inside the DGG website.',
    'Audience: "No, it\'s not made for kids". Under "Show more" → keep "Allow embedding" switched ON.',
    'Do not add copyrighted music. Use YouTube Audio Library music or none at all.',
  ] },
  { h: 'Getting the YouTube code and sending it', items: [
    'The code is the 11 characters after "watch?v=" or "youtu.be/". Example: https://www.youtube.com/watch?v=LLtqkw6o-UY → code LLtqkw6o-UY.',
    'Send the admin: Course name, Module number, Lesson number and the code (one line per lesson). Each lesson below has a space to write it.',
    'The admin will replace the temporary video in the lesson book with yours.',
  ] },
];

const CHECKLIST = [
  'Opening says the academy name, course, module and lesson',
  'Every book page in the plan was covered',
  'At least one live demonstration was shown',
  'Practical was explained and students were told to pause and try it',
  'Recap and quiz reminder at the end',
  'No private information visible on screen',
  'Uploaded as Unlisted/Public with embedding allowed',
  'YouTube code sent to the admin',
];

// ---------- HTML (for PDF) ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function toHtml(course) {
  const lessons = course.modules.flatMap((m) => m.lessons.map((l) => ({ m, l, plan: lessonPlan(course, m, l) })));
  const totalMin = Math.round(lessons.reduce((a, x) => a + x.plan.total, 0) / 60);
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Video Guide — ${esc(clean(course.course_title))}</title>
<style>
@page{size:A4;margin:16mm 14mm 18mm}
body{font-family:'Segoe UI',Arial,sans-serif;color:#1f2937;font-size:10.5pt;line-height:1.45}
*{-webkit-print-color-adjust:exact;print-color-adjust:exact}
h1,h2,h3{color:#${PURPLE};margin:0 0 6px}h3{border-bottom:2px solid #${GOLD};padding-bottom:3px;margin-top:14px}
.cover{height:255mm;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;background:linear-gradient(160deg,#${PURPLE} 0%,#${DEEP} 100%);color:#fff;border-radius:14px;page-break-after:always;position:relative;overflow:hidden}
.cover:before{content:'';position:absolute;inset:14px;border:2px solid #${GOLD};border-radius:10px;opacity:.85}
.cover .crest{width:120px;height:120px;margin-bottom:14px}
.cover h1{color:#fff;font-size:28pt;margin:12px 30px}.cover .eyebrow{color:#${GOLD};letter-spacing:4px;text-transform:uppercase;font-size:10pt;font-weight:700}
.cover .bar{width:80px;height:4px;background:#${GOLD};border-radius:2px;margin:6px auto 10px}
.cover .sub{color:#e9e1f3;font-size:13pt;margin:8px 40px}.cover .foot{margin-top:40px;color:#${GOLD};font-size:10pt;letter-spacing:3px;text-transform:uppercase;font-weight:700}
.sec{page-break-before:always}
.lesson-head{background:#${TINT};border-left:6px solid #${GOLD};padding:10px 14px;border-radius:6px;margin-bottom:10px}
.lesson-head .k{font-size:9pt;color:#${GOLD_TXT};text-transform:uppercase;letter-spacing:2px;font-weight:700}
table{width:100%;border-collapse:collapse;margin:8px 0 12px;font-size:9.5pt}
th{background:#${PURPLE};color:#fff;text-align:left;padding:6px;border-bottom:3px solid #${GOLD}}td{border:1px solid #e2d9ee;padding:6px;vertical-align:top}
tr:nth-child(even) td{background:#${LIGHT}}
tr{page-break-inside:avoid}td.time{white-space:nowrap;font-weight:700;color:#${PURPLE};width:62px}
td ul{margin:0;padding-left:16px}
.box{border:2px dashed #${GOLD};background:#${TINT};padding:8px 12px;border-radius:6px;margin-top:8px}
.code{display:inline-block;border-bottom:1px solid #111;width:200px}
.toc td{border:none;border-bottom:1px dotted #ccc}
ul.chk{list-style:none;padding-left:0}ul.chk li:before{content:'☐  '}
</style></head><body>
<div class="cover"><img class="crest" src="${CREST_URI}" alt="DGG Academy"><div class="eyebrow">Tutor &amp; Rep Video Recording Guide</div>
<div class="bar"></div><h1>${esc(clean(course.course_title))}</h1>
<div class="sub">${lessons.length} lessons · about ${totalMin} minutes of video in total</div>
<div class="foot">Published by ${ACADEMY}</div></div>

<h2>How to use this guide</h2>
<p>Each lesson in this course needs one video recorded by a DGG tutor or rep. In the video, you teach the lesson book on screen, add live demonstrations and your own examples, and then upload it to YouTube. This guide gives you a <b>recording plan for every lesson</b> showing what to say, what to show on screen and how long each part should take.</p>
${GENERAL.map((g) => `<h3>${esc(g.h)}</h3><ul>${g.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`).join('')}
<h3>Lessons in this course</h3><table class="toc">${lessons.map(({ m, l, plan }) => `<tr><td>Module ${m.module} · Lesson ${l.lesson}</td><td>${esc(clean(l.title))}</td><td>~${Math.round(plan.total / 60)} min</td></tr>`).join('')}</table>

${lessons.map(({ m, l, plan }) => `<div class="sec">
<div class="lesson-head"><div class="k">Module ${m.module} — ${esc(clean(m.title))}</div>
<h2>Lesson ${l.lesson}: ${esc(clean(l.title))}</h2><div>${esc(clean(l.subtitle))}</div>
<div style="margin-top:4px"><b>Target video length:</b> about ${Math.round(plan.total / 60)} minutes</div></div>
<b>After watching, students should be able to:</b><ul>${l.objectives.map((o) => `<li>${esc(clean(o))}</li>`).join('')}</ul>
<table><tr><th>Time</th><th>Part</th><th>What to say</th><th>What to show on screen</th></tr>
${plan.segs.map((s) => `<tr><td class="time">${fmt(s.start)}–${fmt(s.end)}</td><td><b>${esc(s.name)}</b></td><td><ul>${s.say.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></td><td><ul>${s.show.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></td></tr>`).join('')}
</table>
<b>Before you upload — checklist</b><ul class="chk">${CHECKLIST.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
<div class="box"><b>YouTube code for this lesson:</b> <span class="code">&nbsp;</span> &nbsp; Recorded by: <span class="code">&nbsp;</span><br>
<small>Temporary video in the book right now: ${esc(l.video.youtube)} (${esc(clean(l.video.caption))}). Yours will replace it.</small></div>
</div>`).join('')}
</body></html>`;
}

// ---------- DOCX ----------
const P = (text, opts = {}) => new Paragraph({ spacing: { after: 80 }, ...opts, children: [new TextRun({ text, ...(opts.run || {}) })] });
const bullet = (text) => new Paragraph({ text, bullet: { level: 0 }, spacing: { after: 40 } });
const cell = (children, opts = {}) => new TableCell({ children, margins: { top: 60, bottom: 60, left: 80, right: 80 }, ...opts });
const headCell = (text) => cell([new Paragraph({ children: [new TextRun({ text, bold: true, color: 'FFFFFF' })] })], { shading: { type: ShadingType.CLEAR, fill: PURPLE, color: 'auto' } });

function toDocx(course) {
  const lessons = course.modules.flatMap((m) => m.lessons.map((l) => ({ m, l, plan: lessonPlan(course, m, l) })));
  const totalMin = Math.round(lessons.reduce((a, x) => a + x.plan.total, 0) / 60);
  const kids = [
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: { top: { style: BorderStyle.SINGLE, size: 24, color: GOLD }, bottom: { style: BorderStyle.SINGLE, size: 24, color: GOLD }, left: { style: BorderStyle.SINGLE, size: 24, color: GOLD }, right: { style: BorderStyle.SINGLE, size: 24, color: GOLD }, insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE } },
      rows: [new TableRow({ height: { value: 13600, rule: HeightRule.ATLEAST }, children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: PURPLE, color: 'auto' },
        verticalAlign: VerticalAlign.CENTER,
        margins: { left: 600, right: 600 },
        children: [
          new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 0 }, children: [new ImageRun({ type: 'png', data: CREST, transformation: { width: 120, height: 120 }, altText: { name: 'DGG Academy', description: 'DGG Academy logo', title: 'DGG Academy' } })] }),
          new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 300, after: 0 }, children: [new TextRun({ text: 'TUTOR & REP VIDEO RECORDING GUIDE', color: GOLD, bold: true, size: 22 })] }),
          new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 200 }, children: [new TextRun({ text: '━━━━━━', color: GOLD, size: 22 })] }),
          new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 300 }, children: [new TextRun({ text: clean(course.course_title), bold: true, size: 56, color: 'FFFFFF' })] }),
          new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 0 }, children: [new TextRun({ text: `${lessons.length} lessons · about ${totalMin} minutes of video in total`, size: 24, color: 'E9E1F3' })] }),
          new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 1400, after: 0 }, children: [new TextRun({ text: `PUBLISHED BY ${ACADEMY.toUpperCase()}`, color: GOLD, bold: true, size: 20 })] }),
        ],
      })] })],
    }),
    new Paragraph({ children: [new PageBreak()] }),
    new Paragraph({ heading: HeadingLevel.HEADING_1, text: 'How to use this guide' }),
    P('Each lesson in this course needs one video recorded by a DGG tutor or rep. In the video, you teach the lesson book on screen, add live demonstrations and your own examples, and then upload it to YouTube. This guide gives you a recording plan for every lesson showing what to say, what to show on screen and how long each part should take.'),
  ];
  for (const g of GENERAL) { kids.push(new Paragraph({ heading: HeadingLevel.HEADING_2, text: g.h })); g.items.forEach((i) => kids.push(bullet(i))); }
  kids.push(new Paragraph({ heading: HeadingLevel.HEADING_2, text: 'Lessons in this course' }));
  lessons.forEach(({ m, l, plan }) => kids.push(bullet(`Module ${m.module} · Lesson ${l.lesson} — ${clean(l.title)} (~${Math.round(plan.total / 60)} min)`)));

  for (const { m, l, plan } of lessons) {
    kids.push(new Paragraph({ children: [new PageBreak()] }));
    kids.push(new Paragraph({ children: [new TextRun({ text: `MODULE ${m.module} — ${clean(m.title).toUpperCase()}`, color: GOLD_TXT, bold: true, size: 18 })] }));
    kids.push(new Paragraph({ heading: HeadingLevel.HEADING_1, text: `Lesson ${l.lesson}: ${clean(l.title)}` }));
    kids.push(P(clean(l.subtitle), { run: { italics: true } }));
    kids.push(new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: 'Target video length: ', bold: true }), new TextRun(`about ${Math.round(plan.total / 60)} minutes`)] }));
    kids.push(P('After watching, students should be able to:', { run: { bold: true } }));
    l.objectives.forEach((o) => kids.push(bullet(clean(o))));
    kids.push(new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      columnWidths: [1000, 1800, 3800, 2800],
      rows: [
        new TableRow({ tableHeader: true, children: ['Time', 'Part', 'What to say', 'What to show on screen'].map(headCell) }),
        ...plan.segs.map((s) => new TableRow({ cantSplit: true, children: [
          cell([new Paragraph({ children: [new TextRun({ text: `${fmt(s.start)}–${fmt(s.end)}`, bold: true, color: PURPLE })] })]),
          cell([new Paragraph({ children: [new TextRun({ text: s.name, bold: true })] })]),
          cell(s.say.map(bullet)),
          cell(s.show.map(bullet)),
        ] })),
      ],
    }));
    kids.push(new Paragraph({ spacing: { before: 200 }, children: [new TextRun({ text: 'Before you upload — checklist', bold: true })] }));
    CHECKLIST.forEach((c) => kids.push(P(`☐  ${c}`)));
    kids.push(new Paragraph({
      spacing: { before: 200 },
      border: { top: { style: BorderStyle.DASHED, size: 6, color: GOLD }, bottom: { style: BorderStyle.DASHED, size: 6, color: GOLD } },
      children: [new TextRun({ text: 'YouTube code for this lesson: ', bold: true }), new TextRun('____________________    Recorded by: ____________________')],
    }));
    kids.push(P(`Temporary video in the book right now: ${l.video.youtube} (${clean(l.video.caption)}). Yours will replace it.`, { run: { size: 18, color: '6B7280' } }));
  }

  return new Document({
    creator: ACADEMY,
    title: `Video Guide — ${clean(course.course_title)}`,
    styles: {
      default: { document: { run: { font: 'Calibri', size: 21 } } },
      paragraphStyles: [
        { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { bold: true, size: 32, color: PURPLE }, paragraph: { spacing: { before: 120, after: 120 } } },
        { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { bold: true, size: 25, color: PURPLE }, paragraph: { spacing: { before: 200, after: 80 }, border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: GOLD, space: 2 } } } },
      ],
    },
    sections: [{
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 900, bottom: 900, left: 900, right: 900 } } },
      footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: `${ACADEMY} · Video Guide · Page `, size: 16, color: '6B7280' }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: '6B7280' })] })] }) },
      children: kids,
    }],
  });
}

// ---------- run ----------
const browsers = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
];
const browser = browsers.find((b) => fs.existsSync(b));

for (const f of files) {
  const course = JSON.parse(fs.readFileSync(f, 'utf8'));
  const base = path.join(outDir, `${path.basename(f, '.json')}-video-guide`);
  fs.writeFileSync(`${base}.docx`, await Packer.toBuffer(toDocx(course)));
  const html = path.resolve(`${base}.html`);
  fs.writeFileSync(html, toHtml(course));
  if (browser) {
    execFileSync(browser, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer',
      `--print-to-pdf=${path.resolve(`${base}.pdf`)}`, `file:///${html.replace(/\\/g, '/')}`], { stdio: 'ignore' });
    if (!process.env.KEEP_HTML) fs.unlinkSync(html);
  }
  console.log(`✔ ${base}.docx${browser ? ' + .pdf' : ' (+ .html; no browser found for PDF)'}`);
}
