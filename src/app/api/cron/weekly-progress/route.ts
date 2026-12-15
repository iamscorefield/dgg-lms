// GET /api/cron/weekly-progress — Mondays (Vercel Cron, see vercel.json).
// Emails each parent who turned on "weekly progress email" a short summary
// per child: course progress, classes this week, new certificates.
// Children are named by first name only. No lesson content or chat.
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";
import { emailLayout, sendEmail, siteUrl } from "@/lib/onboarding";
import { loadMyCourseProgress } from "@/lib/course-progress";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = createAdminClient();
  const { data: optedIn } = await db.from("parent_settings").select("user_id").eq("weekly_progress_email", true);
  const now = new Date();
  const weekAhead = new Date(now.getTime() + 7 * 86400000).toISOString();
  const weekAgo = new Date(now.getTime() - 7 * 86400000).toISOString().slice(0, 10);
  let sent = 0;

  for (const { user_id: parentId } of optedIn ?? []) {
    try {
      const [{ data: parent }, { data: kids }] = await Promise.all([
        db.from("profiles").select("full_name, email, role").eq("id", parentId).maybeSingle(),
        db.from("teen_profiles").select("user_id, first_name, status").eq("parent_id", parentId).in("status", ["active", "pending"]),
      ]);
      if (parent?.role !== "parent" || !parent.email || !kids?.length) continue;

      const rows: [string, string][] = [];
      for (const k of kids) {
        if (k.status === "pending") {
          rows.push([k.first_name, "Waiting for approval by our team."]);
          continue;
        }
        const [progress, { count: classes }, { count: certs }] = await Promise.all([
          loadMyCourseProgress(db, k.user_id, "teen").catch(() => []),
          db
            .from("one_on_one_sessions")
            .select("id", { count: "exact", head: true })
            .eq("student_id", k.user_id)
            .gte("scheduled_at", now.toISOString())
            .lte("scheduled_at", weekAhead),
          db.from("certifications").select("id", { count: "exact", head: true }).eq("user_id", k.user_id).gte("completion_date", weekAgo),
        ]);
        const courses = progress.filter((p) => p.enrolled);
        const lines = courses.length
          ? courses.map((c) => `${c.title}: ${c.pct}% (${c.doneModules}/${c.totalModules} modules)`)
          : ["Not enrolled in a course yet."];
        lines.push(`Classes in the next 7 days: ${classes ?? 0}`);
        if (certs) lines.push(`New certificates this week: ${certs}`);
        rows.push([k.first_name, lines.join("\n")]);
      }

      await sendEmail({
        to: [parent.email],
        subject: "Your weekly Teen Programme update",
        html: emailLayout({
          heading: "Weekly progress",
          intro: `Hello ${(parent.full_name ?? "").split(" ")[0] || "there"}, here is how your ${kids.length > 1 ? "children are" : "child is"} getting on this week.`,
          rows,
          button: { label: "Open My Children", href: `${siteUrl()}/family` },
          footer: "You get this because you turned on weekly progress emails. Turn them off any time in My Children → My settings.",
        }),
      });
      sent++;
    } catch (e) {
      console.error("weekly-progress: parent failed", parentId.slice(0, 8), e);
    }
  }

  return NextResponse.json({ ok: true, sent });
}
