// src/app/api/admin/progress-report/route.ts — admin sends a learner's
// learning progress report: a message in Messages (web and app) with the
// designed PDF attached (Download PDF report), plus the PDF by email.
// Covers one package (Free, Prep, Business, Advanced, or the Teen ones) or all
// the packages the learner has.
// GET  ?learner=<id>   → the packages (and their courses) this learner has
// POST { learnerId, scope: "all" | <package>, note, email, to?, preview?: "pdf" }
//   to (teens only): "both" (default) | "parent" | "learner"
//   Teens have no inbox, so the email goes to the parent (when the parent is included).
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { requireAdmin } from "@/lib/auth-guards";
import { logAudit } from "@/lib/audit";
import { cleanText, deliverableEmail } from "@/lib/mail";
import { emailLayout, esc, siteUrl } from "@/lib/onboarding";
import { loadReports, messageBody, packageLabel, reportableCourses, totals } from "@/lib/progress-report";
import { renderProgressPdf } from "@/lib/progress-report-pdf";
import { REPORT_BUCKET, reportPath } from "@/lib/report-files";
import { createAdminClient } from "@/lib/supabase-admin";
import type { PackageKey } from "@/lib/admin-progress-labels";

export const maxDuration = 60;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FROM = "DGG Academy <no-reply@dglobalgrowthfield.com>";
type Person = { id: string; email: string | null; full_name: string | null };

export async function GET(req: Request) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  const id = new URL(req.url).searchParams.get("learner") ?? "";
  if (!UUID.test(id)) return NextResponse.json({ error: "Choose a learner." }, { status: 400 });
  const res = await reportableCourses(id);
  if (!res) return NextResponse.json({ error: "Learner not found." }, { status: 404 });
  return NextResponse.json({
    ok: true,
    kind: res.kind,
    packages: res.packages.map((p) => ({
      key: p,
      label: packageLabel(p),
      courses: res.courses.filter((c) => c.pkg === p).map((c) => c.title),
    })),
  });
}

