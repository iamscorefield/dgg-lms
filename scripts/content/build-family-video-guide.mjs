#!/usr/bin/env node
// Builds the "Parent & Child videos" Google Flow guide (PDF) for the DGG Academy Teen Programme.
// Usage: node scripts/content/build-family-video-guide.mjs  -> docs/video-guides/family/dgg-parent-and-child-videos-flow-guide.pdf
// Facts used in the scripts (prices, menus, pass mark, ages) come from the live app: update them here if they change.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const CREST = `data:image/png;base64,${fs.readFileSync(path.join(here, 'assets', 'guide-crest.png')).toString('base64')}`;
const outDir = 'docs/video-guides/family';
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
    id: 1, title: 'Parents: what the Teen Programme is', length: 'about 55 sec (6 clips)', set: 'C',
    where: 'Landing page Parents section, the parent sign-up page and social media.',
    purpose: 'Tell parents in one minute what the Teen Programme is, who it is for, what it costs and why it is safe.',
    clips: [
      ['P', 'Hello parents! The DGG Academy Teen Programme teaches digital skills to children aged 7 to 17.', 'Opening shot. Warm smile.'],
      ['P', 'Your child learns online, at their own pace, with short lessons, fun quizzes and live classes with a tutor.', ''],
      ['P', 'Start with four free courses. Teen Prep is 55,000 naira, one payment for all four Prep courses.', 'Check prices on the site before recording.'],
      ['P', 'Main tracks have three levels: Basic, Standard and Advance. You fit upgrade anytime and pay only the difference.', 'On screen: Basic ₦26,500 · Standard ₦55,000 · Advance ₦100,000.'],
      ['P', 'Safety first: no private chats with children, cleared tutors only, and you control every consent.', ''],
      ['P', 'Create your free parent account today and add your child. We dey here for you!', 'Closing shot. Show the website address in CapCut.'],
    ],
  },
  {
    id: 2, title: 'Parents: create your account and parent PIN', length: 'about 60 sec (7 clips)', set: 'C',
    where: 'Parent sign-up page and the welcome email to parents.',
    purpose: 'Walk a parent through signing up and setting the parent PIN.',
    clips: [
      ['P', 'Let me show you how to open your parent account. E no go take more than two minutes.', ''],
      ['S', 'On the sign-up page, choose Parent, then enter your name, email and a strong password.', 'Record: /signup?role=parent with a test account.'],
      ['S', 'Agree to the Terms and Privacy Policy, then confirm your email from the link we send you.', 'Record: tick the box, show the email screen. Hide the real email.'],
      ['S', 'Sign in. You\'ll see Who\'s learning? This screen shows every profile in your family.', 'Record: the Who\'s learning? screen.'],
      ['S', 'Tap your own profile and create a four-digit parent PIN. Don\'t use the same PIN as your child.', 'Record: Create your parent PIN box. Never show a real PIN.'],
      ['S', 'The parent PIN keeps payments, consents and settings private, even when your child uses the same device.', ''],
      ['P', 'Forgot your PIN? Tap Forgot your PIN and confirm with your account password. Simple!', 'Closing shot.'],
    ],
  },
  {
    id: 3, title: 'Parents: add a child', length: 'about 1 min 20 sec (9 clips)', set: 'C',
    where: 'Parent area (My Children) and the parent welcome email.',
    purpose: 'Show exactly how to add a child, set their sign-in and give consent.',
    clips: [
      ['P', 'Now let\'s add your child. You can add more than one child to the same parent account.', ''],
      ['S', 'On Who\'s learning?, tap Add child and enter your parent PIN.', 'Record: tap Add child.'],
      ['S', 'Enter your child\'s first name, last name, date of birth and state. Only you and our team see the last name.', 'Record: the form with a test name.'],
      ['S', 'School, gender and interests are optional. Choose a track of interest, or Not sure yet.', 'Record: scroll the form.'],
      ['S', 'Pick an avatar your child will love: owl, fox, lion, panda, rocket and more.', 'Record: tap through two avatars.'],
      ['S', 'Create a username and a four-digit PIN. Your child uses these to sign in.', 'Record: username and PIN fields. Never show a real PIN.'],
      ['S', 'Give your consent. Learning and live classes are required. Recordings and publicity are optional.', 'Record: the four consent boxes.'],
      ['S', 'Our team checks every new child profile. You\'ll see Waiting for approval until it\'s ready.', 'Record: the child tile with "Waiting for approval".'],
      ['P', 'Once approved, your child can start the free courses straight away. Well done!', 'Closing shot.'],
    ],
  },
  {
    id: 4, title: 'Parents: choose and pay for courses', length: 'about 60 sec (7 clips)', set: 'C',
    where: 'Pay for courses section in My Children.',
    purpose: 'Explain the options and how to pay safely.',
    clips: [
      ['P', 'Ready to go further? Here\'s how to choose and pay for your child\'s courses.', ''],
      ['S', 'In My Children, open your child and tap Pay for courses.', 'Record: open a test child, tap Pay for courses.'],
      ['S', 'Prep package: 55,000 naira, one payment, all four Teen Prep courses.', 'Record: the PREP PACKAGE box.'],
      ['S', 'Main track: choose a track, then a level. Basic, Standard or Advance, with one, two or three live classes a week.', 'Record: the MAIN TRACK box, change the level.'],
      ['S', 'You pay securely with Paystack. Card and bank transfer are available.', 'Do NOT complete a real payment. Stop at the Paystack screen.'],
      ['S', 'Every payment shows under Payments and receipts, with a reference number for your records.', 'Record: Payments and receipts table.'],
      ['P', 'Want a higher level later? Upgrade anytime and pay only the difference. No wahala!', 'Closing shot.'],
    ],
  },
  {
    id: 5, title: 'Parents: follow progress and manage settings', length: 'about 1 min 10 sec (8 clips)', set: 'C',
    where: 'My Children and My settings.',
    purpose: 'Show parents what they can see and change.',
    clips: [
      ['P', 'You can follow your child\'s learning anytime. Here\'s what you\'ll find.', ''],
      ['S', 'For each child: courses and progress, their tutor\'s first name, attendance and upcoming classes.', 'Record: one child card in My Children.'],
      ['S', 'Certificates and grades appear here once your child finishes a course.', 'Record: Certificates and grades.'],
      ['S', 'Need to change your child\'s PIN? Enter a new one and tap Save new PIN.', 'Record: Save new PIN. Never show a real PIN.'],
      ['S', 'You can change consents anytime. Consent history shows every change, with the date.', 'Record: consent switches and Consent history.'],
      ['S', 'In My settings, add your phone number and turn on the weekly progress email.', 'Record: My settings.'],
      ['S', 'Under My data, you can request a copy of your data, or ask us to delete it.', 'Record: My data buttons. Do not press them.'],
      ['P', 'Any question? Contact us anytime. We dey always ready to help.', 'Closing shot.'],
    ],
  },
  {
    id: 6, title: 'Parents: how we keep your child safe', length: 'about 55 sec (6 clips)', set: 'C',
    where: 'Safeguarding page, Parents section and the parent welcome email.',
    purpose: 'Build trust: explain the safety rules in plain words.',
    clips: [
      ['P', 'Your child\'s safety matters most to us. Here\'s how we protect every child.', ''],
      ['P', 'Every tutor who teaches children passes ID checks, references and a police character check.', ''],
      ['P', 'There are no private chats between adults and children. Tutors only talk to children in the class chat.', ''],
      ['P', 'Our team can see every class chat, and live classes use approved links shared by DGG.', ''],
      ['P', 'Children under 13 are not recorded in class, unless you turn recording on.', ''],
      ['P', 'Your child can report any worry in one tap. Our safety team reads it the same day.', 'Closing shot. Show "Child Safeguarding Policy" link in CapCut.'],
    ],
  },
  {
    id: 7, title: 'Teens (13–17): sign in and your dashboard', length: 'about 1 min 15 sec (9 clips)', set: 'B',
    where: 'Teen sign-in page and the teen dashboard.',
    purpose: 'Show teens how to sign in and use their dashboard.',
    clips: [
      ['P', 'Hey! Welcome to the DGG Academy Teen Programme. Let me show you around in one minute.', 'Friendly, upbeat tone.'],
      ['S', 'Go to Teen sign-in. Type the username and PIN your parent gave you.', 'Record: /teen-login with a test username. Never show a real PIN.'],
      ['S', 'Five wrong PINs locks it for 15 minutes. Forgot your PIN? Ask your parent to reset it.', ''],
      ['S', 'My Learning shows your courses and your progress. Tap a course to continue.', 'Record: the teen dashboard.'],
      ['S', 'Read each lesson page by page, then take the quiz. Score 80 percent to pass, and you can try again.', 'Record: a lesson, then a quiz.'],
      ['S', 'Upcoming classes shows your live classes with your tutor. Tap Join when it\'s time.', 'Record: Upcoming classes.'],
      ['S', 'Class chat is where you talk with your tutor and classmates. Everyone in the class can see it.', 'Record: open Class chat.'],
      ['S', 'Finish a course and our team makes your certificate. See it under My Certificates.', 'Record: My Certificates.'],
      ['P', 'That\'s it! Learn small every day. You go do well!', 'Closing shot.'],
    ],
  },
  {
    id: 8, title: 'Kids (7–12): welcome to DGG!', length: 'about 50 sec (6 clips)', set: 'B',
    where: 'Teen dashboard for younger children and the parent welcome email.',
    purpose: 'A short, simple, friendly welcome for younger children. Very simple words, slow and clear.',
    clips: [
      ['P', 'Hello, superstar! Welcome to DGG Academy. Are you ready to learn something new today?', 'Big smile, a little slower than usual.'],
      ['S', 'First, tap your picture and type your secret PIN. Keep your PIN a secret, okay?', 'Record: Who\'s learning? tiles and the PIN box. Never show a real PIN.'],
      ['S', 'Here are your courses. Tap one, read the pages, then play the quiz!', 'Record: the teen dashboard and a lesson.'],
      ['S', 'Don\'t worry if you get some wrong. Read again and try again. You can do it!', 'Record: a quiz result screen.'],
      ['P', 'If anything makes you sad or scared, tell a grown-up you trust, and tell us here.', 'On screen later: point to "Report a concern".'],
      ['P', 'When you finish, tap Switch profile. Bye bye, see you next time!', 'Closing shot. Wave.'],
    ],
  },
  {
    id: 9, title: 'Children: class chat rules and reporting a worry', length: 'about 50 sec (6 clips)', set: 'B',
    where: 'Class chat page and the Report a concern box.',
    purpose: 'Teach safe behaviour online and how to report a worry.',
    clips: [
      ['P', 'Class chat is for learning together. Here are our simple rules to keep everyone safe.', ''],
      ['P', 'Be kind. Never share your phone number, home address, school or social media.', ''],
      ['P', 'Never agree to chat privately with anyone, even a tutor. Real DGG tutors only use the class chat.', ''],
      ['S', 'If anything makes you feel unsafe, scroll down to Report a concern on your dashboard.', 'Record: the Report a concern box.'],
      ['S', 'Write what happened and tap Send to the safety team. Only our safety team reads it.', 'Record: type a test message. Do not send it.'],
      ['P', 'You will never get in trouble for telling us. In danger right now? Call 112.', 'Closing shot. Serious but calm.'],
    ],
  },
  {
    id: 10, title: 'Families: sharing one device', length: 'about 40 sec (5 clips)', set: 'C',
    where: 'Who\'s learning? screen and the parent welcome email.',
    purpose: 'Show families how to switch profiles safely on one phone or laptop.',
    clips: [
      ['P', 'One phone or laptop for the whole family? No problem. Here\'s how to share it safely.', ''],
      ['S', 'Tap Switch profile, and the Who\'s learning? screen opens.', 'Record: tap Switch profile.'],
      ['S', 'Each child taps their own picture and types their PIN. The parent area needs the parent PIN.', 'Record: tap a child tile, then the parent tile.'],
      ['S', 'Selling or giving away the device? Tap Sign out on this device at the bottom.', 'Record: the Sign out on this device link.'],
      ['P', 'Each person keeps their own PIN private. That way, everybody progress stays safe.', 'Closing shot.'],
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
<h1>Parent &amp; Child Videos</h1><p style="font-size:12pt;color:#4b5563">Teen Programme: how to make all 10 videos in Google Flow, 10 seconds at a time</p>
<p style="margin-top:40px;color:#6b7280">Version 1.0 · December 2026</p></div>

<div class="page"></div><h2>1. The videos</h2>
<table><tr><th>#</th><th>Video</th><th>Length</th><th>Background</th><th>Where it goes</th></tr>${listRows}</table>
<div class="box gold"><b>Order to make them:</b> 1 → 3 → 7 → 8 → 9 → 6 → 2 → 4 → 5 → 10. Videos 1–6 and 10 talk to parents; 7–9 talk to children. Once the presenter looks right in video 1, reuse the same image and prompts for the rest.</div><div class="box"><b>Child safety rules for these videos:</b> no real children on camera, only the adult presenter. In screen recordings, use a test parent and a test child only. Never show a real child's name, username, PIN, school or photo.</div>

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

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>DGG Academy · Parent and child videos Flow guide</title><style>${css}</style></head><body>${intro}${videosHtml}</body></html>`;

const base = path.join(outDir, 'dgg-parent-and-child-videos-flow-guide');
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
