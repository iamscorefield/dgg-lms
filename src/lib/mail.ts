// src/lib/mail.ts — Admin mail (notices, reminders, warnings) to students.
// Server only. Writes use the service role; callers must check who is asking first.
import "server-only";
import { Resend } from "resend";
import { createAdminClient } from "@/lib/supabase-admin";
import { emailLayout, esc, sendEmail, siteUrl, teamEmails } from "@/lib/onboarding";

export const MAIL_KINDS = ["notice", "reminder", "warning"] as const;
export type MailKind = (typeof MAIL_KINDS)[number];

export const AUDIENCES = {
  ids: "Chosen students",
  free_only: "Active students with no paid course yet",
  not_approved: "Students waiting for approval",
  all_active: "All active students",
} as const;
export type AudienceType = keyof typeof AUDIENCES;

export const MAX_RECIPIENTS = 500;
const FROM = "DGG Academy <no-reply@dglobalgrowthfield.com>";
const KIND_LABEL: Record<MailKind, string> = { notice: "Notice", reminder: "Reminder", warning: "Warning" };

type Recipient = { id: string; email: string | null; full_name: string | null };

/** Teen logins use a placeholder address (reserved .invalid domain): never email it. */
export const deliverableEmail = (e: string | null | undefined) => (e && !/\.invalid$/i.test(e.trim()) ? e : null);

/** Students for an audience. Only role=student accounts can receive admin mail. */
export async function resolveAudience(type: AudienceType, ids: string[] = []): Promise<Recipient[]> {
  const db = createAdminClient();
  let q = db.from("profiles").select("id, email, full_name").eq("role", "student");
  if (type === "ids") {
    if (!ids.length) return [];
    q = q.in("id", ids.slice(0, MAX_RECIPIENTS));
  } else if (type === "free_only") {
    q = q.eq("status", "active").or("paid_enrollment_count.is.null,paid_enrollment_count.eq.0");
  } else if (type === "not_approved") {
    q = q.eq("status", "under_review");
  } else {
    q = q.eq("status", "active");
  }
  const { data, error } = await q.limit(MAX_RECIPIENTS + 1);
  if (error) throw new Error(error.message);
  return data ?? [];
}

function studentEmailHtml(kind: MailKind, subject: string, body: string, name: string | null) {
  return emailLayout({
    heading: `${KIND_LABEL[kind]}: ${subject}`,
    intro: `Hi ${esc(name?.split(" ")[0] || "there")},<br><br>${esc(body).replace(/\n/g, "<br>")}`,
    button: { label: "Read and reply in your dashboard", href: `${siteUrl()}/dashboard/student/messages` },
    footer: "You can reply from your DGG Academy dashboard (Messages). Replies to this email are not monitored.",
  });
}

/** Emails each student a copy (Resend batch, 100 per call). Never throws. */
async function emailStudents(kind: MailKind, subject: string, body: string, people: Recipient[]) {
  if (!process.env.RESEND_API_KEY) {
    console.error("Admin mail email not sent: RESEND_API_KEY is not set.");
    return 0;
  }
  const resend = new Resend(process.env.RESEND_API_KEY);
    const withEmail = people.filter((p) => deliverableEmail(p.email));
  let sent = 0;
  for (let i = 0; i < withEmail.length; i += 100) {
    const chunk = withEmail.slice(i, i + 100);
    try {
      const { error } = await resend.batch.send(
        chunk.map((p) => ({
          from: FROM,
          to: [p.email as string],
          subject: `${KIND_LABEL[kind]}: ${subject}`,
          html: studentEmailHtml(kind, subject, body, p.full_name),
        }))
      );
      if (error) console.error("Admin mail batch failed:", error.message);
      else sent += chunk.length;
    } catch (e) {
      console.error("Admin mail batch failed:", e);
    }
  }
  return sent;
}

export async function sendCampaign(opts: {
  adminId: string;
  kind: MailKind;
  subject: string;
  body: string;
  recipients: Recipient[];
  email: boolean;
}) {
  const db = createAdminClient();
  const campaignId = crypto.randomUUID();
  const now = new Date().toISOString();

  const { data: threads, error } = await db
    .from("mail_threads")
    .insert(
      opts.recipients.map((r) => ({
        student_id: r.id,
        created_by: opts.adminId,
        campaign_id: campaignId,
        kind: opts.kind,
        subject: opts.subject,
        student_unread: true,
        admin_unread: false,
        last_message_at: now,
      }))
    )
    .select("id");
  if (error) throw new Error(error.message);

  const { error: msgErr } = await db.from("mail_messages").insert(
    (threads ?? []).map((t) => ({ thread_id: t.id, sender_id: opts.adminId, from_admin: true, body: opts.body }))
  );
  if (msgErr) {
    // Don't leave empty threads behind.
    await db.from("mail_threads").delete().eq("campaign_id", campaignId);
    throw new Error(msgErr.message);
  }

  const emailed = opts.email ? await emailStudents(opts.kind, opts.subject, opts.body, opts.recipients) : 0;
  return { campaignId, threads: threads?.length ?? 0, emailed };
}

