// POST /api/family/app  { pin, action? }  (mobile app, Bearer token)
//   no action                  → the children view below
//   action "request_deletion"  → asks our team to delete the parent's account and
//                                their children's (same as the website's data request)
// The parent's "My Children" view in the DGG Academy app. Same rules as the
// website's /family/children: the caller must be a parent, must enter their
// own 4-digit parent PIN (5 wrong tries = 15-minute lock), and only sees their
// own children: status and course progress. Never lesson content, chat or
// answers, and nothing about payments (the app sells nothing).
import { NextResponse } from "next/server";
import { requireUserFromRequest } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";
import { PIN_RESET, afterFailedAttempt, isValidPin, jsonError, lockState, verifyPinHash } from "@/lib/family";
import { loadMyCourseProgress } from "@/lib/course-progress";
import { logAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const guard = await requireUserFromRequest(req);
  if (!guard.ok) return guard.response;
  if (guard.role !== "parent") return jsonError("This is for parent accounts.", 403);
  const parentId = guard.user.id;

  const b = (await req.json().catch(() => ({}))) as { pin?: unknown; action?: unknown };
  const db = createAdminClient();

  const { data: settings } = await db
    .from("parent_settings")
    .select("pin_hash, pin_failed_attempts, pin_locked_until")
    .eq("user_id", parentId)
    .maybeSingle();
  if (!settings?.pin_hash) {
    return NextResponse.json({ ok: false, needsPinSetup: true }, { status: 409 });
  }
  const lock = lockState(settings.pin_locked_until);
  if (lock.locked) return jsonError(`Too many wrong tries. Try again in ${lock.minutesLeft} min.`, 429);
  if (!isValidPin(b.pin) || !verifyPinHash(b.pin, settings.pin_hash)) {
    await db.from("parent_settings").update(afterFailedAttempt(settings.pin_failed_attempts)).eq("user_id", parentId);
    return jsonError("That PIN is not right.", 401);
  }
  if (settings.pin_failed_attempts) await db.from("parent_settings").update(PIN_RESET).eq("user_id", parentId);

  if (b.action === "request_deletion") {
    const { data: open } = await db
      .from("data_requests")
      .select("id")
      .eq("requested_by", parentId)
      .eq("subject_id", parentId)
      .eq("request_type", "deletion")
      .in("status", ["open", "in_progress"])
      .maybeSingle();
    if (open) return NextResponse.json({ ok: true, alreadyOpen: true });
    const { error } = await db.from("data_requests").insert({ requested_by: parentId, subject_id: parentId, request_type: "deletion" });
    if (error) return jsonError("Could not send the request.", 500);
    await logAudit(parentId, "data_request.opened", { type: "profile", id: parentId }, { request_type: "deletion", via: "app" });
    return NextResponse.json({ ok: true });
  }

  const [{ data: kids }, { data: me }] = await Promise.all([
    db
      .from("teen_profiles")
      .select("user_id, first_name, last_name, username, status, created_at")
      .eq("parent_id", parentId)
      .neq("status", "removed")
      .order("created_at"),
    db.from("profiles").select("full_name").eq("id", parentId).maybeSingle(),
  ]);

  const children = await Promise.all(
    (kids ?? []).map(async (k) => {
      const all = await loadMyCourseProgress(db, k.user_id, "teen").catch(() => []);
      const { data: last } = await db
        .from("user_module_progress")
        .select("updated_at")
        .eq("user_id", k.user_id)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      return {
        id: k.user_id,
        firstName: k.first_name,
        lastName: k.last_name,
        username: k.username,
        status: k.status,
        lastActive: last?.updated_at ?? null,
        courses: all
          .filter((c) => c.enrolled || c.started)
          .map((c) => ({
            id: c.id,
            title: c.title,
            pkg: c.courseType,
            pct: c.pct,
            doneModules: c.doneModules,
            totalModules: c.totalModules,
            lessonsRead: c.lessonsRead,
            status: c.status,
          })),
      };
    })
  );

  return NextResponse.json({ ok: true, parentName: me?.full_name ?? null, children });
}
