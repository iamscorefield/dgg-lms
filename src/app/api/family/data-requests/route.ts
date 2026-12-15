// POST /api/family/data-requests  { childId?: string, type: "download" | "deletion" }
// A parent asks for a copy of their own or a child's data, or its deletion.
// Our team handles it from the admin area (Phase 3) within the legal time limit.
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";
import { jsonError, ownedTeen, requireUnlockedParent } from "@/lib/family";
import { logAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const guard = await requireUnlockedParent();
  if (!guard.ok) return guard.response;
  const b = (await req.json().catch(() => ({}))) as { childId?: unknown; type?: unknown };
  if (b.type !== "download" && b.type !== "deletion") return jsonError("Choose download or deletion.");

  let subjectId = guard.caller.id;
  if (typeof b.childId === "string" && b.childId) {
    const teen = await ownedTeen(guard.caller.id, b.childId);
    if (!teen) return jsonError("Child not found.", 404);
    subjectId = teen.user_id;
  }

  const db = createAdminClient();
  const { data: open } = await db
    .from("data_requests")
    .select("id")
    .eq("requested_by", guard.caller.id)
    .eq("subject_id", subjectId)
    .eq("request_type", b.type)
    .in("status", ["open", "in_progress"])
    .maybeSingle();
  if (open) return NextResponse.json({ ok: true, alreadyOpen: true });

  const { error } = await db.from("data_requests").insert({
    requested_by: guard.caller.id,
    subject_id: subjectId,
    request_type: b.type,
  });
  if (error) return jsonError("Could not send the request.", 500);
  await logAudit(guard.caller.id, "data_request.opened", { type: "profile", id: subjectId }, { request_type: b.type });
  return NextResponse.json({ ok: true });
}
