// src/lib/study-nudges.ts
// Daily study emails for students, run by /api/cron/study-nudges (Vercel Cron).
//  1) Joined 7+ days ago and never studied: a friendly "start your course" email, once.
//  2) Studied before but nothing for 7+ days: names the last day they learned and
//     suggests a plan in the Study Planner. Once per quiet spell.
//  3) Reminders switched on in the Study Planner: that day's plan each morning,
//     plus a gentle note when yesterday's planned session wasn't done.
// Every send is logged in audit_log so nobody gets the same email twice.
// Server only.
import "server-only";
import { createAdminClient } from "@/lib/supabase-admin";
import { deliverableEmail } from "@/lib/mail";
import { emailLayout, esc, sendEmail, siteUrl } from "@/lib/onboarding";

const A_START = "nudge.start_course";
const A_SLOW = "nudge.slow_progress";
const A_PLAN = "nudge.study_plan";
const DAY = 86400000;

type Db = ReturnType<typeof createAdminClient>;
type Student = { id: string; email: string | null; full_name: string | null; created_at: string | null };
type Activity = { at: number; courseId: string | null };

/** YYYY-MM-DD in Lagos time. */
function lagosDate(ms = Date.now()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date(ms));
}
function niceDate(ms: number) {
  return new Date(ms).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Lagos" });
}
function timeRange(start: string, hours: number) {
  const [h, m] = start.split(":").map(Number);
  const fmt = (hh: number) => {
    const d = new Date(Date.UTC(2000, 0, 1, hh, m));
    return d.toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "UTC" });
  };
  return `${fmt(h)} – ${fmt(h + (hours || 1))}`;
}
const first = (s: Student) => (s.full_name || "there").trim().split(/\s+/)[0];
const shortTitle = (t: string | null | undefined) => String(t ?? "").split(":")[0].trim();

async function alreadySent(db: Db, action: string): Promise<Set<string>> {
  const { data } = await db.from("audit_log").select("actor_id, subject_id").eq("action", action);
  return new Set((data ?? []).map((r) => `${r.actor_id}|${r.subject_id}`));
}

async function logSent(db: Db, userId: string, action: string, subjectId: string, details: Record<string, string | number | boolean> = {}) {
  await db.from("audit_log").insert({ actor_id: userId, action, subject_type: "student", subject_id: subjectId, details });
}

/** A copy in the student's Messages, so the nudge is there when they log in too. */
async function notice(db: Db, userId: string, subject: string, body: string) {
  const now = new Date().toISOString();
  const { data: thread } = await db
    .from("mail_threads")
    .insert({ student_id: userId, created_by: null, kind: "reminder", subject: subject.slice(0, 150), student_unread: true, admin_unread: false, last_message_at: now })
    .select("id")
    .single();
  if (thread) await db.from("mail_messages").insert({ thread_id: thread.id, sender_id: null, from_admin: true, body });
}

/** Latest learning activity per student: lessons, videos and quizzes. */
async function lastActivity(db: Db, ids: string[]): Promise<Map<string, Activity>> {
  const out = new Map<string, Activity>();
  if (!ids.length) return out;
  const bump = (uid: string, at: string | null, courseId: string | null) => {
    const t = at ? Date.parse(at) : NaN;
    if (Number.isNaN(t)) return;
    const cur = out.get(uid);
    if (!cur || t > cur.at) out.set(uid, { at: t, courseId });
  };
  const [prog, views, quizzes] = await Promise.all([
    db.from("user_module_progress").select("user_id, module_id, updated_at, created_at").in("user_id", ids),
    db.from("lesson_video_views").select("user_id, course_id, watched_at").in("user_id", ids),
    db.from("quiz_attempts").select("user_id, course_id, created_at").in("user_id", ids),
  ]);
  const modIds = [...new Set((prog.data ?? []).map((p) => String(p.module_id)))];
  const modCourse = new Map<string, string>();
  if (modIds.length) {
    const { data: mods } = await db.from("course_modules").select("id, course_id").in("id", modIds);
    for (const m of mods ?? []) modCourse.set(String(m.id), String(m.course_id));
  }
  for (const p of prog.data ?? []) bump(p.user_id, p.updated_at ?? p.created_at, modCourse.get(String(p.module_id)) ?? null);
  for (const v of views.data ?? []) bump(v.user_id, v.watched_at, v.course_id);
  for (const q of quizzes.data ?? []) bump(q.user_id, q.created_at, q.course_id);
  return out;
}

