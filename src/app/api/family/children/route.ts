// POST /api/family/children  — a parent adds a child (Teen Programme, ages 7–17).
// Creates the child's login (PIN-only, no inbox), their profile row, and one
// consent row per consent type. New children wait for admin approval.
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";
import { POLICIES } from "@/lib/policies";
import { logAudit } from "@/lib/audit";
import {
  AVATARS,
  CONSENT_TYPES,
  MAX_TEEN_AGE,
  MIN_TEEN_AGE,
  REQUIRED_CONSENTS,
  UNDER_13,
  ageFromDob,
  cleanText,
  hashPin,
  isValidDob,
  isValidPin,
  jsonError,
  randomPassword,
  requireUnlockedParent,
  teenLoginEmail,
  type ConsentType,
} from "@/lib/family";

export const dynamic = "force-dynamic";

const GENDERS = ["female", "male", "other", "prefer_not_to_say"];

export async function POST(req: Request) {
  const guard = await requireUnlockedParent();
  if (!guard.ok) return guard.response;
  const parentId = guard.caller.id;

  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const firstName = cleanText(b.firstName, 60);
  const lastName = cleanText(b.lastName, 60);
  const dob = b.dob;
  const gender = typeof b.gender === "string" && GENDERS.includes(b.gender) ? b.gender : null;
  const school = cleanText(b.school, 120);
  const state = cleanText(b.state, 40);
  const track = cleanText(b.track, 150);
  const interests = cleanText(b.interests, 300);
  const username = typeof b.username === "string" ? b.username.trim().toLowerCase() : "";
  const pin = b.pin;
  const avatar = typeof b.avatar === "string" && (AVATARS as readonly string[]).includes(b.avatar) ? b.avatar : "owl";
  const consents = (b.consents ?? {}) as Partial<Record<ConsentType, unknown>>;

  if (!firstName || !lastName) return jsonError("Please enter your child's first and last name.");
  if (!isValidDob(dob)) return jsonError("Please enter a valid date of birth.");
  const age = ageFromDob(dob);
  if (age < MIN_TEEN_AGE || age > MAX_TEEN_AGE) {
    return jsonError(
      age > MAX_TEEN_AGE
        ? "The Teen Programme is for ages 7–17. Learners aged 18+ can sign up as a Student."
        : "The Teen Programme starts at age 7."
    );
  }
  if (!state) return jsonError("Please choose your child's state.");
  if (!/^[a-z0-9_]{4,20}$/.test(username)) {
    return jsonError("Username must be 4–20 characters: lowercase letters, numbers or _.");
  }
  if (!isValidPin(pin)) return jsonError("The child's PIN must be exactly 4 digits.");
  for (const c of REQUIRED_CONSENTS) {
    if (consents[c] !== true) return jsonError("Consent to learning and live classes is needed to join.");
  }

  const db = createAdminClient();

  // Parent limit (simple abuse guard).
  const { count } = await db
    .from("teen_profiles")
    .select("user_id", { count: "exact", head: true })
    .eq("parent_id", parentId)
    .neq("status", "removed");
  if ((count ?? 0) >= 8) return jsonError("You can add up to 8 children. Contact us if you need more.");

  const { data: taken } = await db.from("teen_profiles").select("user_id").eq("username", username).maybeSingle();
  if (taken) return jsonError("That username is taken. Please try another.");

  // 1. Login account. app_metadata (server-only) marks it as a teen.
  const { data: created, error: createError } = await db.auth.admin.createUser({
    email: teenLoginEmail(),
    password: randomPassword(),
    email_confirm: true,
    app_metadata: { dgg_teen: true },
    user_metadata: { full_name: firstName },
  });
  if (createError || !created.user) {
    console.error("family: create teen user failed", createError?.message);
    return jsonError("Could not create the profile. Please try again.", 500);
  }
  const teenId = created.user.id;

  const undo = async () => {
    await db.from("teen_consents").delete().eq("teen_id", teenId);
    await db.from("teen_profiles").delete().eq("user_id", teenId);
    await db.from("profiles").delete().eq("id", teenId);
    await db.auth.admin.deleteUser(teenId);
  };

  // The sign-up trigger made the profiles row, but Supabase adds
  // app_metadata after that insert, so set the teen role here.
  const { error: roleError } = await db
    .from("profiles")
    .update({
      role: "teen",
      status: "under_review",
      full_name: firstName,
      whatsapp_number: null,
      institution_name: null,
      discipline: null,
      education_level: null,
    })
    .eq("id", teenId);
  if (roleError) {
    await undo();
    console.error("family: set teen role failed", roleError.message);
    return jsonError("Could not create the profile. Please try again.", 500);
  }

  // 2. Child profile.
  const { error: teenError } = await db.from("teen_profiles").insert({
    user_id: teenId,
    parent_id: parentId,
    first_name: firstName,
    last_name: lastName,
    date_of_birth: dob,
    gender,
    school,
    state,
    track,
    interests,
    username,
    pin_hash: hashPin(pin),
    avatar,
    status: "pending",
  });
  if (teenError) {
    await undo();
    console.error("family: insert teen_profiles failed", teenError.message);
    return jsonError(
      teenError.code === "23505" ? "That username is taken. Please try another." : "Could not create the profile.",
      teenError.code === "23505" ? 400 : 500
    );
  }

  // 3. Consents: one row each, so every choice is on record with its version.
  // Under-13s: recording stays off unless the parent ticked it.
  const version = POLICIES.safeguarding.version;
  const rows = CONSENT_TYPES.map((type) => ({
    teen_id: teenId,
    parent_id: parentId,
    consent_type: type,
    granted: consents[type] === true,
    policy_version: version,
  }));
  const { error: consentError } = await db.from("teen_consents").insert(rows);
  if (consentError) {
    await undo();
    console.error("family: insert teen_consents failed", consentError.message);
    return jsonError("Could not save consents. Please try again.", 500);
  }

  await logAudit(parentId, "child.added", { type: "teen", id: teenId }, {
    consents: Object.fromEntries(rows.map((r) => [r.consent_type, r.granted])),
    policy_version: version,
  });
  return NextResponse.json({ ok: true, teenId, under13: age < UNDER_13 });
}
