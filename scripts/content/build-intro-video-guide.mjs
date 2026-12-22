#!/usr/bin/env node
// Builds the "Intro & walkthrough videos" Google Flow guide (PDF) for DGG Academy.
// Usage: node scripts/content/build-intro-video-guide.mjs  -> docs/video-guides/intro/dgg-intro-videos-flow-guide.pdf
// Facts used in the scripts (prices, menus, pass mark, ages) come from the live app: update them here if they change.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const CREST = `data:image/png;base64,${fs.readFileSync(path.join(here, 'assets', 'guide-crest.png')).toString('base64')}`;
const outDir = 'docs/video-guides/intro';
fs.mkdirSync(outDir, { recursive: true });

// ---------- sets (backgrounds) ----------
const SETS = {
  A: {
    name: 'Set A: DGG brand office',
    text: 'a bright, modern DGG Academy office. Behind the presenter is a deep purple (#512d7c) feature wall with thin gold (#f2b42c) accent lines, a clean wall-mounted whiteboard, a green plant and a tidy desk with a laptop. Soft natural daylight from a window',
  },
  CAR: {
    name: 'Set A (outside): DGG car',
    text: 'outside a clean modern office building on a sunny morning. A clean white car with a purple and gold "DGG" door decal is parked behind the presenter. Tidy pavement, a few trees, no other people',
  },
  B: {
    name: 'Set B: quiet library',
    text: 'a quiet, modern library with warm wooden bookshelves, soft warm lighting, a reading table with an open laptop and notebook, and a cork notice board on the wall behind the presenter',
  },
  C: {
    name: 'Set C: clean home kitchen',
    text: 'a clean, modern Nigerian home kitchen with white counters, warm morning daylight, a bowl of fresh fruit, a kettle, and a small chalk board on the wall behind the presenter',
  },
};

// Camera moves rotated through the clips so the video does not feel repetitive.
const SHOTS = [
  'Medium shot at eye level, camera slowly pushes in.',
  'Medium close-up at eye level, camera holds still.',
  'Medium shot, slight angle from the left, camera holds still.',
  'Medium close-up, slow gentle drift to the right.',
  'Medium shot, slight angle from the right, camera holds still.',
];
const TAIL = 'The presenter speaks warmly and clearly to the camera with a Nigerian accent and small natural hand gestures. No subtitles, no on-screen text, no background music, no other people in the scene.';