const plannerLine =
  `<br><br><strong>Make it easy with a plan:</strong> open your <a href="${siteUrl()}/dashboard/student/schedule" style="color:#512d7c;font-weight:700">Study Planner</a>, ` +
  `pick the days and times that suit you, and switch on reminders. We'll email you your plan each morning and give you a gentle nudge if you miss a session.`;

const signOff =
  `<br><br>We're cheering for you.<br><br><strong style="color:#512d7c">Scorefield</strong><br>` +
  `<span style="color:#64748b;font-size:12px">Chief Executive Officer, DGG Academy</span>`;

export async function runStudyNudges() {
  const db = createAdminClient();
  const now = Date.now();
  const today = lagosDate(now);
  const yesterday = lagosDate(now - DAY);
  const sent = { start: 0, slow: 0, plan: 0 };

  const { data: rows } = await db
    .from("profiles")
    .select("id, email, full_name, created_at")
    .eq("role", "student")
    .eq("status", "active");
  const students = (rows ?? []) as Student[];
  const byId = new Map(students.map((s) => [s.id, s]));
  const activity = await lastActivity(db, students.map((s) => s.id));

  const courseIds = [...new Set([...activity.values()].map((a) => a.courseId).filter(Boolean) as string[])];
  const titles = new Map<string, string>();
  if (courseIds.length) {
        const nums = courseIds.map(Number).filter((n) => Number.isFinite(n));
    const { data: cs } = nums.length ? await db.from("courses").select("id, title").in("id", nums) : { data: [] };
    for (const c of cs ?? []) titles.set(String(c.id), shortTitle(c.title));
  }

  const [startSent, slowSent, planSent] = await Promise.all([alreadySent(db, A_START), alreadySent(db, A_SLOW), alreadySent(db, A_PLAN)]);

  for (const s of students) {
    const email = deliverableEmail(s.email);
    const act = activity.get(s.id);
    const joined = s.created_at ? Date.parse(s.created_at) : NaN;

    // 1) Never started.
    if (!act && email && !Number.isNaN(joined)) {
      const days = Math.floor((now - joined) / DAY);
            if (days >= 7 && !startSent.has(`${s.id}|start`)) {
        await logSent(db, s.id, A_START, "start", { days });
        const intro =
          `Hi ${esc(first(s))},<br><br>It's been ${days} days since you joined DGG Academy, and your first lesson is still waiting for you. ` +
          `Starting is often the hardest part, so let's make it easy: pick a course, choose a time, and give it just 30 minutes today.` +
          plannerLine +
          signOff;
        await sendEmail({
          to: [email],
          subject: `${first(s)}, your first lesson is waiting for you`,
          html: emailLayout({
            heading: "Ready to start learning?",
            intro,
            button: { label: "Start my first lesson", href: `${siteUrl()}/dashboard/student` },
            footer: "You're getting this because you have a DGG Academy student account.",
          }),
        });
        await notice(
          db,
          s.id,
          "Your first lesson is waiting for you",
          `Hi ${first(s)}, it's been ${days} days since you joined DGG Academy. Pick a course and give it 30 minutes today.\n\nTip: set a plan in the Study Planner and switch on reminders. We'll email you your plan each morning and nudge you if you miss a session.`
        );
        sent.start++;
      }
    }

    // 2) Slowed down: nothing for 7+ days (up to 60, so long-gone accounts aren't chased).
    if (act && email) {
      const quiet = Math.floor((now - act.at) / DAY);
      const key = `${s.id}|${lagosDate(act.at)}`;
      if (quiet >= 7 && quiet <= 60 && !slowSent.has(key)) {
        await logSent(db, s.id, A_SLOW, lagosDate(act.at), { quiet });
        const course = act.courseId ? titles.get(act.courseId) : null;
        const when = niceDate(act.at);
        const intro =
          `Hi ${esc(first(s))},<br><br>We noticed your learning has slowed down a little. Your last study session was on <strong>${esc(when)}</strong>` +
          `${course ? ` in <strong>${esc(course)}</strong>` : ""}, ${quiet} days ago.<br><br>` +
          `Life gets busy, and that's okay. The good news is you don't need hours to get back on track: a short session most days adds up quickly, and you'll pick up right where you left off.` +
          plannerLine +
          signOff;
        await sendEmail({
          to: [email],
          subject: `${first(s)}, let's get you back on track`,
          html: emailLayout({
            heading: "We miss you in class",
            intro,
            button: { label: "Plan my study time", href: `${siteUrl()}/dashboard/student/schedule` },
            footer: "You're getting this because you have a DGG Academy student account.",
          }),
        });
        await notice(
          db,
          s.id,
          "Let's get you back on track",
          `Hi ${first(s)}, your last study session was on ${when}${course ? ` in ${course}` : ""}, ${quiet} days ago.\n\nA short session most days adds up quickly. Open the Study Planner, choose your days and times, and switch on reminders so we can help you stay on track.`
        );
        sent.slow++;
      }
    }
  }

  // 3) Study Planner reminders (only for slots with reminders switched on).
  const { data: slots } = await db
    .from("student_learning_schedules")
    .select("user_id, course_title, module_number, lesson_number, scheduled_date, start_time, duration_hours, is_completed")
    .eq("email_reminder_enabled", true)
    .in("scheduled_date", [yesterday, today])
    .order("start_time");
  const perUser = new Map<string, typeof slots>();
  for (const sl of slots ?? []) {
    if (sl.lesson_number === 0) continue; // breaks
    perUser.set(sl.user_id, [...(perUser.get(sl.user_id) ?? []), sl]);
  }
  for (const [uid, list] of perUser) {
    const s = byId.get(uid);
    const email = deliverableEmail(s?.email);
    if (!s || !email || planSent.has(`${uid}|${today}`)) continue;
    const todays = (list ?? []).filter((x) => x.scheduled_date === today);
    const ys = (list ?? []).filter((x) => x.scheduled_date === yesterday);
    const act = activity.get(uid);
    const studiedYesterday = act ? lagosDate(act.at) >= yesterday : false;
    const missed = ys.length > 0 && !ys.some((x) => x.is_completed) && !studiedYesterday;
    if (!todays.length && !missed) continue;

    await logSent(db, uid, A_PLAN, today, { today: todays.length, missed });
    const item = (x: NonNullable<typeof list>[number]) =>
      `<li><strong>${esc(timeRange(String(x.start_time), x.duration_hours))}</strong>: ${esc(shortTitle(x.course_title))}, Module ${x.module_number}, Lesson ${x.lesson_number}</li>`;
    const ul = (items: string[]) => `<ul style="padding-left:18px;margin:8px 0;line-height:1.7">${items.join("")}</ul>`;
    const intro =
      `Hi ${esc(first(s))},<br><br>` +
      (missed
        ? `Yesterday you planned ${ys.length === 1 ? "a study session" : `${ys.length} study sessions`}, but it looks like ${ys.length === 1 ? "it" : "they"} didn't happen:${ul(ys.map(item))}No stress at all. Today is a fresh start${todays.length ? "" : ", so why not fit in a short session and add it to your plan"}.<br><br>`
        : "") +
      (todays.length
        ? `Here's your study plan for today:${ul(todays.map(item))}When you finish each one, tick it off in your Study Planner. You've got this!`
        : "") +
      signOff;
    await sendEmail({
      to: [email],
      subject: missed ? `${first(s)}, today's a fresh start` : `${first(s)}, your study plan for today`,
      html: emailLayout({
        heading: missed ? "Let's pick it back up today" : "Today's study plan",
        intro,
        button: { label: "Open my Study Planner", href: `${siteUrl()}/dashboard/student/schedule` },
        footer: "You're getting this because you switched on reminders in your Study Planner. You can switch them off there any time.",
      }),
    });
    sent.plan++;
  }

  return sent;
}
