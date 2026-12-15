// POST /api/family/children/:id/pin  { pin }
// Parent sets a new 4-digit PIN for their child (also clears any lockout).
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";
import { PIN_RESET, hashPin, isValidPin, jsonError, ownedTeen, requireUnlockedParent } from "@/lib/family";
import { logAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const guard = await requireUnlockedParent();
  if (!guard.ok) return guard.response;
  const { id } = await ctx.params;
  const teen = await ownedTeen(guard.caller.id, id);
  if (!teen) return jsonError("Child not found.", 404);

  const b = (await req.json().catch(() => ({}))) as { pin?: unknown };
  if (!isValidPin(b.pin)) return jsonError("The PIN must be exactly 4 digits.");

  const { error } = await createAdminClient()
    .from("teen_profiles")
    .update({ pin_hash: hashPin(b.pin), ...PIN_RESET })
    .eq("user_id", id);
  if (error) return jsonError("Could not save the PIN.", 500);
  await logAudit(guard.caller.id, "child.pin_reset", { type: "teen", id });
  return NextResponse.json({ ok: true });
}
