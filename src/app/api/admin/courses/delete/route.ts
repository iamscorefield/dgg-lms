// src/app/api/admin/courses/delete/route.ts
// Called by the Delete button on the admin dashboard (previously missing → 404).
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";

export async function POST(req: NextRequest) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const body = (await req.json().catch(() => ({}))) as { courseId?: unknown };
  const courseId = Number(body.courseId);
  if (!Number.isFinite(courseId) || courseId <= 0) {
    return NextResponse.json({ error: "courseId is required" }, { status: 400 });
  }

  const { error } = await createAdminClient().from("courses").delete().eq("id", courseId);

  if (error) {
    // Most commonly a foreign-key block: the course still has enrollments.
    const blocked = error.code === "23503";
    return NextResponse.json(
      {
        error: blocked
          ? "This course has enrollments or content linked to it and cannot be deleted. Unpublish it instead."
          : error.message,
      },
      { status: blocked ? 409 : 500 }
    );
  }

  return NextResponse.json({ success: true });
}
