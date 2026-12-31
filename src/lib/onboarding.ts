// src/lib/onboarding.ts
// Team alerts for new sign-ups and free consultation calls, plus round-robin
// assignment between the onboarding team. Server only.
import "server-only";
import { Resend } from "resend";
import { createAdminClient } from "@/lib/supabase-admin";
import { DEFAULT_TEAM_EMAILS } from "@/lib/onboarding-config";

const FROM = "DGG Academy <no-reply@dglobalgrowthfield.com>";

export function teamEmails(): string[] {
  const fromEnv = (process.env.ONBOARDING_ALERT_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);
  return fromEnv.length ? fromEnv : DEFAULT_TEAM_EMAILS;
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://learning.dglobalgrowthfield.com").replace(/\/$/, "");
}

/** The PDF guide for each kind of user (files in public/guides). Sent with the approval email. */
const GUIDE_FILES = {
  student: "DGG-Academy-Student-Guide.pdf",
  tutor: "DGG-Academy-Tutor-Guide.pdf",
  parent: "DGG-Academy-Parent-Teen-Guide.pdf",
} as const;

export type GuideKind = keyof typeof GUIDE_FILES;

/** Email attachment for a guide. Resend fetches the file from the live site. */
export function guideAttachment(kind: GuideKind): { filename: string; path: string } {
  return { filename: GUIDE_FILES[kind], path: `${siteUrl()}/guides/${GUIDE_FILES[kind]}` };
}


export function esc(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Picks the next team member in turn, based on how many rows exist already. */
export async function nextAssignee(table: "consultation_requests" | "onboarding_followups"): Promise<string> {
  const team = teamEmails();
  const { count } = await createAdminClient().from(table).select("*", { count: "exact", head: true });
  return team[(count ?? 0) % team.length];
}

export async function sendEmail(opts: {
  to: string[];
  subject: string;
  html: string;
  replyTo?: string;
    attachments?: ({ filename: string; content: Buffer } | { filename: string; path: string })[];
}) {
  if (!process.env.RESEND_API_KEY) {
    console.error("Onboarding email not sent: RESEND_API_KEY is not set.");
    return;
  }
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: FROM,
    to: opts.to,
    subject: opts.subject,
    html: opts.html,
        ...(opts.replyTo ? { replyTo: opts.replyTo } : {}),
    ...(opts.attachments?.length ? { attachments: opts.attachments } : {}),
  });
  if (error) console.error("Onboarding email failed:", error.message);
}

/** Simple branded email layout with a details table and an optional button. */
export function emailLayout(opts: {
  heading: string;
  intro: string;
  rows?: [string, unknown][];
  button?: { label: string; href: string };
  footer?: string;
}): string {
  const rows = (opts.rows ?? [])
    .filter(([, v]) => v !== null && v !== undefined && String(v).trim() !== "")
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 12px;background:#f8f5fc;font-weight:700;color:#512d7c;width:38%;vertical-align:top;border-bottom:1px solid #eee">${esc(k)}</td><td style="padding:8px 12px;color:#1e293b;border-bottom:1px solid #eee;white-space:pre-wrap">${esc(v)}</td></tr>`
    )
    .join("");
  return `<!DOCTYPE html><html><body style="margin:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif">
  <div style="max-width:620px;margin:0 auto;padding:24px">
    <div style="background:#512d7c;color:#fff;padding:20px 24px;border-radius:16px 16px 0 0">
            <table role="presentation" style="border-collapse:collapse"><tr>
        <td style="padding:0 12px 0 0;vertical-align:middle"><img src="${siteUrl()}/images/logo-crest.png" width="44" height="44" alt="DGG Academy" style="display:block;border:0"></td>
        <td style="vertical-align:middle">
          <div style="font-size:12px;letter-spacing:2px;color:#f2b42c;font-weight:700">DGG ACADEMY</div>
          <div style="font-size:20px;font-weight:800;margin-top:4px;color:#fff">${esc(opts.heading)}</div>
        </td>
      </tr></table>
    </div>
    <div style="background:#fff;padding:20px 24px;border-radius:0 0 16px 16px">
      <p style="color:#334155;font-size:14px;line-height:1.6;margin:0 0 16px">${opts.intro}</p>
      ${rows ? `<table style="width:100%;border-collapse:collapse;font-size:13px">${rows}</table>` : ""}
      ${opts.button ? `<p style="margin:20px 0 0"><a href="${esc(opts.button.href)}" style="display:inline-block;background:#f2b42c;color:#1b102b;font-weight:800;text-decoration:none;padding:12px 20px;border-radius:10px">${esc(opts.button.label)}</a></p>` : ""}
      ${opts.footer ? `<p style="color:#94a3b8;font-size:12px;margin:20px 0 0">${opts.footer}</p>` : ""}
    </div>
  </div></body></html>`;
}

