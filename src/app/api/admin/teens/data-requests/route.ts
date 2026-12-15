// POST /api/admin/teens/data-requests  { id, action, notes? }
//   action: in_progress | done | rejected | anonymise
//   anonymise: for a deletion request about a Teen Programme learner, removes
//   what identifies the child (see lib/teen-data.ts) and closes the request.
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";
import { anonymiseTeen } from "@/lib/teen-data";
import { logAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  const b = (await req.json().catch(() => ({}))) as { id?: unknown; action?: unknown; notes?: unknown };
  const id = Number(b.id);
  const action = typeof b.action === "string" ? b.action : "";
  if (!Number.isFinite(id) || !["in_progress", "done", "rejected", "anonymise"].includes(action)) {
    return NextResponse.json({ error: "id and a valid action are required" }, { status: 400 });
  }
  const db = createAdminClient();
  const { data: r } = await db.from("data_requests").select("id, subject_id, request_type, status").eq("id", id).maybeSingle();
  if (!r) return NextResponse.json({ error: "Request not found" }, { status: 404 });
  const notes = typeof b.notes === "string" && b.notes.trim() ? b.notes.trim().slice(0, 2000) : null;

  if (action === "anonymise") {
    if (r.request_type !== "deletion" || !r.subject_id) {
      return NextResponse.json({ error: "Only deletion requests can be anonymised" }, { status: 400 });
    }
    const { data: p } = await db.from("profiles").select("role").eq("id", r.subject_id).maybeSingle();
    if (p?.role !== "teen") {
      return NextResponse.json(
        { error: "Automatic anonymising is for Teen Programme learners. Handle adult accounts manually." },
        { status: 400 }
      );
    }
    try {
      await anonymiseTeen(r.subject_id);
    } catch (e) {
      return NextResponse.json({ error: (e as Error).message }, { status: 500 });
    }
  }

  const status = action === "anonymise" ? "done" : action;
  const { error } = await db
    .from("data_requests")
    .update({
      status,
      notes: notes ?? (action === "anonymise" ? "Learner anonymised." : undefined),
      processed_by: guard.user.id,
      processed_at: status === "done" || status === "rejected" ? new Date().toISOString() : null,
    })
    .eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await logAudit(guard.user.id, action === "anonymise" ? "teen.anonymised" : `data_request.${status}`, {
    type: "data_request",
    id,
  }, { subject_id: r.subject_id, request_type: r.request_type });
  return NextResponse.json({ ok: true });
}
