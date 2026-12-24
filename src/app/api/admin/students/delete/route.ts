// src/app/api/admin/students/delete/route.ts
// Admin-only: permanently deletes a student, parent, teen, tutor or pending-tutor
// account and its data. Deleting a parent also deletes their children.
// Deleting a tutor ends their 1-to-1 assignments first (the students stay and
// show as unassigned, ready for a new tutor); their resources, group study
// sessions and chats go with them. GET ?userId= shows what will be removed.
//
// Order matters, because a few old tables point at profiles without
// ON DELETE CASCADE:
//   1. 1-to-1 assignments on the user's enrolments (their sessions cascade)
//   2. enrolments and batch enrolments
//   3. the profile row (everything else linked to the profile cascades)
//   4. the auth user (tables linked to auth.users cascade)
//   5. avatar files in storage
// Paid enrolments are written to the audit log first (Paystack reference,
// course, tier, date: no name or email), so payments can still be matched in
// Paystack, which keeps the full transaction history.
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";
import { logAudit } from "@/lib/audit";
import { REPORT_BUCKET, reportPath } from "@/lib/report-files";

const DELETABLE = new Set(["student", "parent", "teen", "pending_tutor", "tutor"]);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Db = ReturnType<typeof createAdminClient>;

async function wipeUser(db: Db, userId: string) {
  // As a tutor: their 1-to-1 assignments point at them without cascade.
  {
    const { error } = await db.from("one_on_one_assignments").delete().eq("tutor_id", userId);
    if (error) throw new Error(`tutor assignments: ${error.message}`);
  }
  // Report PDFs live in storage, keyed by thread; the threads themselves cascade.
  try {
    const { data: threads } = await db.from("mail_threads").select("id").eq("student_id", userId);
    const paths = (threads ?? []).map((t) => reportPath(t.id));
    if (paths.length) await db.storage.from(REPORT_BUCKET).remove(paths);
  } catch {
    /* storage cleanup is best effort */
  }

  const { data: enrolments, error: enrErr } = await db
    .from("enrollments")
    .select("id, course_id, payment_reference, payment_status, access_tier, enrolled_at")
    .eq("student_id", userId);
  if (enrErr) throw new Error(`enrolments: ${enrErr.message}`);

  const ids = (enrolments ?? []).map((e) => e.id);
  if (ids.length) {
    const { error } = await db.from("one_on_one_assignments").delete().in("enrollment_id", ids);
    if (error) throw new Error(`1-to-1 assignments: ${error.message}`);
  }
  {
    const { error } = await db.from("enrollments").delete().eq("student_id", userId);
    if (error) throw new Error(`enrolments: ${error.message}`);
  }
  {
    const { error } = await db.from("batch_enrollments").delete().eq("student_id", userId);
    if (error) throw new Error(`batch enrolments: ${error.message}`);
  }
  {
    const { error } = await db.from("profiles").delete().eq("id", userId);
    if (error) throw new Error(`profile: ${error.message}`);
  }
  {
    const { error } = await db.auth.admin.deleteUser(userId);
    // A profile without a login (rare) is fine: nothing left to delete.
    if (error && !/not found/i.test(error.message)) throw new Error(`login: ${error.message}`);
  }
  try {
    const { data: files } = await db.storage.from("avatars").list(userId, { limit: 100 });
    if (files?.length) await db.storage.from("avatars").remove(files.map((f) => `${userId}/${f.name}`));
  } catch {
    /* storage cleanup is best effort */
  }

  return (enrolments ?? [])
    .filter((e) => e.payment_status === "paid" || e.payment_reference)
    .map((e) => ({
      course_id: e.course_id,
      tier: e.access_tier,
      status: e.payment_status,
      reference: e.payment_reference,
      enrolled_at: e.enrolled_at,
    }));
}

type Outcome = { id: string; ok: boolean; removed: number; error?: string };