// type: P = presenter on camera full screen; S = screen recording full screen, presenter in a small circle (or voice only)
// show = what to put on screen (for S clips) or an edit note.
const VIDEOS = [
  {
    id: 1, title: 'Welcome & dashboard tour', length: 'about 2 min 40 sec (18 clips)', set: 'A',
    where: 'Student dashboard (My Dashboard) and the welcome email. Also fine on the pending-approval page.',
    purpose: 'Introduce DGG Academy, the four paths (Free, Prep, Business, Advanced) and what every menu on the student dashboard is for.',
    clips: [
      ['P', 'Welcome to DGG Academy! I\'m [your name], and in the next few minutes, I go show you around your dashboard.', 'Opening shot outside with the DGG car (Set A outside). Presenter walks two steps toward camera, then stops and talks.', 'CAR'],
      ['P', 'Whether you\'re just starting or changing career, we get a path for you: Free, Prep, Business and Advanced.', 'Inside the office from here on.'],
      ['P', 'Free courses get you started: computer basics, the internet, productivity tools and AI. You no pay anything.', ''],
      ['P', 'Prep is our foundation package. Four courses, one payment, lifetime access. E go prepare you well.', ''],
      ['P', 'Business Training is for anyone who wants to start and register a proper business in Nigeria.', ''],
      ['P', 'Advanced courses are twenty career tracks, like UI/UX, data, cyber security and digital marketing. Seven weeks each.', ''],
      ['S', 'Now, your dashboard. My Dashboard is home: your courses, your progress and what to do next.', 'Record: My Dashboard page, scroll slowly.'],
      ['S', 'My Enrolled Courses shows every course you have. Tap one and continue from where you stopped.', 'Record: My Enrolled Courses, tap a course.'],
      ['S', 'Every module has a video lesson, PDF notes and a quiz. Watch, read, then test yourself.', 'Record: open a module, show the lesson and notes.'],
      ['S', 'Quizzes are marked instantly. Score 80 percent to pass. If you no pass, no wahala, try again.', 'Record: start a quiz, show the result screen.'],
      ['S', 'Browse Advance Courses is where you choose a career track and pick your level.', 'Record: Browse Advance Courses page.'],
      ['S', 'The Study Planner helps you plan your study hours. Set your time, then tick it when you finish.', 'Record: Study Planner, add an hour, tick Done.'],
      ['S', 'My In-Progress Tracker and Progress show how far you don go, module by module.', 'Record: In-Progress Tracker, then Progress.'],
      ['S', 'Free Resources and Tutor Resources hold extra materials. Peer Prep Sessions is where you study with other students.', 'Record: the three menus, one after the other.'],
      ['S', 'Peers and Community shows your tutor and your class group. Any question? Ask there.', 'Record: Peers & Community page.'],
      ['S', 'Finish your course and our team issues your certificate, with a code anybody fit verify. Download it under Certificates and Badges.', 'Record: Certificates & Badges page.'],
      ['S', 'FAQs answer common questions. Profile is where you update your details and keep your account safe.', 'Record: FAQs, then Profile.'],
      ['P', 'That\'s your dashboard! Start small, stay consistent. See you inside DGG Academy.', 'Closing shot. Smile and hold for one second at the end.'],
    ],
  },
  {
    id: 2, title: 'Prep intro', length: 'about 45 sec (5 clips)', set: 'B',
    where: 'Welcome Prep Intro page (replaces the current video).',
    purpose: 'Explain what Prep is, the one-time payment and what comes after.',
    clips: [
      ['P', 'Welcome to DGG Prep! This is where your strong foundation starts, before any big career move.', ''],
      ['P', 'One payment of 75,000 naira through Paystack gives you lifetime access to all four Prep courses.', 'Check the price on the site before recording.'],
      ['P', 'Every module has a video lesson, PDF notes and a quiz. You fit learn at your own pace.', ''],
      ['P', 'Pass each quiz with 80 percent, finish all four courses, and you earn your Prep certificate.', ''],
      ['P', 'After Prep, move on to Business Training or an Advanced track. Tap Start Prep Journey to begin!', 'Closing shot. Optional: cut to the Start Prep Journey button.'],
    ],
  },
  {
    id: 3, title: 'Business Training intro', length: 'about 50 sec (6 clips)', set: 'A',
    where: 'Business Startup Intro page.',
    purpose: 'Explain what Business Training covers, the price and the certificate.',
    clips: [
      ['P', 'You get a business idea? DGG Business Training go show you how to start it the right way.', ''],
      ['P', 'We cover business registration in Nigeria, company setup, compliance and annual returns.', ''],
      ['P', 'You\'ll also learn operations, how to pitch your business and how to grow it.', ''],
      ['P', 'One payment of 100,000 naira. Learn module by module, at your own pace.', 'Check the price on the site before recording.'],
      ['P', 'Pass each quiz with 80 percent or more, and you earn your Business certificate.', ''],
      ['P', 'Open Business Startup Journey on your dashboard, and make we build am together!', 'Closing shot.'],
    ],
  },
  {
    id: 4, title: 'Advanced (Main) courses intro', length: 'about 55 sec (6 clips)', set: 'A',
    where: 'Browse Advance Courses page and the course pages.',
    purpose: 'Explain the 20 career tracks, the three levels, pay-per-level and upgrades.',
    clips: [
      ['P', 'Ready for a real career? DGG Advanced courses train you for the job, not just the certificate.', 'Opening shot can be outside with the DGG car.', 'CAR'],
      ['P', 'Choose from twenty tracks: UI/UX, Full Stack, Data Analytics, Cyber Security, AI, Digital Marketing and more.', ''],
      ['P', 'Each course runs for seven weeks, in three levels: Basic, Standard and Advance.', ''],
      ['P', 'You pay per level. Every level ends with a mini-project, so your portfolio dey grow as you learn.', ''],
      ['P', 'Want to go higher? Upgrade anytime, and you only pay the difference.', ''],
      ['P', 'Finish all seven modules on Advance to get your certificate. Go to Browse Advance Courses and pick your track!', 'Closing shot.'],
    ],
  },
  {
    id: 5, title: 'Free courses intro', length: 'about 45 sec (5 clips)', set: 'B',
    where: 'Free Resources page and the home page.',
    purpose: 'Show that there are real free courses and point people to the next step.',
    clips: [
      ['P', 'No money yet? No problem. DGG Academy has free courses for you.', ''],
      ['P', 'Learn computer basics, the internet and browsers, productivity tools, and how to use AI to find opportunities.', ''],
      ['P', 'Short lessons you can follow anytime, on your phone or laptop.', ''],
      ['S', 'Just open Free Resources on your dashboard and start.', 'Record: Free Resources page, open one course.'],
      ['P', 'When you\'re ready for more, move to Prep or an Advanced track. Start today, e no cost you anything!', 'Closing shot.'],
    ],
  },
  {
    id: 6, title: 'Pending approval (new sign-ups)', length: 'about 45 sec (5 clips)', set: 'A',
    where: 'Pending-approval page for students (replaces the mock-up video).',
    purpose: 'Tell new students what to do while their account is checked.',
    clips: [
      ['P', 'Welcome! You don sign up. Your account just needs a quick check from our team.', ''],
      ['S', 'First, read our Terms of Service, then tick the box to agree.', 'Record: the pending page, tick the box.'],
      ['S', 'Next, tap I Agree and Submit for Admin Approval.', 'Record: tap the button.'],
      ['P', 'Our team will review your account. While you wait, you can watch the dashboard tour video.', ''],
      ['S', 'Come back anytime and tap Check Approval Status. Once approved, your dashboard opens. See you inside!', 'Record: tap Check Approval Status.'],
    ],
  },
  {
    id: 7, title: 'Parents: Teen Programme & adding a child', length: 'about 2 min 10 sec (14 clips)', set: 'C',
    where: 'Parent area (My Children) and the Teen Programme page.',
    purpose: 'Show parents how the parent area works, how to add a child and what each menu does. Only what they need, nothing more.',
    clips: [
      ['P', 'Hello parents! Welcome to the DGG Academy Teen Programme, for children aged 7 to 17.', ''],
      ['P', 'You create one parent account. From there, you manage every child, their classes and payments.', ''],
      ['S', 'When you open it, you\'ll see Who\'s learning? Choose your profile and enter your parent PIN.', 'Record: the Who\'s learning? screen.'],
      ['S', 'To add a child, tap Add a child. Enter their first name, last name and track of interest.', 'Record: Add a child form (use a test name).'],
      ['S', 'School, gender and interests are optional. Only you and our team see the last name.', 'Record: scroll the form.'],
      ['S', 'Create a username and a four-digit PIN. Your child uses these on the Teen sign-in page.', 'Record: username and PIN fields. Never show a real PIN.'],
      ['S', 'Give your consent as parent. Children under 13 are not recorded in class unless you turn it on.', 'Record: consent and recording boxes.'],
      ['S', 'My Children shows each child\'s course, upcoming classes, certificates and grades.', 'Record: My Children page.'],
      ['S', 'Payments and fees shows every payment and receipt. Teen Prep is one payment for all four courses.', 'Record: Payments & fees.'],
      ['S', 'Main courses have three levels, with one, two or three live classes a week. Upgrade anytime and pay only the difference.', 'On screen you can show: Basic ₦26,500 / Standard ₦55,000 / Advance ₦100,000.'],
      ['S', 'In My settings, you can reset your child\'s PIN. You fit also request a copy of your data, or deletion.', 'Record: My settings.'],
      ['S', 'Your child\'s safety comes first. You can read our Safeguarding policy anytime from the menu.', 'Record: Safeguarding policy link.'],
      ['S', 'When you finish, tap Switch profile so your parent area stays locked.', 'Record: tap Switch profile.'],
      ['P', 'Thank you for trusting DGG Academy with your child\'s learning. We dey here for you!', 'Closing shot.'],
    ],
  },
  {
    id: 8, title: 'Tutor welcome', length: 'about 1 min 50 sec (12 clips)', set: 'A',
    where: 'Tutor dashboard and the tutor pending-approval page.',
    purpose: 'Show new tutors what each menu is for.',
    clips: [
      ['P', 'Welcome to the DGG Academy faculty! This short video shows you how your tutor dashboard works.', ''],
      ['S', 'First, accept the Tutor and Faculty Terms. Our team then verifies your profile before you start.', 'Record: tutor pending page.'],
      ['S', 'Tutor Dashboard is your home: your classes, your students and what needs attention.', 'Record: Tutor Dashboard.'],
      ['S', 'My Classes lists the courses you teach. Course outline opens the full course plan.', 'Record: My Classes, tap Course outline.'],
      ['S', 'Assigned Students shows who you\'re teaching and how each person dey progress.', 'Record: Assigned Students.'],
      ['S', '1-to-1 Sessions is for private mentorship. Add your meeting link so students can join.', 'Record: 1-to-1 Sessions.'],
      ['S', 'Peer Prep Sessions and Group Study Approvals: review and approve the study groups students request.', 'Record: both menus.'],
      ['S', 'Peer Group Forum is where you answer questions and keep your class group active.', 'Record: Peer Group Forum.'],
      ['S', 'Teen Programme shows your teen classes. Always follow our safeguarding rules with children.', 'Record: Teen Programme menu.'],
      ['S', 'Teaching Resources is where you add videos, notes and links for your students.', 'Record: Teaching Resources.'],
      ['S', 'In Profile, keep your bio, skills and photo up to date.', 'Record: Profile.'],
      ['P', 'Thank you for teaching with us. Together, we go raise world-class talent!', 'Closing shot.'],
    ],
  },
  {
    id: 9, title: 'Quizzes & certificates (short)', length: 'about 35 sec (4 clips)', set: 'B',
    where: 'Inside the module page ("How it works") and on social media.',
    purpose: 'Explain the pass mark, retries and how certificates work.',
    clips: [
      ['P', 'Quick one on quizzes! After some lessons, you\'ll see a quiz. Answer, and it\'s marked instantly.', ''],
      ['P', 'Score 80 percent or more to pass. If you no reach, read the lesson again and try again.', ''],
      ['P', 'Once you pass, you\'ll see the right answers and why they\'re right.', ''],
      ['P', 'Finish your course, and our team issues your certificate with a code anyone can verify. Download it under Certificates.', 'Closing shot.'],
    ],
  },
];

