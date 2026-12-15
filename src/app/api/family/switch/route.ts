// POST /api/family/switch  { target: "parent" | <child id>, pin }
// The "Who's learning?" picker. Works on a device where the parent has signed
// in before (signed family cookie), whoever is signed in right now.
//   child card  -> child's PIN  -> signed in as the child
//   parent card -> parent's PIN -> signed in as the parent, My Children unlocked
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";
import {
  PIN_RESET,
  afterFailedAttempt,
  currentCaller,
  familyParentId,
  isValidPin,
  jsonError,
  lockState,
  setFamilyCookie,
  setParentUnlocked,
  signInAs,
  verifyPinHash,
} from "@/lib/family";
import { logAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const caller = await currentCaller();
  const parentId = caller?.role === "parent" ? caller.id : await familyParentId();
  if (!parentId) return jsonError("Please sign in as the parent first.", 401);

  const b = (await req.json().catch(() => ({}))) as { target?: unknown; pin?: unknown };
  if (!isValidPin(b.pin)) return jsonError("Enter the 4-digit PIN.");
  if (typeof b.target !== "string") return jsonError("Choose a profile.");
  const db = createAdminClient();

  if (b.target === "parent") {
    const { data: s } = await db
      .from("parent_settings")
      .select("pin_hash, pin_failed_attempts, pin_locked_until")
      .eq("user_id", parentId)
      .maybeSingle();
    if (!s?.pin_hash) return jsonError("No parent PIN yet. Sign in with your password to create one.", 400);
    const lock = lockState(s.pin_locked_until);
    if (lock.locked) return jsonError(`Too many wrong tries. Try again in ${lock.minutesLeft} min.`, 429);
    if (!verifyPinHash(b.pin, s.pin_hash)) {
      await db.from("parent_settings").update(afterFailedAttempt(s.pin_failed_attempts)).eq("user_id", parentId);
      return jsonError("Wrong PIN.", 401);
    }
    await db.from("parent_settings").update(PIN_RESET).eq("user_id", parentId);
    if (caller?.id !== parentId) {
      const { data: u } = await db.auth.admin.getUserById(parentId);
      if (!u.user?.email) return jsonError("Could not open the parent account.", 500);
      await signInAs(u.user.email);
    }
    await setFamilyCookie(parentId);
    await setParentUnlocked(parentId);
    return NextResponse.json({ ok: true, redirect: "/family/children" });
  }

  const { data: teen } = await db
    .from("teen_profiles")
    .select("user_id, status, pin_hash, pin_failed_attempts, pin_locked_until")
    .eq("user_id", b.target)
    .eq("parent_id", parentId)
    .maybeSingle();
  if (!teen || teen.status === "removed") return jsonError("Profile not found.", 404);
  if (teen.status === "suspended" || teen.status === "rejected") {
    return jsonError("This profile can't be opened right now. Please contact us.", 403);
  }
  const lock = lockState(teen.pin_locked_until);
  if (lock.locked) return jsonError(`Too many wrong tries. Try again in ${lock.minutesLeft} min.`, 429);
  if (!verifyPinHash(b.pin, teen.pin_hash)) {
    const next = afterFailedAttempt(teen.pin_failed_attempts);
    await db.from("teen_profiles").update(next).eq("user_id", teen.user_id);
    if (next.pin_locked_until) await logAudit(null, "teen.pin_locked", { type: "teen", id: teen.user_id }, { via: "switch" });
    return jsonError("Wrong PIN.", 401);
  }
  await db.from("teen_profiles").update(PIN_RESET).eq("user_id", teen.user_id);

  if (caller?.id !== teen.user_id) {
    const { data: u } = await db.auth.admin.getUserById(teen.user_id);
    if (!u.user?.email) return jsonError("Could not open this profile.", 500);
    await signInAs(u.user.email);
  }
  await setFamilyCookie(parentId);
  return NextResponse.json({ ok: true, redirect: "/dashboard/teen" });
}
