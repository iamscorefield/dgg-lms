// GET /api/cron/study-nudges
// Runs every morning at 7am Lagos time (Vercel Cron, see vercel.json): the
// "start your course" and "let's get back on track" emails, and the Study
// Planner reminders. See src/lib/study-nudges.ts.
// Vercel sends "Authorization: Bearer $CRON_SECRET" when CRON_SECRET is set.
import { NextResponse } from "next/server";
import { runStudyNudges } from "@/lib/study-nudges";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const sent = await runStudyNudges();
  return NextResponse.json({ ok: true, sent });
}