// ---------- helpers ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const words = (s) => s.trim().split(/\s+/).length;
function prompt(type, line, setKey, n) {
  const set = SETS[setKey].text;
  const shot = type === 'S'
    ? 'Medium close-up at eye level, camera holds still, the presenter stays centred so the clip can be cropped into a small circle.'
    : SHOTS[n % SHOTS.length];
  return `[PRESENTER], in ${set}. ${shot} ${TAIL} The presenter says: "${line}"`;
}

for (const v of VIDEOS) for (const c of v.clips) {
  if (words(c[1]) > 22) console.warn(`⚠ video ${v.id}: line may be too long for one clip (${words(c[1])} words): ${c[1]}`);
}

// ---------- HTML ----------
const css = `
@page{size:A4;margin:16mm 14mm 18mm}
body{font-family:'Segoe UI',Arial,sans-serif;color:#1f2937;font-size:10.5pt;line-height:1.45;margin:0}
h1{color:#512d7c;font-size:24pt;margin:8px 0 4px}h2{color:#512d7c;font-size:15pt;margin:0 0 6px;border-bottom:3px solid #f2b42c;padding-bottom:4px}
h3{color:#2a1545;font-size:11.5pt;margin:14px 0 6px}
.cover{text-align:center;padding-top:60px}.cover img{width:120px}.cover .sub{color:#b7820f;font-weight:700;letter-spacing:.08em;font-size:10pt}
.box{background:#f4effa;border-left:4px solid #512d7c;padding:10px 12px;border-radius:6px;margin:8px 0}
.gold{background:#fff8e6;border-left-color:#f2b42c}
.page{page-break-before:always}
table{width:100%;border-collapse:collapse;margin:6px 0}th,td{border:1px solid #e5e0ee;padding:6px 7px;vertical-align:top;text-align:left}
th{background:#512d7c;color:#fff;font-size:9.5pt}
.clip{border:1px solid #e5e0ee;border-radius:8px;padding:8px 10px;margin:8px 0;page-break-inside:avoid}
.clip .hd{display:flex;gap:8px;align-items:center;margin-bottom:4px}
.n{background:#512d7c;color:#fff;border-radius:50%;width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:9pt}
.tag{font-size:8.5pt;font-weight:700;padding:2px 7px;border-radius:10px}.P{background:#f2b42c;color:#2a1545}.S{background:#e0f2fe;color:#075985}
.say{font-size:11.5pt;font-weight:600;color:#2a1545;margin:4px 0}
.pr{font-family:Consolas,monospace;font-size:8.8pt;background:#faf9fc;border:1px dashed #cbbfe0;padding:6px 8px;border-radius:5px;white-space:pre-wrap}
.note{font-size:9pt;color:#6b7280;margin-top:4px}
ul{margin:4px 0 4px 18px;padding:0}li{margin:2px 0}
.meta td:first-child{width:28%;font-weight:600;color:#512d7c;background:#faf9fc}
`;