async function deleteAccount(db: Db, adminId: string, userId: string): Promise<Outcome> {
  if (!UUID.test(userId)) return { id: userId, ok: false, removed: 0, error: "Invalid user." };
  if (userId === adminId) return { id: userId, ok: false, removed: 0, error: "You can't delete your own account." };

  const { data: target } = await db.from("profiles").select("id, role").eq("id", userId).maybeSingle();
  if (!target) return { id: userId, ok: false, removed: 0, error: "Account not found." };
  if (!DELETABLE.has(String(target.role))) {
        return { id: userId, ok: false, removed: 0, error: "Only student, parent, teen or tutor accounts can be deleted here." };
  }

  // A parent's children go first (teen rows block deleting the parent).
  const childIds: string[] = [];
  if (target.role === "parent") {
    const { data: kids, error } = await db.from("teen_profiles").select("user_id").eq("parent_id", userId);
    if (error) return { id: userId, ok: false, removed: 0, error: "Could not load this parent's children." };
    childIds.push(...(kids ?? []).map((k) => k.user_id));
  }

  const payments: Record<string, unknown>[] = [];
  const done: string[] = [];
  try {
    for (const id of [...childIds, userId]) {
      const kept = await wipeUser(db, id);
      payments.push(...kept.map((p) => ({ ...p, account: id === userId ? "main" : "child" })));
      done.push(id);
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("Account delete failed", userId, msg);
    await logAudit(adminId, "account_delete_failed", { type: "profile", id: userId }, {
      role: target.role,
      deleted_so_far: done.length,
      error: msg.slice(0, 300),
    });
    return {
      id: userId,
      ok: false,
      removed: done.length,
      error: `Delete stopped part-way (${done.length} of ${childIds.length + 1} accounts removed). Please try again.`,
    };
  }

  await logAudit(adminId, "account_deleted", { type: "profile", id: userId }, {
    role: target.role,
    children_deleted: childIds.length,
    payments: payments as never,
  });
  return { id: userId, ok: true, removed: done.length };
}

const MAX_PER_REQUEST = 50;

/** What deleting a tutor takes with it, for the confirm box. */
export async function GET(req: Request) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  const userId = new URL(req.url).searchParams.get("userId") ?? "";
  if (!UUID.test(userId)) return NextResponse.json({ error: "Invalid user." }, { status: 400 });
  const db = createAdminClient();
  const count = async (q: PromiseLike<{ count: number | null }>) => (await q).count ?? 0;
  const [students, resources, groupSessions] = await Promise.all([
    count(db.from("one_on_one_assignments").select("id", { count: "exact", head: true }).eq("tutor_id", userId)),
    count(db.from("tutor_resources").select("id", { count: "exact", head: true }).eq("tutor_id", userId)),
    count(db.from("group_study_sessions").select("id", { count: "exact", head: true }).eq("tutor_id", userId)),
  ]);
  return NextResponse.json({ students, resources, groupSessions });
}

export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const body = (await req.json().catch(() => null)) as
    | { userId?: string; userIds?: string[]; confirm?: string }
    | null;
  if (body?.confirm !== "DELETE") {
    return NextResponse.json({ error: "Type DELETE to confirm." }, { status: 400 });
  }
  const ids = [...new Set(Array.isArray(body.userIds) ? body.userIds : body.userId ? [body.userId] : [])]
    .filter((x): x is string => typeof x === "string");
  if (!ids.length) return NextResponse.json({ error: "No accounts selected." }, { status: 400 });
  if (ids.length > MAX_PER_REQUEST) {
    return NextResponse.json({ error: `Delete at most ${MAX_PER_REQUEST} accounts at a time.` }, { status: 400 });
  }

  const db = createAdminClient();
  const results: Outcome[] = [];
  for (const id of ids) results.push(await deleteAccount(db, guard.user.id, id));

  const failed = results.filter((r) => !r.ok);
  const removed = results.reduce((n, r) => n + r.removed, 0);
  if (ids.length === 1 && failed.length) {
    const status = failed[0].error === "Account not found." ? 404 : failed[0].error?.startsWith("Only") ? 403 : 400;
    return NextResponse.json({ error: failed[0].error, removed }, { status: failed[0].removed ? 500 : status });
  }
  return NextResponse.json({
    ok: failed.length === 0,
    removed,
    deleted: results.filter((r) => r.ok).map((r) => r.id),
    failed: failed.map((r) => ({ id: r.id, error: r.error })),
  });
}
