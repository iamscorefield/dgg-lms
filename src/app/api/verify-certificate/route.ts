// GET /api/verify-certificate?q=<certificate id or email>
// Public certificate lookup for /resources/certificate-verification.
// Runs server-side so private tables stay behind RLS, the visitor's input is
// never spliced into a PostgREST filter string, and only certificate fields
// are returned.
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

/** "jane.doe@gmail.com" -> "j***@gmail.com" (enough for an employer to match, not to harvest). */
function maskEmail(email: string | null | undefined): string {
  if (!email || !email.includes("@")) return "";
  const [local, domain] = email.split("@");
  return `${local.slice(0, 1)}***@${domain}`;
}

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") || "").trim();
  if (!q || q.length > 200) {
    return NextResponse.json({ status: "not_found" });
  }

  const db = createAdminClient();
  const isEmail = q.includes("@");

  // PATH A: LMS-issued certification (by certificate id, or by owner email)
  let ownerId: string | null = null;
  if (isEmail) {
    const { data: owner } = await db
      .from("profiles")
      .select("id")
            // Exact match only: escape LIKE wildcards so "%" or "_" can't match other people.
      .ilike("email", q.replace(/[\\%_]/g, (c) => `\\${c}`))
      .maybeSingle();
    ownerId = owner?.id ?? null;
  }

  const certQuery = db
    .from("certifications")
    .select(
      "id, user_id, track_name, start_date, completion_date, average_assessment_score, capstone_project_name, capstone_project_url, verification_status"
    )
    .limit(1);

  const { data: certRows } = ownerId
    ? await certQuery.eq("user_id", ownerId)
    : isEmail
      ? { data: [] }
      : await certQuery.eq("id", q);

  const cert = certRows?.[0];
  if (cert) {
    const { data: holder } = cert.user_id
      ? await db
          .from("profiles")
          .select("full_name, email")
          .eq("id", cert.user_id)
          .maybeSingle()
      : { data: null };

    return NextResponse.json({
      status: "certified",
      source: "lms",
      certification: { ...cert, user_id: undefined },
      holder: { full_name: holder?.full_name ?? null, email: maskEmail(holder?.email) },
    });
  }

  // PATH B: Admin-issued ledger certificate (by id only)
  if (!isEmail) {
    const { data: ledger } = await db
      .from("admin_ledgers")
      .select(
        "id, full_name, track_name, course_scope, completion_date, verification_status, average_score, attendance_rate, weekly_breakdown, discipline_comment, teamwork_comment, host_comment, ceo_comment"
      )
      .eq("id", q)
      .maybeSingle();

    if (ledger) {
      return NextResponse.json({ status: "certified", source: "admin", ledger });
    }
  }

    // No certificate. Never say whether an email has an account (privacy).


  return NextResponse.json({ status: "not_found" });
}
