// POST /api/family/settings  { weeklyProgressEmail?: boolean, phone?: string }
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";
import { jsonError, requireUnlockedParent } from "@/lib/family";
import type { Database } from "@/lib/database.types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const guard = await requireUnlockedParent();
  if (!guard.ok) return guard.response;
  const b = (await req.json().catch(() => ({}))) as { weeklyProgressEmail?: unknown; phone?: unknown };

  const update: Database["public"]["Tables"]["parent_settings"]["Update"] = {};
  if (typeof b.weeklyProgressEmail === "boolean") update.weekly_progress_email = b.weeklyProgressEmail;
  if (typeof b.phone === "string") {
    const phone = b.phone.trim();
    if (!/^\+?[0-9 ()-]{7,20}$/.test(phone)) return jsonError("Please enter a valid phone number.");
    update.phone = phone;
    update.phone_verified_at = null; // a new number is unverified
  }
  if (Object.keys(update).length === 0) return jsonError("Nothing to update.");

  const { error } = await createAdminClient()
    .from("parent_settings")
    .upsert({ user_id: guard.caller.id, ...update, updated_at: new Date().toISOString() });
  if (error) return jsonError("Could not save your settings.", 500);
  return NextResponse.json({ ok: true });
}