export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const b = (await req.json().catch(() => null)) as {
    learnerId?: unknown; scope?: unknown; note?: unknown; email?: unknown; to?: unknown; preview?: unknown;
  } | null;
  const learnerId = typeof b?.learnerId === "string" ? b.learnerId : "";
  if (!UUID.test(learnerId)) return NextResponse.json({ error: "Choose a learner." }, { status: 400 });

  const allowed = await reportableCourses(learnerId);
  if (!allowed) return NextResponse.json({ error: "Learner not found." }, { status: 404 });
  const scope = String(b?.scope ?? "all");
  if (scope !== "all" && !allowed.packages.includes(scope as PackageKey)) {
    return NextResponse.json({ error: "Pick one of this learner's packages, or All." }, { status: 400 });
  }
  const courses = scope === "all" ? allowed.courses : allowed.courses.filter((c) => c.pkg === scope);
  if (!courses.length) return NextResponse.json({ error: "This learner has no courses to report on yet." }, { status: 400 });
  const scopeLabel = scope === "all" ? "All courses" : packageLabel(scope as PackageKey);
  const note = cleanText(b?.note, 1000);
  const teen = allowed.kind === "teen";
  const to = teen && (b?.to === "parent" || b?.to === "learner") ? b.to : "both";

  const db = createAdminClient();
  const { data: learner } = await db.from("profiles").select("id, email, full_name").eq("id", learnerId).maybeSingle();
  if (!learner) return NextResponse.json({ error: "Learner not found." }, { status: 404 });

  // Teens: name from their teen profile, and their parent.
  let parent: Person | null = null;
  let learnerName = learner.full_name || "Learner";
  if (teen) {
    const { data: t } = await db
      .from("teen_profiles")
      .select("parent_id, first_name, last_name")
      .eq("user_id", learnerId)
      .maybeSingle();
    if (t) learnerName = `${t.first_name} ${t.last_name}`.trim() || learnerName;
    if (t?.parent_id) {
      const { data: p } = await db.from("profiles").select("id, email, full_name").eq("id", t.parent_id).maybeSingle();
      parent = p ?? null;
    }
    if (to !== "learner" && !parent) {
      return NextResponse.json({ error: "This teen has no parent account on file." }, { status: 400 });
    }
  }
  const firstName = learnerName.split(" ")[0];

  let reports;
  let pdf: Uint8Array;
  try {
    reports = await loadReports(learnerId, courses);
    pdf = await renderProgressPdf({ learnerName, scope: scopeLabel, note, reports });
  } catch (e) {
    console.error("Progress report build failed", e);
    return NextResponse.json({ error: "Could not build the report." }, { status: 500 });
  }
  const fileName = `DGG-Academy-progress-${firstName.replace(/[^a-z0-9]+/gi, "-")}-${new Date().toISOString().slice(0, 10)}.pdf`;

  if (b?.preview === "pdf") {
    return new NextResponse(Buffer.from(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${fileName}"`,
        "Cache-Control": "no-store",
      },
    });
  }

  // Who gets what. The email (with the PDF) goes to a real inbox only.
  const wantEmail = b?.email !== false;
  const emailTo = !wantEmail
    ? null
    : teen
    ? to === "learner"
      ? null
      : deliverableEmail(parent?.email)
    : deliverableEmail(learner.email);
  const download = "The full lesson-by-lesson report is attached: use “Download PDF report” on this message.";
  const targets: { person: Person; subject: string; tail: string }[] = [];
  if (!teen || to !== "parent") {
    targets.push({
      person: learner,
      subject: `Your progress report: ${scopeLabel}`,
      tail: `${download}${emailTo ? (teen ? " Your parent also got it by email." : " We also emailed you a copy.") : ""}`,
    });
  }
  if (teen && to !== "learner" && parent) {
    targets.push({
      person: parent,
      subject: `Progress report for ${firstName}: ${scopeLabel}`,
      tail: `${download}${emailTo ? " We also emailed you a copy." : ""}`,
    });
  }

  // 1) Messages, each with its own copy of the PDF.
  const campaignId = crypto.randomUUID();
  let sent = 0;
  let attached = 0;
  for (const t of targets) {
    const { data: thread, error } = await db
      .from("mail_threads")
      .insert({
        student_id: t.person.id,
        created_by: guard.user.id,
        campaign_id: campaignId,
        kind: "notice",
        subject: t.subject.slice(0, 150),
        student_unread: true,
        admin_unread: false,
        last_message_at: new Date().toISOString(),
      })
      .select("id")
      .single();
    if (error || !thread) {
      console.error("Progress report thread failed", error?.message);
      continue;
    }
    const up = await db.storage
      .from(REPORT_BUCKET)
      .upload(reportPath(thread.id), Buffer.from(pdf), { contentType: "application/pdf", upsert: true });
    if (up.error) console.error("Progress report PDF upload failed:", up.error.message);
    else attached++;
    const body = messageBody({
      note,
      scope: scopeLabel,
      reports,
      tail: up.error ? (emailTo ? "The full report (PDF) was sent by email." : "Open each course to see the lessons left.") : t.tail,
    });
    const { error: msgErr } = await db
      .from("mail_messages")
      .insert({ thread_id: thread.id, sender_id: guard.user.id, from_admin: true, body });
    if (msgErr) {
      console.error("Progress report message failed", msgErr.message);
      await db.storage.from(REPORT_BUCKET).remove([reportPath(thread.id)]);
      await db.from("mail_threads").delete().eq("id", thread.id);
      continue;
    }
    sent++;
  }
  if (!sent) return NextResponse.json({ error: "Could not send the message. Nothing was sent." }, { status: 500 });

  // 2) Email with the PDF attached.
  let emailed = false;
  if (emailTo) {
    if (!process.env.RESEND_API_KEY) console.error("Progress report email not sent: RESEND_API_KEY is not set.");
    else {
      const t = totals(reports);
      const greet = (teen ? parent?.full_name : learner.full_name)?.split(" ")[0] || "there";
      try {
        const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
          from: FROM,
          to: [emailTo],
          subject: teen ? `${firstName}'s progress report: ${scopeLabel}` : `Your progress report: ${scopeLabel}`,
          html: emailLayout({
            heading: teen ? `${firstName}'s learning progress` : "Your learning progress",
            intro:
              `Hi ${esc(greet)},<br><br>` +
              (note ? `${esc(note).replace(/\n/g, "<br>")}<br><br>` : "") +
              "The full report is attached as a PDF: every course, module and lesson, showing what has been read, which videos were watched and which quizzes were passed. It's also in Messages on your DGG Academy dashboard and app.",
            rows: [
              ["Report", scopeLabel],
              ["Courses", t.courses],
              ["Average progress", `${t.pct}%`],
              ["Lessons read", `${t.lessonsRead} of ${t.lessonsTotal}`],
              ["Videos watched", `${t.videosWatched} of ${t.videosTotal}`],
              ["Quizzes passed", `${t.quizzesPassed} of ${t.quizzesTotal}`],
            ],
            button: { label: "Open Messages", href: `${siteUrl()}/dashboard/student/messages` },
            footer: "This report was sent by the DGG Academy team. Replies to this email are not monitored; reply from Messages instead.",
          }),
          attachments: [{ filename: fileName, content: Buffer.from(pdf) }],
        });
        if (error) console.error("Progress report email failed:", error.message);
        else emailed = true;
      } catch (e) {
        console.error("Progress report email failed:", e);
      }
    }
  }

  await logAudit(guard.user.id, "progress_report_sent", { type: "profile", id: learnerId }, {
    scope, to, courses: reports.length, messages: sent, attached, emailed, campaign: campaignId,
  });
  return NextResponse.json({
    ok: true,
    sent,
    attached,
    emailed,
    emailTo: emailed ? (teen ? "parent" : "learner") : null,
    to,
  });
}
