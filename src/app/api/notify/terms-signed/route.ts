// src/app/api/notify/terms-signed/route.ts
// Emails the team when a pending student or tutor signs the Terms on their
// pending-approval page, so admins know the account is ready to approve.
// The caller can only report on themselves, and only a fresh signature
// (last 10 minutes) sends an email, so repeated calls can't be used to spam.
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";
import { emailLayout, sendEmail, siteUrl, teamEmails } from "@/lib/onboarding";
import { slotLabel, whatsappLink } from "@/lib/assessment";

const FRESH_MS = 10 * 60 * 1000;

export async function POST() {
  const guard = await requireUser();
  if (!guard.ok) return guard.response;

  const { data: p } = await createAdminClient()
    .from("profiles")
    .select("full_name, email, role, status, phone, whatsapp_number, terms_accepted_at")
    .eq("id", guard.user.id)
    .maybeSingle();

  const signedAt = p?.terms_accepted_at ? new Date(p.terms_accepted_at).getTime() : 0;
  if (!p || !signedAt || Date.now() - signedAt > FRESH_MS) {
    return NextResponse.json({ ok: true, sent: false });
  }

    const isTutor = p.role === "pending_tutor" || p.role === "tutor";
  const kind = isTutor ? "Tutor" : "Student";
  const { data: booking } = await createAdminClient()
    .from("assessment_bookings")
    .select("slot_start, phone")
    .eq("user_id", guard.user.id)
    .maybeSingle();
  const phone = booking?.phone || p.phone || p.whatsapp_number || null;
  const call = booking ? slotLabel(new Date(booking.slot_start).toISOString()) : "Not booked yet";
  const wa = whatsappLink(phone, `Hi ${(p.full_name || "").split(" ")[0] || "there"}, this is DGG Academy about your assessment call.`);
  await sendEmail({
    to: teamEmails(),
    subject: `Terms signed, ready for approval: ${p.full_name || p.email} (${kind})`,
    html: emailLayout({
      heading: `${kind} signed the Terms`,
            intro: `Consent ticked: this ${kind.toLowerCase()} has read and agreed to the Terms on their pending page and is ready for approval${booking ? " after their assessment call" : ""}.`,
      rows: [
        ["Name", p.full_name],
        ["Email", p.email],
        ["Account", kind],
                ["Phone / WhatsApp", phone],
        ["Assessment call", call],
        ["Status", String(p.status ?? "").replace("_", " ")],
        ["Signed at", new Date(signedAt).toLocaleString("en-NG", { timeZone: "Africa/Lagos" })],
      ],
            button: wa
        ? { label: "Message on WhatsApp", href: wa }
        : {
            label: isTutor ? "Open Manage Tutors" : "Open Manage Students",
            href: `${siteUrl()}/dashboard/admin/${isTutor ? "tutors" : "students"}?q=${encodeURIComponent(p.email || p.full_name || "")}`,
          },
    }),
  });

  return NextResponse.json({ ok: true, sent: true });
}
