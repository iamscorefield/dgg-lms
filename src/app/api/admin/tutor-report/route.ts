// src/app/api/admin/tutor-report/route.ts — admin sends a tutor their
// performance report: a message in their Messages with the designed PDF
// attached (Download PDF report), plus the PDF by email.
// POST { tutorId, note, email, preview?: "pdf" }
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { requireAdmin } from "@/lib/auth-guards";
import { logAudit } from "@/lib/audit";
import { cleanText, deliverableEmail } from "@/lib/mail";
import { emailLayout, esc, siteUrl } from "@/lib/onboarding";
import { renderTutorPdf } from "@/lib/progress-report-pdf";
import { REPORT_BUCKET, reportPath } from "@/lib/report-files";
import { createAdminClient } from "@/lib/supabase-admin";
import { loadTutorReport, type TutorReport } from "@/lib/tutor-report";

export const maxDuration = 60;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FROM = "DGG Academy <no-reply@dglobalgrowthfield.com>";

function summary(r: TutorReport, note: string, attached: boolean) {
  const avg = r.students.length ? Math.round(r.students.reduce((s, x) => s + x.pct, 0) / r.students.length) : 0;
  const lines = [
    note.trim(),
    `PERFORMANCE REPORT\n${r.students.length} student${r.students.length === 1 ? "" : "s"} · average progress ${avg}% · ` +
      `${r.sessions.completed} 1-to-1 session${r.sessions.completed === 1 ? "" : "s"} done · ${r.sessions.upcoming} booked` +
      (r.sessions.missed ? ` · ${r.sessions.missed} past their time, not marked done` : "") +
      ` · ${r.groupStudy.approved} group study · ${r.peerSessions} peer prep · ${r.resources} resource${r.resources === 1 ? "" : "s"} shared`,
    r.students.length
      ? `YOUR STUDENTS\n${r.students
          .map(
            (s) =>
              `${s.name}${s.teen ? " (Teen)" : ""}: ${s.course}\n  ${s.pct}% · ${s.lessonsRead}/${s.lessonsTotal} lessons · ` +
              `${s.videosWatched}/${s.videosTotal} videos · ${s.quizzesPassed}/${s.quizzesTotal} quizzes · 1-to-1: ${s.sessionsDone} done`
          )
          .join("\n")}`
      : "No students are assigned to you yet.",
    attached ? "The full report is attached: use “Download PDF report” on this message." : "",
  ].filter(Boolean);
  return lines.join("\n\n").slice(0, 5000);
}

export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const b = (await req.json().catch(() => null)) as { tutorId?: unknown; note?: unknown; email?: unknown; preview?: unknown } | null;
  const tutorId = typeof b?.tutorId === "string" ? b.tutorId : "";
  if (!UUID.test(tutorId)) return NextResponse.json({ error: "Choose a tutor." }, { status: 400 });
  const note = cleanText(b?.note, 1000);

  let report: TutorReport | null;
  let pdf: Uint8Array;
  try {
    report = await loadTutorReport(tutorId);
    if (!report) return NextResponse.json({ error: "Only approved tutors can get a performance report." }, { status: 400 });
    pdf = await renderTutorPdf({ report, note });
  } catch (e) {
    console.error("Tutor report build failed", e);
    return NextResponse.json({ error: "Could not build the report." }, { status: 500 });
  }
  const first = report.tutorName.split(" ")[0];
  const fileName = `DGG-Academy-performance-${first.replace(/[^a-z0-9]+/gi, "-")}-${new Date().toISOString().slice(0, 10)}.pdf`;

  if (b?.preview === "pdf") {
    return new NextResponse(Buffer.from(pdf), {
      headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${fileName}"`, "Cache-Control": "no-store" },
    });
  }

  // 1) Message with the PDF attached.
  const db = createAdminClient();
  const { data: thread, error } = await db
    .from("mail_threads")
    .insert({
      student_id: tutorId,
      created_by: guard.user.id,
      campaign_id: crypto.randomUUID(),
      kind: "notice",
      subject: "Your performance report: All time",
      student_unread: true,
      admin_unread: false,
      last_message_at: new Date().toISOString(),
    })
    .select("id")
    .single();
  if (error || !thread) {
    console.error("Tutor report thread failed", error?.message);
    return NextResponse.json({ error: "Could not send the message. Nothing was sent." }, { status: 500 });
  }
  const up = await db.storage
    .from(REPORT_BUCKET)
    .upload(reportPath(thread.id), Buffer.from(pdf), { contentType: "application/pdf", upsert: true });
  if (up.error) console.error("Tutor report PDF upload failed:", up.error.message);
  const { error: msgErr } = await db
    .from("mail_messages")
    .insert({ thread_id: thread.id, sender_id: guard.user.id, from_admin: true, body: summary(report, note, !up.error) });
  if (msgErr) {
    console.error("Tutor report message failed", msgErr.message);
    await db.storage.from(REPORT_BUCKET).remove([reportPath(thread.id)]);
    await db.from("mail_threads").delete().eq("id", thread.id);
    return NextResponse.json({ error: "Could not send the message. Nothing was sent." }, { status: 500 });
  }

  // 2) Email with the PDF attached.
  let emailed = false;
  const to = b?.email !== false ? deliverableEmail(report.email) : null;
  if (to && process.env.RESEND_API_KEY) {
    try {
      const avg = report.students.length ? Math.round(report.students.reduce((s, x) => s + x.pct, 0) / report.students.length) : 0;
      const { error: mailErr } = await new Resend(process.env.RESEND_API_KEY).emails.send({
        from: FROM,
        to: [to],
        subject: "Your DGG Academy performance report",
        html: emailLayout({
          heading: "Your performance report",
          intro:
            `Hi ${esc(first)},<br><br>` +
            (note ? `${esc(note).replace(/\n/g, "<br>")}<br><br>` : "") +
            "Your performance report is attached as a PDF: each of your students' progress, your 1-to-1 sessions, group study, peer prep and resources. It's also in Messages on your tutor dashboard.",
          rows: [
            ["Students", report.students.length],
            ["Average student progress", `${avg}%`],
            ["1-to-1 sessions done", report.sessions.completed],
            ["Group study sessions run", report.groupStudy.approved],
          ],
          button: { label: "Open Messages", href: `${siteUrl()}/dashboard/student/messages` },
          footer: "Sent by the DGG Academy team. Replies to this email are not monitored; reply from Messages instead.",
        }),
        attachments: [{ filename: fileName, content: Buffer.from(pdf) }],
      });
      if (mailErr) console.error("Tutor report email failed:", mailErr.message);
      else emailed = true;
    } catch (e) {
      console.error("Tutor report email failed:", e);
    }
  } else if (to) console.error("Tutor report email not sent: RESEND_API_KEY is not set.");

  await logAudit(guard.user.id, "tutor_report_sent", { type: "profile", id: tutorId }, {
    thread: thread.id, attached: !up.error, emailed, students: report.students.length,
  });
  return NextResponse.json({ ok: true, attached: !up.error, emailed });
}