const setRows = Object.values(SETS).map((s) => `<tr><td><b>${esc(s.name)}</b></td><td>${esc(s.text)}.</td></tr>`).join('');
const listRows = VIDEOS.map((v) => `<tr><td>${v.id}</td><td><b>${esc(v.title)}</b></td><td>${esc(v.length)}</td><td>${esc(SETS[v.set].name)}</td><td>${esc(v.where)}</td></tr>`).join('');

const intro = `
<div class="cover"><img src="${CREST}" alt=""><div class="sub">DGG ACADEMY · VIDEO PRODUCTION GUIDE</div>
<h1>Intro &amp; Walkthrough Videos</h1><p style="font-size:12pt;color:#4b5563">How to make all 9 videos in Google Flow, 10 seconds at a time</p>
<p style="margin-top:40px;color:#6b7280">Version 1.0 · December 2026</p></div>

<div class="page"></div><h2>1. The videos</h2>
<table><tr><th>#</th><th>Video</th><th>Length</th><th>Background</th><th>Where it goes</th></tr>${listRows}</table>
<div class="box gold"><b>Order to make them:</b> 1 → 6 → 2 → 3 → 4 → 5 → 7 → 8 → 9. Video 1 is the biggest. Once the presenter looks right there, reuse the same image and prompts for the rest.</div>

<h2 style="margin-top:18px">2. How this guide works</h2>
<ul>
<li>Every video is split into <b>clips of about 8–10 seconds</b>, because Flow makes 10 seconds at most. Each spoken line is short enough to fit in one clip (about 20 words).</li>
<li>Each clip has: the <b>line to say</b>, the <b>Flow prompt</b> to paste, and a <b>note</b> on what to show.</li>
<li><span class="tag P">PRESENTER</span> = the presenter fills the screen.</li>
<li><span class="tag S">SCREEN</span> = record the real dashboard page on your laptop. Put the presenter's Flow clip in a small circle in the bottom-right corner, or use only the audio.</li>
<li><b>Language:</b> about 70% clean professional Nigerian English and 30% light professional Pidgin. The Pidgin is already written into the lines. Don't add more.</li>
<li><b>Only what people need to know.</b> No extra talk. If a line feels long, cut words. Don't add any.</li>
</ul>

<h2 style="margin-top:18px">3. Before you start in Flow</h2>
<h3>Step 1: The presenter (write once, reuse everywhere)</h3>
<p>Every prompt starts with <b>[PRESENTER]</b>. Replace it with one fixed description, and use exactly the same words every time so the presenter looks the same in every clip. Example:</p>
<div class="pr">The same presenter as in the reference image: same face, same hairstyle, same skin tone, wearing a deep purple blouse/shirt with a small gold DGG pin, neat and professional, age about 30</div>
<ul><li>In Flow, choose <b>Ingredients to Video</b> (or Frames to Video) and upload the <b>presenter photo</b>, plus the <b>background photo</b> if you have one.</li>
<li>Always use the same photo, the same outfit and the same description.</li>
<li>Only <b>one presenter</b> in every clip. If you ever use two presenters, it must be only those two. No audience, no people walking behind.</li></ul>

<h3>Step 2: The backgrounds (keep them clean, so it doesn't look like AI)</h3>
<table><tr><th style="width:28%">Set</th><th>Paste this description</th></tr>${setRows}</table>
<div class="box"><b>A board is always in the background</b> (whiteboard, notice board or chalk board), but keep it <b>blank</b>. AI writes messy text. Add the real DGG logo and any words later in CapCut.</div>

<h3>Step 3: Settings &amp; tips</h3>
<ul>
<li>Use the <b>best quality model</b> (Veo 3 / "Quality"), <b>16:9 landscape</b> and <b>1080p</b>. Generate 2–4 versions of each clip and keep the best one.</li>
<li>Put the spoken words in double quotes after <i>The presenter says:</i>, as in every prompt in this guide.</li>
<li>Keep <i>No subtitles, no on-screen text, no background music</i> in every prompt. It stops Flow adding messy captions.</li>
<li>If a Pidgin word sounds wrong, generate the clip again. If it's still wrong, spell the word the way it sounds (e.g. "wahala" → "wah-hah-lah").</li>
<li>Check each clip for <b>hands, teeth and eyes</b>. If anything looks strange, regenerate. Small hand movements look most natural.</li>
<li>Leave about half a second of silence at the start and end of each clip, so the cuts are clean.</li>
</ul>

<h3>Step 4: Screen recordings (SCREEN clips)</h3>
<ul>
<li>Record with OBS (free) or the Windows Snipping Tool screen recorder, at full screen.</li>
<li>Use a <b>test account</b>, never a real student's. Hide emails, phone numbers, PINs and payment details.</li>
<li>Move the mouse slowly. Click only what the line talks about.</li>
</ul>

<h3>Step 5: Putting it together (CapCut)</h3>
<ul>
<li>Put the clips in order and cut the dead air at the start and end of each one.</li>
<li>For SCREEN clips: the screen recording is the main video; add the presenter clip as an overlay, cropped to a circle, bottom-right, about 25% of the width.</li>
<li>Add the DGG logo in a top corner. Brand colours: purple <b>#512D7C</b>, gold <b>#F2B42C</b>, font <b>Inter</b>.</li>
<li>Soft background music at about 10% volume is fine; the voice must stay clear. Add auto-captions in CapCut and check every word.</li>
<li>Export 1080p MP4. Upload to YouTube as <b>Unlisted</b>, then send the links so they can be put in the right pages.</li>
</ul>
<div class="box gold"><b>Before recording:</b> check that the prices and menu names in the lines still match the live site.</div>
`;

