// POST /api/admin/safeguarding  { id, status?, notes?, actionsTaken? }
// Safeguarding leads only (admin + staff_permissions 'safeguarding_lead').
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";
import { isSafeguardingLead } from "@/lib/staff";
import { logAudit } from "@/lib/audit";
import type { Database } from "@/lib/database.types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  if (!(await isSafeguardingLead(guard.user.id))) {
    return NextResponse.json({ error: "Only the safeguarding lead can do this." }, { status: 403 });
  }
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const id = Number(b.id);
  if (!Number.isFinite(id)) return NextResponse.json({ error: "id is required" }, { status: 400 });

  const update: Database["public"]["Tables"]["safeguarding_concerns"]["Update"] = { updated_at: new Date().toISOString() };
  if (typeof b.status === "string") {
    if (!["open", "in_review", "closed"].includes(b.status)) return NextResponse.json({ error: "Bad status" }, { status: 400 });
    update.status = b.status;
  }
  if (typeof b.notes === "string") update.notes = b.notes.slice(0, 4000);
  if (typeof b.actionsTaken === "string") update.actions_taken = b.actionsTaken.slice(0, 4000);

  const { error } = await createAdminClient().from("safeguarding_concerns").update(update).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  // The audit trail records that the case changed, not what the notes say.
  await logAudit(guard.user.id, "concern.updated", { type: "safeguarding_concern", id }, {
    status: update.status,
    notes_changed: "notes" in update,
    actions_changed: "actions_taken" in update,
  });
  return NextResponse.json({ ok: true });
}
