// src/app/api/admin/progress-report/route.ts — admin sends a learner a
// lesson-by-lesson progress report into their Messages (one message per course).
// GET  ?learner=<id>                         → the courses that can be reported on
// POST { learnerId, courseIds, note, email, preview? }
//   preview: true returns the message text without sending.
//   Teens: the report goes to the teen and a copy to their parent.
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-guards";
import { logAudit } from "@/lib/audit";
import { cleanText, sendCampaign } from "@/lib/mail";
import { buildCourseReport, reportBody, reportableCourses } from "@/lib/progress-report";
import { createAdminClient } from "@/lib/supabase-admin";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: Request) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  const id = new URL(req.url).searchParams.get("learner") ?? "";
  if (!UUID.test(id)) return NextResponse.json({ error: "Choose a learner." }, { status: 400 });
  const res = await reportableCourses(id);
  if (!res) return NextResponse.json({ error: "Learner not found." }, { status: 404 });
  return NextResponse.json({ ok: true, ...res });
}

export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const b = (await req.json().catch(() => null)) as {
    learnerId?: unknown; courseIds?: unknown; note?: unknown; email?: unknown; preview?: unknown;
  } | null;
  const learnerId = typeof b?.learnerId === "string" ? b.learnerId : "";
  if (!UUID.test(learnerId)) return NextResponse.json({ error: "Choose a learner." }, { status: 400 });

  const allowed = await reportableCourses(learnerId);
  if (!allowed) return NextResponse.json({ error: "Learner not found." }, { status: 404 });
  const wanted = new Set(
    (Array.isArray(b?.courseIds) ? b.courseIds : []).map(Number).filter((n) => Number.isSafeInteger(n))
  );
  const courseIds = allowed.courses.filter((c) => wanted.has(c.id)).map((c) => c.id);
  if (!courseIds.length) return NextResponse.json({ error: "Pick at least one course." }, { status: 400 });

  const note = cleanText(b?.note, 1500);
  const reports = [];
  for (const id of courseIds) {
    const r = await buildCourseReport(learnerId, id);
    if (r) reports.push({ courseId: id, title: r.title, body: reportBody(note, r.text) });
  }
  if (!reports.length) return NextResponse.json({ error: "Could not build the report." }, { status: 500 });
  if (b?.preview === true) return NextResponse.json({ ok: true, reports });

  const db = createAdminClient();
  const { data: learner } = await db.from("profiles").select("id, email, full_name").eq("id", learnerId).maybeSingle();
  if (!learner) return NextResponse.json({ error: "Learner not found." }, { status: 404 });

  // Teens: no real email (username accounts); their parent gets a copy.
  let parent: { id: string; email: string | null; full_name: string | null } | null = null;
  let firstName = learner.full_name?.split(" ")[0] || "your child";
  if (allowed.kind === "teen") {
    const { data: t } = await db.from("teen_profiles").select("parent_id, first_name").eq("user_id", learnerId).maybeSingle();
    if (t?.first_name) firstName = t.first_name;
    if (t?.parent_id) {
      const { data: p } = await db.from("profiles").select("id, email, full_name").eq("id", t.parent_id).maybeSingle();
      parent = p ?? null;
    }
  }
  const email = b?.email !== false;
  const learnerTo = { ...learner, email: allowed.kind === "teen" ? null : learner.email };

  let sent = 0;
  let emailed = 0;
  try {
    for (const r of reports) {
      const subject = `Progress report: ${r.title}`.slice(0, 150);
      const a = await sendCampaign({ adminId: guard.user.id, kind: "notice", subject, body: r.body, recipients: [learnerTo], email });
      sent += a.threads;
      emailed += a.emailed;
      if (parent) {
        const c = await sendCampaign({
          adminId: guard.user.id,
          kind: "notice",
          subject: `Progress report for ${firstName}: ${r.title}`.slice(0, 150),
          body: r.body,
          recipients: [parent],
          email,
        });
        sent += c.threads;
        emailed += c.emailed;
      }
    }
  } catch (e) {
    console.error("Progress report send failed", e);
    return NextResponse.json({ error: sent ? "Some reports were sent, then it failed. Check Messages." : "Could not send. Nothing was sent." }, { status: 500 });
  }

  await logAudit(guard.user.id, "progress_report_sent", { type: "profile", id: learnerId }, {
    courses: courseIds, messages: sent, emailed, parentCopy: !!parent,
  });
  return NextResponse.json({ ok: true, sent, emailed, parentCopy: !!parent });
}
