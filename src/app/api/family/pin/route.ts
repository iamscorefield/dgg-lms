// POST /api/family/pin — the parent's own 4-digit PIN (opens "My Children").
//   { action: "set", pin, currentPin? }   first time, or change (needs currentPin)
//   { action: "reset", pin, password }    forgot PIN: prove it with the password
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase-admin";
import {
  PIN_RESET,
  afterFailedAttempt,
  hashPin,
  isValidPin,
  jsonError,
  lockState,
  requireParent,
  setFamilyCookie,
  setParentUnlocked,
  verifyPinHash,
} from "@/lib/family";

export const dynamic = "force-dynamic";

async function passwordIsRight(email: string, password: string): Promise<boolean> {
  // Throwaway client: checks the password without touching the browser session.
  const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error || !data.session) return false;
  await client.auth.signOut({ scope: "local" });
  return true;
}

export async function POST(req: Request) {
  const guard = await requireParent();
  if (!guard.ok) return guard.response;
  const parentId = guard.caller.id;

  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  if (!isValidPin(b.pin)) return jsonError("Your PIN must be exactly 4 digits.");

  const db = createAdminClient();
  const { data: settings } = await db
    .from("parent_settings")
    .select("pin_hash, pin_failed_attempts, pin_locked_until")
    .eq("user_id", parentId)
    .maybeSingle();

  if (b.action === "reset") {
    if (typeof b.password !== "string" || !guard.caller.email) return jsonError("Please enter your password.");
    if (!(await passwordIsRight(guard.caller.email, b.password))) {
      return jsonError("That password is not right.", 401);
    }
  } else if (settings?.pin_hash) {
    const lock = lockState(settings.pin_locked_until);
    if (lock.locked) return jsonError(`Too many wrong tries. Try again in ${lock.minutesLeft} min.`, 429);
    if (!isValidPin(b.currentPin) || !verifyPinHash(b.currentPin, settings.pin_hash)) {
      await db.from("parent_settings").update(afterFailedAttempt(settings.pin_failed_attempts)).eq("user_id", parentId);
      return jsonError("Your current PIN is not right.", 401);
    }
  }

  const { error } = await db
    .from("parent_settings")
    .upsert({ user_id: parentId, pin_hash: hashPin(b.pin), ...PIN_RESET, updated_at: new Date().toISOString() });
  if (error) {
    console.error("family: set parent pin failed", error.message);
    return jsonError("Could not save your PIN.", 500);
  }
  await setFamilyCookie(parentId);
  await setParentUnlocked(parentId);
  return NextResponse.json({ ok: true });
}
