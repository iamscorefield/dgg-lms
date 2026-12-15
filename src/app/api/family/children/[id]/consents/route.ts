// POST /api/family/children/:id/consents  { type, granted }
// Parent gives or withdraws an optional consent (recording, publicity).
// Every change is a new row, so the full history is kept.
// Learning and live-class consent can't be withdrawn on their own: without
// them the child can't take part, so the parent removes the child instead.
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";
import { POLICIES } from "@/lib/policies";
import { jsonError, ownedTeen, requireUnlockedParent } from "@/lib/family";
import { logAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

const OPTIONAL = ["recording", "publicity"];

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const guard = await requireUnlockedParent();
  if (!guard.ok) return guard.response;
  const { id } = await ctx.params;
  const teen = await ownedTeen(guard.caller.id, id);
  if (!teen) return jsonError("Child not found.", 404);

  const b = (await req.json().catch(() => ({}))) as { type?: unknown; granted?: unknown };
  if (typeof b.type !== "string" || !OPTIONAL.includes(b.type) || typeof b.granted !== "boolean") {
    return jsonError("Only recording and publicity consent can be changed here.");
  }

  const { error } = await createAdminClient().from("teen_consents").insert({
    teen_id: id,
    parent_id: guard.caller.id,
    consent_type: b.type,
    granted: b.granted,
    policy_version: POLICIES.safeguarding.version,
  });
  if (error) {
    console.error("family: consent insert failed", error.message);
    return jsonError("Could not save the change.", 500);
  }
  await logAudit(guard.caller.id, "consent.changed", { type: "teen", id }, { consent: b.type, granted: b.granted });
  return NextResponse.json({ ok: true });
}
