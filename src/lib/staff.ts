// src/lib/staff.ts — extra staff permissions (see staff_permissions table).
import "server-only";
import { createAdminClient } from "@/lib/supabase-admin";
import { teamEmails } from "@/lib/onboarding";

/** True if this user is an admin AND holds the safeguarding_lead permission. */
export async function isSafeguardingLead(userId: string): Promise<boolean> {
  const db = createAdminClient();
  const [{ data: perm }, { data: prof }] = await Promise.all([
    db.from("staff_permissions").select("user_id").eq("user_id", userId).eq("permission", "safeguarding_lead").maybeSingle(),
    db.from("profiles").select("role").eq("id", userId).maybeSingle(),
  ]);
  return !!perm && prof?.role === "admin";
}

/** Where safeguarding alerts go: the team inbox plus every safeguarding lead. */
export async function safeguardingAlertEmails(): Promise<string[]> {
  const db = createAdminClient();
  const { data: leads } = await db.from("staff_permissions").select("user_id").eq("permission", "safeguarding_lead");
  const ids = (leads ?? []).map((l) => l.user_id);
  if (ids.length) {
    const { data: profs } = await db.from("profiles").select("email, role").in("id", ids);
    const emails = (profs ?? []).filter((p) => p.role === "admin" && p.email).map((p) => p.email as string);
    return Array.from(new Set([...teamEmails(), ...emails]));
  }
  return teamEmails();
}