function waLink(phone: string | null | undefined) {
  const digits = String(phone ?? "").replace(/\D/g, "");
  if (!digits) return null;
  const intl = digits.startsWith("0") ? `234${digits.slice(1)}` : digits;
  return `https://wa.me/${intl}`;
}

type NewProfile = {
  id?: string;
  full_name?: string | null;
  email?: string | null;
  role?: string | null;
  whatsapp_number?: string | null;
  institution_name?: string | null;
  discipline?: string | null;
  education_level?: string | null;
  created_at?: string | null;
};

/** Called by the welcome webhook for every new profile. Never throws. */
export async function notifyNewSignup(record: NewProfile) {
  try {
    if (!record?.id || !record.email) return;
    const db = createAdminClient();

    let heardFrom: string | null = null;
    try {
      const { data } = await db.auth.admin.getUserById(record.id);
      const h = data?.user?.user_metadata?.heard_from;
      heardFrom = typeof h === "string" && h.trim() ? h.trim().slice(0, 100) : null;
    } catch {
      /* metadata is optional */
    }

    const assigned = await nextAssignee("onboarding_followups");
    await db
      .from("onboarding_followups")
      .upsert({ user_id: record.id, assigned_email: assigned, heard_from: heardFrom }, { onConflict: "user_id", ignoreDuplicates: true });

    const isTutor = record.role === "pending_tutor" || record.role === "tutor";
    const isParent = record.role === "parent";
    const kind = isTutor ? "Tutor" : isParent ? "Parent (Teen Programme)" : "Student";
    const wa = waLink(record.whatsapp_number);
    await sendEmail({
      to: teamEmails(),
      replyTo: record.email,
      subject: `New ${kind} sign-up${isParent ? "" : " (pending)"}: ${record.full_name || record.email}`,
      html: emailLayout({
        heading: isParent ? "New parent sign-up (Teen Programme)" : `New ${kind} sign-up waiting for review`,
        intro: isParent
          ? `A <strong>parent</strong> created a Teen Programme account. Their children appear in Admin → Teen Programme for approval.${wa ? ` <a href="${esc(wa)}">Chat on WhatsApp</a>.` : ""}`
          : `A new <strong>${kind.toLowerCase()}</strong> just created an account and is <strong>pending approval</strong>. Please reach out for their onboarding consultation and assessment.${wa ? ` <a href="${esc(wa)}">Chat on WhatsApp</a>.` : ""}`,
        rows: [
          ["Name", record.full_name],
          ["Email", record.email],
          ["Phone / WhatsApp", record.whatsapp_number],
          ["Signed up as", kind],
          ["Education level", record.education_level],
          ["Discipline", record.discipline],
          ["School / institution", record.institution_name],
          ["Heard about us from", heardFrom],
          ["Assigned to", assigned],
          ["Signed up", new Date(record.created_at || Date.now()).toLocaleString("en-NG", { timeZone: "Africa/Lagos" })],
        ],
        button: { label: "Open Onboarding Tracker", href: `${siteUrl()}/dashboard/admin/onboarding?tab=signups` },
        footer: "Sent to the DGG onboarding team. Approve the account from Admin → Students or Tutors after the assessment.",
      }),
    });
  } catch (err) {
    console.error("notifyNewSignup failed:", err);
  }
}
