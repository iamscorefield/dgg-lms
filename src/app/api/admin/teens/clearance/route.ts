// POST /api/admin/teens/clearance
//   { tutorId, cleared, checkType?, checkedOn?, expiresOn?, notes? }
// Records a tutor's safeguarding check. Only cleared, unexpired tutors can be
// assigned to Teen Programme learners or join a teen class channel.
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";
import { logAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

const isDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const text = (v: unknown, max: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);

export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  if (typeof b.tutorId !== "string" || typeof b.cleared !== "boolean") {
    return NextResponse.json({ error: "tutorId and cleared are required" }, { status: 400 });
  }
  const db = createAdminClient();
  const { data: tutor } = await db.from("profiles").select("role").eq("id", b.tutorId).maybeSingle();
  if (tutor?.role !== "tutor") return NextResponse.json({ error: "Not a tutor" }, { status: 404 });
  if (b.cleared && !isDate(b.checkedOn)) {
    return NextResponse.json({ error: "Enter the date the check was done." }, { status: 400 });
  }

  const row = {
    tutor_id: b.tutorId,
    cleared: b.cleared,
    check_type: text(b.checkType, 120),
    checked_on: isDate(b.checkedOn) ? b.checkedOn : null,
    expires_on: isDate(b.expiresOn) ? b.expiresOn : null,
    notes: text(b.notes, 1000),
    updated_by: guard.user.id,
    updated_at: new Date().toISOString(),
  };
  const { error } = await db.from("tutor_safeguarding").upsert(row);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await logAudit(guard.user.id, b.cleared ? "tutor.cleared" : "tutor.clearance_removed", { type: "tutor", id: b.tutorId }, {
    check_type: row.check_type,
    checked_on: row.checked_on,
    expires_on: row.expires_on,
  });
  return NextResponse.json({ ok: true });
}
