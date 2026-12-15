// POST /api/admin/teens  { teenId, action, courseId? }
//   action: approve | reject | suspend | activate | assign_course
// Admin-only Teen Programme actions. Status changes are mirrored onto the
// login profile by the sync_teen_status database trigger.
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";
import { unlockedModulesForTier } from "@/lib/payments";

export const dynamic = "force-dynamic";

const STATUS_FOR: Record<string, string> = {
  approve: "active",
  activate: "active",
  reject: "rejected",
  suspend: "suspended",
};

export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const b = (await req.json().catch(() => ({}))) as { teenId?: unknown; action?: unknown; courseId?: unknown };
  if (typeof b.teenId !== "string" || typeof b.action !== "string") {
    return NextResponse.json({ error: "teenId and action are required" }, { status: 400 });
  }
  const db = createAdminClient();
  const { data: teen } = await db.from("teen_profiles").select("user_id, status").eq("user_id", b.teenId).maybeSingle();
  if (!teen || teen.status === "removed") return NextResponse.json({ error: "Teen not found" }, { status: 404 });

  if (b.action in STATUS_FOR) {
    const { error } = await db.from("teen_profiles").update({ status: STATUS_FOR[b.action] }).eq("user_id", teen.user_id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (b.action === "assign_course") {
    const courseId = Number(b.courseId);
    if (!Number.isFinite(courseId) || courseId <= 0) {
      return NextResponse.json({ error: "Choose a course" }, { status: 400 });
    }
    if (teen.status !== "active") {
      return NextResponse.json({ error: "Approve the profile first" }, { status: 400 });
    }
    const { data: course } = await db.from("courses").select("id, course_type").eq("id", courseId).maybeSingle();
    if (!course) return NextResponse.json({ error: "Course not found" }, { status: 404 });
    const isMain = String(course.course_type ?? "main").toLowerCase() === "main";
    // Full access; payment is arranged with the parent (reference marks it).
    const { error } = await db.from("enrollments").upsert(
      {
        student_id: teen.user_id,
        course_id: courseId,
        payment_status: "paid",
        payment_reference: `TEEN-ADMIN-${Date.now()}`,
        enrolled_at: new Date().toISOString(),
        ...(isMain ? { access_tier: "advance", unlocked_modules: unlockedModulesForTier("advance") } : {}),
      },
      { onConflict: "student_id,course_id" }
    );
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