/** Adds a message to a thread and flips the unread flags. */
export async function addMessage(threadId: number, senderId: string, fromAdmin: boolean, body: string) {
  const db = createAdminClient();
  const { error } = await db
    .from("mail_messages")
    .insert({ thread_id: threadId, sender_id: senderId, from_admin: fromAdmin, body });
  if (error) throw new Error(error.message);
  await db
    .from("mail_threads")
    .update({
      last_message_at: new Date().toISOString(),
      ...(fromAdmin ? { student_unread: true, admin_unread: false } : { admin_unread: true, student_unread: false }),
    })
    .eq("id", threadId);
}

export type ReplyError = { error: string; status: number };

/** A student answers one of their own threads. Null when sent. */
export async function replyAsStudent(userId: string, threadId: number, text: unknown): Promise<ReplyError | null> {
  const db = createAdminClient();
  const { data: thread } = await db.from("mail_threads").select("id, subject, student_id").eq("id", threadId).maybeSingle();
  if (!thread || thread.student_id !== userId) return { error: "Message not found.", status: 404 };

  const body = cleanText(text, 5000);
  if (!body) return { error: "Write a reply first.", status: 400 };

  // Simple flood guard: at most 10 replies per thread per hour.
  const { count } = await db
    .from("mail_messages")
    .select("id", { count: "exact", head: true })
    .eq("thread_id", threadId)
    .eq("from_admin", false)
    .gte("created_at", new Date(Date.now() - 60 * 60 * 1000).toISOString());
  if ((count ?? 0) >= 10) return { error: "Too many replies in a short time. Please wait a bit.", status: 429 };

  try {
    await addMessage(threadId, userId, false, body);
  } catch {
    return { error: "Could not send your reply.", status: 500 };
  }
  const { data: me } = await db.from("profiles").select("id, email, full_name").eq("id", userId).maybeSingle();
  if (me) await emailTeamReply(me, thread.subject, body);
  return null;
}

/** Admin answers a thread. Callers must check the admin role first. Null when sent. */
export async function replyAsAdmin(adminId: string, threadId: number, text: unknown, email = true): Promise<ReplyError | null> {
  const db = createAdminClient();
  const { data: thread } = await db.from("mail_threads").select("id, kind, subject, student_id").eq("id", threadId).maybeSingle();
  if (!thread) return { error: "Message not found.", status: 404 };

  const body = cleanText(text, 5000);
  if (!body) return { error: "Write a reply first.", status: 400 };
  try {
    await addMessage(threadId, adminId, true, body);
  } catch {
    return { error: "Could not send the reply.", status: 500 };
  }
  if (email) {
    const { data: student } = await db.from("profiles").select("id, email, full_name").eq("id", thread.student_id).maybeSingle();
    if (student) await emailStudentReply(student, thread.kind as MailKind, thread.subject, body);
  }
  return null;
}

/** Tells a student about an admin reply. Never throws. */
export async function emailStudentReply(student: Recipient, kind: MailKind, subject: string, body: string) {
    const to = deliverableEmail(student.email);
  if (!to) return;
  await sendEmail({
    to: [to],
    subject: `Re: ${subject}`,
    html: studentEmailHtml(kind, `Re: ${subject}`, body, student.full_name),
  });
}

/** Tells the admin team a student replied. Never throws. */
export async function emailTeamReply(student: Recipient, subject: string, body: string) {
  await sendEmail({
    to: teamEmails(),
        replyTo: deliverableEmail(student.email) ?? undefined,
    subject: `Reply from ${student.full_name || deliverableEmail(student.email) || "a learner"}: ${subject}`,
    html: emailLayout({
      heading: "A student replied to your message",
            intro: `<strong>${esc(student.full_name || deliverableEmail(student.email) || "A learner")}</strong> replied to "${esc(subject)}":<br><br>${esc(body.slice(0, 2000)).replace(/\n/g, "<br>")}`,
      button: { label: "Open Admin Messages", href: `${siteUrl()}/dashboard/admin/messages` },
    }),
  });
}

export function cleanText(v: unknown, max: number): string {
  return typeof v === "string" ? v.replace(/\r\n/g, "\n").trim().slice(0, max) : "";
}
