// src/app/api/admin/tutors/approve/route.ts
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";

export async function POST(req: NextRequest) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  try {
    const { applicationId, userId } = await req.json();

    if (!applicationId || typeof userId !== "string" || !userId) {
      return NextResponse.json(
        { error: "applicationId and userId are required" },
        { status: 400 }
      );
    }

    const db = createAdminClient();

    // 1) Mark the application approved (must belong to this user)
    const { data: app, error: appError } = await db
      .from("tutor_applications")
      .update({ status: "approved" })
      .eq("id", applicationId)
      .eq("user_id", userId)
      .select("id")
      .maybeSingle();

    if (appError) {
      return NextResponse.json({ error: appError.message }, { status: 500 });
    }
    if (!app) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    // 2) Promote the user to tutor
    const { error: profileError } = await db
      .from("profiles")
      .update({ role: "tutor" })
      .eq("id", userId);

    if (profileError) {
      return NextResponse.json({ error: profileError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}
