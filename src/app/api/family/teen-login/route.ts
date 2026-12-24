// POST /api/family/teen-login  { username, pin, app? }
// A child signs in on their own device with the username and PIN their
// parent set. Wrong PINs count towards a 15-minute lockout.
// Website: starts the session in a cookie. Mobile app ({ app: true }): returns a
// one-time sign-in code the app swaps for its own session (same checks, same lockout).
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";
import { PIN_RESET, afterFailedAttempt, isValidPin, jsonError, lockState, signInAs, verifyPinHash } from "@/lib/family";
import { logAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

const WRONG = "Username or PIN is not right.";

export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as { username?: unknown; pin?: unknown; app?: unknown };
  const username = typeof b.username === "string" ? b.username.trim().toLowerCase() : "";
  if (!/^[a-z0-9_]{4,20}$/.test(username) || !isValidPin(b.pin)) return jsonError(WRONG, 401);

  const db = createAdminClient();
  const { data: teen } = await db
    .from("teen_profiles")
    .select("user_id, status, pin_hash, pin_failed_attempts, pin_locked_until")
    .eq("username", username)
    .maybeSingle();
  if (!teen || teen.status === "removed") return jsonError(WRONG, 401);

  const lock = lockState(teen.pin_locked_until);
  if (lock.locked) return jsonError(`Too many wrong tries. Try again in ${lock.minutesLeft} min.`, 429);
  if (!verifyPinHash(b.pin, teen.pin_hash)) {
    const next = afterFailedAttempt(teen.pin_failed_attempts);
    await db.from("teen_profiles").update(next).eq("user_id", teen.user_id);
    if (next.pin_locked_until) await logAudit(null, "teen.pin_locked", { type: "teen", id: teen.user_id }, { via: "teen-login" });
    return jsonError(WRONG, 401);
  }
  if (teen.status === "suspended" || teen.status === "rejected") {
    return jsonError("Your profile can't be opened right now. Ask your parent to contact us.", 403);
  }
  await db.from("teen_profiles").update(PIN_RESET).eq("user_id", teen.user_id);

  const { data: u } = await db.auth.admin.getUserById(teen.user_id);
    if (!u.user?.email) return jsonError("Could not sign you in. Please try again.", 500);
  if (b.app === true) {
    const { data: link, error } = await db.auth.admin.generateLink({ type: "magiclink", email: u.user.email });
    const tokenHash = link?.properties?.hashed_token;
    if (error || !tokenHash) return jsonError("Could not sign you in. Please try again.", 500);
    await logAudit(null, "teen.app_sign_in", { type: "teen", id: teen.user_id }, {});
    return NextResponse.json({ ok: true, token_hash: tokenHash });
  }
  await signInAs(u.user.email);
  return NextResponse.json({ ok: true, redirect: "/dashboard/teen" });
}
