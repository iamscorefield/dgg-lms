// POST /api/admin/teens  { teenId, action, courseId?, enrollmentId?, tutorId? }
//   approve | reject | suspend | activate
//   assign_course { courseId }       full access, payment arranged with the parent
//   remove_course { courseId }       removes the enrolment and its tutor link
//   assign_tutor  { enrollmentId, tutorId }   safeguarding-cleared tutors only
//   end_tutor     { enrollmentId }
// Admin-only. Every action is written to the audit log. Status changes are
// mirrored onto the login profile by the sync_teen_status trigger, and the
// database itself refuses uncleared tutors for teens (guard_teen_assignment).
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";
import { unlockedModulesForTier } from "@/lib/payments";
import { logAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

const STATUS_FOR: Record<string, string> = {
  approve: "active",
  activate: "active",
  reject: "rejected",
  suspend: "suspended",
};

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  const adminId = guard.user.id;

  const b = (await req.json().catch(() => ({}))) as {
    teenId?: unknown;
    action?: unknown;
    courseId?: unknown;
    enrollmentId?: unknown;
    tutorId?: unknown;
  };
  if (typeof b.teenId !== "string" || typeof b.action !== "string") return fail("teenId and action are required");
  const db = createAdminClient();
  const { data: teen } = await db.from("teen_profiles").select("user_id, status").eq("user_id", b.teenId).maybeSingle();
  if (!teen || teen.status === "removed") return fail("Teen not found", 404);
  const subject = { type: "teen", id: teen.user_id };

  if (b.action in STATUS_FOR) {
    const status = STATUS_FOR[b.action];
    const { error } = await db.from("teen_profiles").update({ status }).eq("user_id", teen.user_id);
    if (error) return fail(error.message, 500);
    await logAudit(adminId, `teen.${b.action}`, subject, { from: teen.status, to: status });
    return NextResponse.json({ ok: true });
  }

  if (b.action === "assign_course" || b.action === "remove_course") {
    const courseId = Number(b.courseId);
    if (!Number.isFinite(courseId) || courseId <= 0) return fail("Choose a course");

    if (b.action === "assign_course") {
      if (teen.status !== "active") return fail("Approve the profile first");
      const { data: course } = await db.from("courses").select("id, course_type").eq("id", courseId).maybeSingle();
      if (!course) return fail("Course not found", 404);
      const isMain = String(course.course_type ?? "main").toLowerCase() === "main";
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
      if (error) return fail(error.message, 500);
      await logAudit(adminId, "teen.course_assigned", subject, { course_id: courseId });
      return NextResponse.json({ ok: true });
    }

    const { data: enr } = await db
      .from("enrollments")
      .select("id")
      .eq("student_id", teen.user_id)
      .eq("course_id", courseId)
      .maybeSingle();
    if (!enr) return fail("Not enrolled in that course", 404);
    await db.from("one_on_one_assignments").delete().eq("enrollment_id", enr.id);
    const { error } = await db.from("enrollments").delete().eq("id", enr.id);
    if (error) return fail(error.message, 500);
    await logAudit(adminId, "teen.course_removed", subject, { course_id: courseId });
    return NextResponse.json({ ok: true });
  }

  if (b.action === "assign_tutor" || b.action === "end_tutor") {
    const enrollmentId = Number(b.enrollmentId);
    const { data: enr } = await db
      .from("enrollments")
      .select("id, course_id")
      .eq("id", enrollmentId)
      .eq("student_id", teen.user_id)
      .maybeSingle();
    if (!enr) return fail("Enrolment not found", 404);

    if (b.action === "end_tutor") {
      const { error } = await db.from("one_on_one_assignments").delete().eq("enrollment_id", enr.id);
      if (error) return fail(error.message, 500);
      await logAudit(adminId, "teen.tutor_removed", subject, { enrollment_id: enr.id, course_id: enr.course_id });
      return NextResponse.json({ ok: true });
    }

    if (typeof b.tutorId !== "string") return fail("Choose a tutor");
    const { data: s } = await db
      .from("tutor_safeguarding")
      .select("cleared, expires_on")
      .eq("tutor_id", b.tutorId)
      .maybeSingle();
    const today = new Date().toISOString().slice(0, 10);
    if (!s?.cleared || (s.expires_on && s.expires_on < today)) {
      return fail("This tutor is not safeguarding-cleared (or the check has expired).");
    }
    const { data: existing } = await db
      .from("one_on_one_assignments")
      .select("id")
      .eq("enrollment_id", enr.id)
      .maybeSingle();
    const { error } = existing
      ? await db.from("one_on_one_assignments").update({ tutor_id: b.tutorId }).eq("id", existing.id)
      : await db.from("one_on_one_assignments").insert({ enrollment_id: enr.id, tutor_id: b.tutorId });
    if (error) return fail(error.message, 500);
    await logAudit(adminId, "teen.tutor_assigned", subject, {
      enrollment_id: enr.id,
      course_id: enr.course_id,
      tutor_id: b.tutorId,
    });
    return NextResponse.json({ ok: true });
  }

  return fail("Unknown action");
}