const videosHtml = VIDEOS.map((v) => {
  const clips = v.clips.map(([type, line, note, setOverride], i) => {
    const setKey = setOverride || v.set;
    return `<div class="clip"><div class="hd"><span class="n">${i + 1}</span><span class="tag ${type}">${type === 'P' ? 'PRESENTER' : 'SCREEN'}</span><span style="font-size:9pt;color:#6b7280">${esc(SETS[setKey].name)}</span></div>
<div class="say">“${esc(line)}”</div>
<div class="pr">${esc(prompt(type, line, setKey, i))}</div>
${note ? `<div class="note">📌 ${esc(note)}</div>` : ''}</div>`;
  }).join('');
  return `<div class="page"></div><h2>Video ${v.id}: ${esc(v.title)}</h2>
<table class="meta"><tr><td>Length</td><td>${esc(v.length)}</td></tr><tr><td>Background</td><td>${esc(SETS[v.set].name)}</td></tr><tr><td>Where it goes</td><td>${esc(v.where)}</td></tr><tr><td>Goal</td><td>${esc(v.purpose)}</td></tr></table>
<h3>Full script (read it once out loud before you start)</h3><div class="box">${v.clips.map((c) => esc(c[1])).join(' ')}</div>
<h3>Clips</h3>${clips}`;
}).join('');

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>DGG Academy · Intro videos Flow guide</title><style>${css}</style></head><body>${intro}${videosHtml}</body></html>`;

const base = path.join(outDir, 'dgg-intro-videos-flow-guide');
const htmlPath = path.resolve(`${base}.html`);
fs.writeFileSync(htmlPath, html);
const browser = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].find((b) => fs.existsSync(b));
if (browser) {
  execFileSync(browser, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer',
    `--print-to-pdf=${path.resolve(`${base}.pdf`)}`, `file:///${htmlPath.replace(/\\/g, '/')}`], { stdio: 'ignore' });
  if (!process.env.KEEP_HTML) fs.unlinkSync(htmlPath);
}
console.log(`✔ ${base}${browser ? '.pdf' : '.html (no browser found for PDF)'} · ${VIDEOS.length} videos, ${VIDEOS.reduce((a, v) => a + v.clips.length, 0)} clips`);
