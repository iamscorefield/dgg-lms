// PATCH  /api/family/children/:id  — parent edits a child's details
// DELETE /api/family/children/:id  — parent removes a child
//   Removal turns the login off at once and opens a deletion request, so our
//   team can erase or anonymise the data under the retention policy (records
//   such as payments may need to be kept for a while by law).
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase-admin";
import {
  AVATARS,
  MAX_TEEN_AGE,
  MIN_TEEN_AGE,
  ageFromDob,
  cleanText,
  isValidDob,
  jsonError,
  ownedTeen,
  requireUnlockedParent,
} from "@/lib/family";
import type { Database } from "@/lib/database.types";
import { logAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

type TeenUpdate = Database["public"]["Tables"]["teen_profiles"]["Update"];
const GENDERS = ["female", "male", "other", "prefer_not_to_say"];

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const guard = await requireUnlockedParent();
  if (!guard.ok) return guard.response;
  const { id } = await ctx.params;
  const teen = await ownedTeen(guard.caller.id, id);
  if (!teen) return jsonError("Child not found.", 404);

  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const update: TeenUpdate = {};

  if ("firstName" in b) {
    const v = cleanText(b.firstName, 60);
    if (!v) return jsonError("First name can't be empty.");
    update.first_name = v;
  }
  if ("lastName" in b) {
    const v = cleanText(b.lastName, 60);
    if (!v) return jsonError("Last name can't be empty.");
    update.last_name = v;
  }
  if ("dob" in b) {
    if (!isValidDob(b.dob)) return jsonError("Please enter a valid date of birth.");
    const age = ageFromDob(b.dob);
    if (age < MIN_TEEN_AGE || age > MAX_TEEN_AGE) return jsonError("The Teen Programme is for ages 7–17.");
    update.date_of_birth = b.dob;
  }
  if ("gender" in b) update.gender = typeof b.gender === "string" && GENDERS.includes(b.gender) ? b.gender : null;
  if ("school" in b) update.school = cleanText(b.school, 120);
  if ("state" in b) {
    const v = cleanText(b.state, 40);
    if (!v) return jsonError("Please choose a state.");
    update.state = v;
  }
  if ("track" in b) update.track = cleanText(b.track, 150);
  if ("interests" in b) update.interests = cleanText(b.interests, 300);
  if ("avatar" in b && typeof b.avatar === "string" && (AVATARS as readonly string[]).includes(b.avatar)) {
    update.avatar = b.avatar;
  }
  if (Object.keys(update).length === 0) return jsonError("Nothing to update.");

  const db = createAdminClient();
  const { error } = await db.from("teen_profiles").update(update).eq("user_id", id);
  if (error) {
    console.error("family: update teen failed", error.message);
    return jsonError("Could not save the changes.", 500);
  }
  if (update.first_name) {
    // Only the first name is shown to tutors and classmates.
    await db.from("profiles").update({ full_name: update.first_name }).eq("id", id);
  }
  await logAudit(guard.caller.id, "child.updated", { type: "teen", id }, { fields: Object.keys(update) });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const guard = await requireUnlockedParent();
  if (!guard.ok) return guard.response;
  const { id } = await ctx.params;
  const teen = await ownedTeen(guard.caller.id, id);
  if (!teen) return jsonError("Child not found.", 404);

  const db = createAdminClient();
  const { error } = await db.from("teen_profiles").update({ status: "removed" }).eq("user_id", id);
  if (error) {
    console.error("family: remove teen failed", error.message);
    return jsonError("Could not remove the profile.", 500);
  }
  // Sign the child out everywhere and block new sign-ins.
  await db.auth.admin.updateUserById(id, { ban_duration: "876000h" });
  await db.from("data_requests").insert({
    requested_by: guard.caller.id,
    subject_id: id,
    request_type: "deletion",
    notes: "Parent removed this child from their account.",
  });
  await logAudit(guard.caller.id, "child.removed", { type: "teen", id });
  return NextResponse.json({ ok: true });
}
