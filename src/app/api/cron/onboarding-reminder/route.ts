// GET /api/cron/onboarding-reminder
// Runs every morning (Vercel Cron, see vercel.json) and emails the onboarding
// team a digest: today's consultation calls, call requests nobody has handled,
// and pending sign-ups not contacted after 24 hours.
// Vercel sends "Authorization: Bearer $CRON_SECRET" when CRON_SECRET is set.
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";
import { emailLayout, esc, sendEmail, siteUrl, teamEmails } from "@/lib/onboarding";

export const dynamic = "force-dynamic";

function lagosDate(offsetDays = 0) {
  const d = new Date(Date.now() + offsetDays * 86400000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(d);
}

function list(items: string[]) {
  return items.length
    ? `<ul style="padding-left:18px;margin:6px 0 14px;color:#1e293b;font-size:13px;line-height:1.7">${items.join("")}</ul>`
    : `<p style="color:#94a3b8;font-size:13px;margin:6px 0 14px">None 🎉</p>`;
}

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = createAdminClient();
  const today = lagosDate();
  const dayAgo = new Date(Date.now() - 24 * 3600 * 1000).toISOString();

  const [callsToday, unhandledCalls, pendingProfiles, followups] = await Promise.all([
    db
      .from("consultation_requests")
      .select("id, full_name, phone, call_method, preferred_time, interested_skill, assigned_email, status")
      .eq("preferred_date", today)
      .in("status", ["new", "contacted", "scheduled"])
      .order("preferred_time"),
    db
      .from("consultation_requests")
      .select("id, full_name, phone, preferred_date, preferred_time, assigned_email, created_at")
      .eq("status", "new")
      .lt("created_at", dayAgo)
      .order("created_at"),
    db
      .from("profiles")
      .select("id, full_name, email, whatsapp_number, role, created_at")
      .eq("status", "under_review")
      .lt("created_at", dayAgo)
      .order("created_at"),
    db.from("onboarding_followups").select("user_id, status, assigned_email"),
  ]);

  const fu = new Map((followups.data ?? []).map((f) => [f.user_id, f]));
  const stale = (pendingProfiles.data ?? []).filter((p) => (fu.get(p.id)?.status ?? "new") === "new");

  const todayItems = (callsToday.data ?? []).map(
    (c) =>
      `<li><strong>${esc(c.preferred_time)}</strong>: ${esc(c.full_name)} (${esc(c.phone)}), ${
        c.call_method === "google_meet" ? "Google Meet" : "WhatsApp call"
      }, ${esc(c.interested_skill)} · <em>${esc(c.assigned_email ?? "unassigned")}</em></li>`
  );
  const unhandledItems = (unhandledCalls.data ?? []).map(
    (c) =>
      `<li>${esc(c.full_name)} (${esc(c.phone)}) asked for ${esc(c.preferred_date)} ${esc(c.preferred_time)} · <em>${esc(
        c.assigned_email ?? "unassigned"
      )}</em></li>`
  );
  const staleItems = stale.map(
    (p) =>
      `<li>${esc(p.full_name)} (${esc(p.email)}${p.whatsapp_number ? `, ${esc(p.whatsapp_number)}` : ""}), ${
        p.role === "pending_tutor" ? "Tutor" : "Student"
      }, signed up ${esc(new Date(p.created_at ?? "").toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" }))} · <em>${esc(
        fu.get(p.id)?.assigned_email ?? "unassigned"
      )}</em></li>`
  );

  const total = todayItems.length + unhandledItems.length + staleItems.length;
  if (total === 0) return NextResponse.json({ sent: false, reason: "nothing to report" });

  await sendEmail({
    to: teamEmails(),
    subject: `☀️ Onboarding today: ${todayItems.length} call(s), ${unhandledItems.length + staleItems.length} waiting for contact`,
    html: emailLayout({
      heading: "Your onboarding to-do for today",
      intro:
        `<strong>📞 Consultation calls today (${todayItems.length})</strong>${list(todayItems)}` +
        `<strong>⏰ Call requests not handled yet, over 24h (${unhandledItems.length})</strong>${list(unhandledItems)}` +
        `<strong>🙋 Pending sign-ups not contacted, over 24h (${staleItems.length})</strong>${list(staleItems)}`,
      button: { label: "Open Onboarding Tracker", href: `${siteUrl()}/dashboard/admin/onboarding` },
      footer: "Update each person's status in the tracker so they drop off this reminder.",
    }),
  });

  return NextResponse.json({ sent: true, total });
}
