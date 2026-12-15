// POST /api/safeguarding/report  { description, childId? }
// "Report a concern": any signed-in user (a teen, a parent, a tutor) can
// report something that worried them. Saved for the safeguarding team, who
// get an email alert. The alert holds no details of the concern; those stay
// in the database, where only authorised staff can read them.
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";
import { currentCaller, jsonError, ownedTeen } from "@/lib/family";
import { emailLayout, sendEmail, siteUrl } from "@/lib/onboarding";
import { safeguardingAlertEmails } from "@/lib/staff";
import { logAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const caller = await currentCaller();
  if (!caller) return jsonError("Please sign in to report a concern.", 401);

  const b = (await req.json().catch(() => ({}))) as { description?: unknown; childId?: unknown };
  const description = typeof b.description === "string" ? b.description.trim() : "";
  if (description.length < 5) return jsonError("Please tell us a little about what happened.");
  if (description.length > 4000) return jsonError("Please keep it under 4000 characters.");

  let teenId: string | null = null;
  if (caller.role === "teen") teenId = caller.id;
  else if (caller.role === "parent" && typeof b.childId === "string" && b.childId) {
    const teen = await ownedTeen(caller.id, b.childId);
    if (!teen) return jsonError("Child not found.", 404);
    teenId = teen.user_id;
  }

  const db = createAdminClient();
  // Light flood guard: at most 5 reports per person per hour.
  const { count } = await db
    .from("safeguarding_concerns")
    .select("id", { count: "exact", head: true })
    .eq("reporter_id", caller.id)
    .gte("created_at", new Date(Date.now() - 3600_000).toISOString());
  if ((count ?? 0) >= 5) return jsonError("We have your reports. Our team will be in touch.", 429);

  const { data, error } = await db
    .from("safeguarding_concerns")
    .insert({ reporter_id: caller.id, reporter_role: caller.role, teen_id: teenId, description })
    .select("id")
    .single();
  if (error) {
    console.error("safeguarding: insert failed", error.message);
    return jsonError("Could not send your report. Please try again, or email us.", 500);
  }

  try {
    await sendEmail({
      to: await safeguardingAlertEmails(),
      subject: `Safeguarding concern #${data.id} reported`,
      html: emailLayout({
        heading: "New safeguarding concern",
        intro:
          "A concern was reported on DGG Academy. Please review it today. Details are kept in the database, not in this email.",
        rows: [
          ["Reference", `#${data.id}`],
          ["Reported by (role)", caller.role ?? "unknown"],
          ["About a Teen Programme learner", teenId ? "Yes" : "No"],
        ],
        button: { label: "Open the safeguarding section", href: `${siteUrl()}/dashboard/admin/teens#safeguarding` },
      }),
    });
  } catch (e) {
    console.error("safeguarding: alert email failed", e);
  }

  await logAudit(caller.id, "concern.reported", { type: "safeguarding_concern", id: data.id }, { reporter_role: caller.role });
  return NextResponse.json({ ok: true, reference: data.id });
}
