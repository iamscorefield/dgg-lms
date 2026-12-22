// src/app/api/notify/terms-signed/route.ts
// Emails the team when a pending student or tutor signs the Terms on their
// pending-approval page, so admins know the account is ready to approve.
// The caller can only report on themselves, and only a fresh signature
// (last 10 minutes) sends an email, so repeated calls can't be used to spam.
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";
import { emailLayout, sendEmail, siteUrl, teamEmails } from "@/lib/onboarding";

const FRESH_MS = 10 * 60 * 1000;

export async function POST() {
  const guard = await requireUser();
  if (!guard.ok) return guard.response;

  const { data: p } = await createAdminClient()
    .from("profiles")
    .select("full_name, email, role, status, terms_accepted_at")
    .eq("id", guard.user.id)
    .maybeSingle();

  const signedAt = p?.terms_accepted_at ? new Date(p.terms_accepted_at).getTime() : 0;
  if (!p || !signedAt || Date.now() - signedAt > FRESH_MS) {
    return NextResponse.json({ ok: true, sent: false });
  }

  const isTutor = p.role === "pending_tutor" || p.role === "tutor";
  const kind = isTutor ? "Tutor" : "Student";
  await sendEmail({
    to: teamEmails(),
    subject: `Terms signed, ready for approval: ${p.full_name || p.email} (${kind})`,
    html: emailLayout({
      heading: `${kind} signed the Terms`,
      intro: `This ${kind.toLowerCase()} has read and agreed to the Terms on their pending page. Their account can now be reviewed and approved.`,
      rows: [
        ["Name", p.full_name],
        ["Email", p.email],
        ["Account", kind],
        ["Status", String(p.status ?? "").replace("_", " ")],
        ["Signed at", new Date(signedAt).toLocaleString("en-NG", { timeZone: "Africa/Lagos" })],
      ],
      button: {
        label: isTutor ? "Open Manage Tutors" : "Open Manage Students",
        href: `${siteUrl()}/dashboard/admin/${isTutor ? "tutors" : "students"}`,
      },
    }),
  });

  return NextResponse.json({ ok: true, sent: true });
}
