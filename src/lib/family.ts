// src/lib/family.ts
// Server-only helpers for the Teen Programme (parent-managed accounts):
// PIN hashing and lockout, ages, the "Who's learning?" family cookie, and
// switching the signed-in account between a parent and their children.
//
// Teens are real Supabase Auth users with an undeliverable placeholder email
// (no inbox, no emails sent). They never type a password: the server checks
// their PIN, then starts a normal session for them (see signInAs).
import "server-only";
import { createHmac, randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";
import { createServer } from "@/lib/supabase-server";

export const MIN_TEEN_AGE = 7;
export const MAX_TEEN_AGE = 17;
export const UNDER_13 = 13;
export const MAX_PIN_ATTEMPTS = 5;
export const PIN_LOCK_MINUTES = 15;

const FAMILY_COOKIE = "dgg_family"; // which parent's profiles this device may pick from
const UNLOCK_COOKIE = "dgg_parent_unlock"; // parent typed their PIN recently
const FAMILY_TTL_S = 60 * 60 * 24 * 30; // 30 days
const UNLOCK_TTL_S = 60 * 30; // 30 minutes

// ---------------------------------------------------------------- PINs
export function isValidPin(pin: unknown): pin is string {
  return typeof pin === "string" && /^\d{4}$/.test(pin);
}

export function hashPin(pin: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(pin, salt, 32);
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export function verifyPinHash(pin: string, stored: string | null | undefined): boolean {
  if (!stored) return false;
  const [scheme, saltB64, hashB64] = stored.split("$");
  if (scheme !== "scrypt" || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, "base64");
  const actual = scryptSync(pin, Buffer.from(saltB64, "base64"), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** Lockout bookkeeping shared by teen and parent PINs. */
export function lockState(lockedUntil: string | null | undefined): { locked: boolean; minutesLeft: number } {
  if (!lockedUntil) return { locked: false, minutesLeft: 0 };
  const ms = new Date(lockedUntil).getTime() - Date.now();
  return ms > 0 ? { locked: true, minutesLeft: Math.ceil(ms / 60000) } : { locked: false, minutesLeft: 0 };
}

export function afterFailedAttempt(failed: number): { pin_failed_attempts: number; pin_locked_until: string | null } {
  const next = failed + 1;
  if (next >= MAX_PIN_ATTEMPTS) {
    return {
      pin_failed_attempts: 0,
      pin_locked_until: new Date(Date.now() + PIN_LOCK_MINUTES * 60000).toISOString(),
    };
  }
  return { pin_failed_attempts: next, pin_locked_until: null };
}

export const PIN_RESET = { pin_failed_attempts: 0, pin_locked_until: null };

// ---------------------------------------------------------------- Ages
/** Whole years between a YYYY-MM-DD date of birth and today (Lagos date). */
export function ageFromDob(dob: string, today: Date = new Date()): number {
  const [y, m, d] = dob.split("-").map(Number);
  const lagos = new Date(today.toLocaleString("en-US", { timeZone: "Africa/Lagos" }));
  let age = lagos.getFullYear() - y;
  if (lagos.getMonth() + 1 < m || (lagos.getMonth() + 1 === m && lagos.getDate() < d)) age--;
  return age;
}

export function ageBand(age: number): string {
  if (age <= 9) return "7–9";
  if (age <= 12) return "10–12";
  if (age <= 15) return "13–15";
  return "16–17";
}

export function isValidDob(dob: unknown): dob is string {
  if (typeof dob !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) return false;
  const t = new Date(`${dob}T00:00:00Z`).getTime();
  return Number.isFinite(t) && t < Date.now();
}

// ------------------------------------------------- Signed family cookies
function cookieKey(): Buffer {
  // Derived from the service-role key so no extra secret is needed; it never
  // leaves the server. Changing that key simply logs every family out.
  const base = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  return createHmac("sha256", "dgg-family-cookie-v1").update(base).digest();
}

function sign(value: string): string {
  return createHmac("sha256", cookieKey()).update(value).digest("base64url");
}

function makeToken(parentId: string, ttlS: number): string {
  const exp = Math.floor(Date.now() / 1000) + ttlS;
  const body = `${parentId}.${exp}`;
  return `${body}.${sign(body)}`;
}

function readToken(token: string | undefined): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [parentId, exp, mac] = parts;
  const body = `${parentId}.${exp}`;
  const good = Buffer.from(sign(body));
  const given = Buffer.from(mac);
  if (good.length !== given.length || !timingSafeEqual(good, given)) return null;
  if (Number(exp) * 1000 < Date.now()) return null;
  return parentId;
}

const cookieOpts = (maxAge: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge,
});

/** Parent id this device's profile picker belongs to (or null). */
export async function familyParentId(): Promise<string | null> {
  return readToken((await cookies()).get(FAMILY_COOKIE)?.value);
}

export async function setFamilyCookie(parentId: string) {
  (await cookies()).set(FAMILY_COOKIE, makeToken(parentId, FAMILY_TTL_S), cookieOpts(FAMILY_TTL_S));
}

/** True if this parent typed their PIN in the last 30 minutes. */
export async function isParentUnlocked(parentId: string): Promise<boolean> {
  return readToken((await cookies()).get(UNLOCK_COOKIE)?.value) === parentId;
}

export async function setParentUnlocked(parentId: string) {
  (await cookies()).set(UNLOCK_COOKIE, makeToken(parentId, UNLOCK_TTL_S), cookieOpts(UNLOCK_TTL_S));
}

export async function clearParentUnlocked() {
  (await cookies()).delete(UNLOCK_COOKIE);
}

export async function clearFamilyCookies() {
  const jar = await cookies();
  jar.delete(FAMILY_COOKIE);
  jar.delete(UNLOCK_COOKIE);
}

// ---------------------------------------------------------- Accounts
/** Placeholder address for a teen login (reserved .invalid domain: never delivered). */
export function teenLoginEmail(): string {
  return `teen-${randomUUID()}@teens.dgg.invalid`;
}

export function randomPassword(): string {
  return randomBytes(32).toString("base64url");
}

/**
 * Make the browser's session belong to `email`'s account (a teen, or the
 * parent switching back). Call only after checking the PIN and ownership.
 * Uses a one-time server-side link token; no email is sent.
 */
export async function signInAs(email: string): Promise<void> {
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.generateLink({ type: "magiclink", email });
  const tokenHash = data?.properties?.hashed_token;
  if (error || !tokenHash) throw new Error("Could not start the session.");
  const supabase = await createServer();
  const { error: otpError } = await supabase.auth.verifyOtp({ type: "magiclink", token_hash: tokenHash });
  if (otpError) throw new Error("Could not start the session.");
}

export type Caller = { id: string; role: string | null; email: string | null };

/** The signed-in user and their role (null if signed out). */
export async function currentCaller(): Promise<Caller | null> {
  const supabase = await createServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await createAdminClient()
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  return { id: user.id, role: profile?.role ?? null, email: user.email ?? null };
}

/** Teen row only if it belongs to this parent (and is not removed). */
export async function ownedTeen(parentId: string, teenId: string) {
  const { data } = await createAdminClient()
    .from("teen_profiles")
    .select("*")
    .eq("user_id", teenId)
    .eq("parent_id", parentId)
    .neq("status", "removed")
    .maybeSingle();
  return data;
}

export const CONSENT_TYPES = ["learning", "live_classes", "recording", "publicity"] as const;
export type ConsentType = (typeof CONSENT_TYPES)[number];
export const REQUIRED_CONSENTS: ConsentType[] = ["learning", "live_classes"];

export { AVATARS, AVATAR_EMOJI } from "@/lib/family-shared";

// ------------------------------------------------------------ Route guards

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

/** Signed-in parent (role 'parent'). */
export async function requireParent(): Promise<{ ok: true; caller: Caller } | { ok: false; response: NextResponse }> {
  const caller = await currentCaller();
  if (!caller) return { ok: false, response: jsonError("Please sign in.", 401) };
  if (caller.role !== "parent") return { ok: false, response: jsonError("Only parent accounts can do this.", 403) };
  return { ok: true, caller };
}

/**
 * Signed-in parent who has entered their parent PIN in the last 30 minutes
 * (needed for anything on the My Children page that changes data).
 */
export async function requireUnlockedParent() {
  const r = await requireParent();
  if (!r.ok) return r;
  if (!(await isParentUnlocked(r.caller.id))) {
    return { ok: false as const, response: jsonError("Please enter your parent PIN again.", 403) };
  }
  return r;
}

export function cleanText(v: unknown, max: number): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim().replace(/\s+/g, " ");
  return t ? t.slice(0, max) : null;
}
