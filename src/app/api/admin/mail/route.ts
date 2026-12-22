// src/app/api/admin/mail/route.ts — admin sends a notice / reminder / warning.
// POST { audience: { type, ids? }, kind, subject, body, email, preview? }
// preview: true returns the recipient count without sending.
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-guards";
import { logAudit } from "@/lib/audit";
import {
  AUDIENCES, MAIL_KINDS, MAX_RECIPIENTS, cleanText, resolveAudience, sendCampaign,
  type AudienceType, type MailKind,
} from "@/lib/mail";

export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const b = (await req.json().catch(() => null)) as {
    audience?: { type?: string; ids?: unknown };
    kind?: string; subject?: unknown; body?: unknown; email?: unknown; preview?: unknown;
  } | null;

  const type = b?.audience?.type as AudienceType;
  if (!type || !(type in AUDIENCES)) return NextResponse.json({ error: "Choose who to send to." }, { status: 400 });
  const ids = Array.isArray(b?.audience?.ids)
    ? (b.audience.ids as unknown[]).filter((x): x is string => typeof x === "string")
    : [];

  let recipients;
  try {
    recipients = await resolveAudience(type, ids);
  } catch {
    return NextResponse.json({ error: "Could not load the students." }, { status: 500 });
  }
  if (recipients.length > MAX_RECIPIENTS) {
    return NextResponse.json({ error: `That is more than ${MAX_RECIPIENTS} students. Narrow it down.` }, { status: 400 });
  }
  if (b?.preview === true) return NextResponse.json({ ok: true, count: recipients.length });
  if (!recipients.length) return NextResponse.json({ error: "No students match this group." }, { status: 400 });

  const kind = (MAIL_KINDS as readonly string[]).includes(String(b?.kind)) ? (b!.kind as MailKind) : "notice";
  const subject = cleanText(b?.subject, 150);
  const body = cleanText(b?.body, 5000);
  if (!subject || !body) return NextResponse.json({ error: "Add a subject and a message." }, { status: 400 });

  try {
    const res = await sendCampaign({ adminId: guard.user.id, kind, subject, body, recipients, email: b?.email !== false });
    await logAudit(guard.user.id, "mail_sent", { type: "mail_campaign", id: res.campaignId }, {
      audience: type, kind, subject, recipients: res.threads, emailed: res.emailed,
    });
    return NextResponse.json({ ok: true, ...res });
  } catch (e) {
    console.error("Admin mail send failed", e);
    return NextResponse.json({ error: "Could not send the message. Nothing was sent." }, { status: 500 });
  }
}
