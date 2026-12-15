// POST /api/enroll  { courseId, mode: "free" | "pending" }
// Server-side enrollment so the browser can never write payment_status itself.
//  - "free":    enrolls immediately, but only if the course really is free.
//  - "pending": records a pending enrollment before the Paystack popup opens.
//               A paid enrollment is never downgraded back to pending.
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const guard = await requireUser();
  if (!guard.ok) return guard.response;
  const userId = guard.user.id;
  // Teen Programme: children don't enrol or pay themselves; parents arrange it.
  if (guard.role === "teen" || guard.role === "parent") {
    return NextResponse.json({ error: "Teen Programme enrolment is arranged by the parent with DGG." }, { status: 403 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    courseId?: unknown;
    mode?: unknown;
  };

  const courseId = Number(body.courseId);
  const mode = body.mode === "free" ? "free" : body.mode === "pending" ? "pending" : null;
  if (!Number.isFinite(courseId) || courseId <= 0 || !mode) {
    return NextResponse.json({ error: "courseId and mode are required" }, { status: 400 });
  }

  const db = createAdminClient();

  const { data: course } = await db
    .from("courses")
    .select("id, is_free, price, course_type")
    .eq("id", courseId)
    .maybeSingle();

  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  const { data: existing } = await db
    .from("enrollments")
    .select("id, payment_status")
    .eq("student_id", userId)
    .eq("course_id", courseId)
    .maybeSingle();

  if (mode === "free") {
    // Only courses explicitly marked free. Prep and Business have price 0 in the
    // courses table because they are paid through their own flow, so a price
    // check alone would unlock them for free.
    const type = String(course.course_type ?? "").toLowerCase();
    const isFree = course.is_free === true;
    const isPaidTrack = type === "main" || type === "prep" || type.includes("business");
    if (!isFree || isPaidTrack) {
      return NextResponse.json({ error: "This course requires payment" }, { status: 402 });
    }
    if (existing?.payment_status === "paid") {
      return NextResponse.json({ success: true, alreadyEnrolled: true });
    }

    const { error } = await db.from("enrollments").upsert(
      {
        student_id: userId,
        course_id: courseId,
        payment_status: "paid",
        enrolled_at: new Date().toISOString(),
      },
      { onConflict: "student_id,course_id" }
    );
    if (error) {
      console.error("enroll(free) failed", error);
      return NextResponse.json({ error: "Could not enroll" }, { status: 500 });
    }
    return NextResponse.json({ success: true });
  }

  // mode === "pending"
  if (existing) {
    // Paid stays paid (upgrades are applied by the payment step); failed → pending.
    if (existing.payment_status === "failed") {
      await db.from("enrollments").update({ payment_status: "pending" }).eq("id", existing.id);
    }
    return NextResponse.json({ success: true });
  }

  // The tier is only recorded when the payment is applied (lib/payments.ts),
  // so a pending row can never grant tier access on its own.
  const { error } = await db.from("enrollments").insert({
    student_id: userId,
    course_id: courseId,
    payment_status: "pending",
  });
  if (error) {
    console.error("enroll(pending) failed", error);
    return NextResponse.json({ error: "Could not start enrollment" }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}
