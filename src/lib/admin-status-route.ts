// src/lib/admin-status-route.ts
// Shared handler for the admin Enable/Disable forms (students & tutors).
// The forms submit as regular HTML form posts, so we read formData and
// redirect back to the admin page afterwards.
import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";
import type { Enums } from "@/lib/database.types";

type ProfileStatus = Enums<"user_status_enum">;

const ALLOWED_STATUSES = new Set<string>(["active", "disabled", "under_review"] satisfies ProfileStatus[]);

export async function handleProfileStatusPost(
  request: NextRequest,
  profileId: string,
  expectedRoles: string[],
  fallbackReturnTo: string
) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  let status = "";
  let returnTo = fallbackReturnTo;

  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    status = String(body.new_status ?? body.status ?? "");
  } else {
    const form = await request.formData();
    status = String(form.get("status") ?? form.get("new_status") ?? "");
    returnTo = String(form.get("returnTo") ?? fallbackReturnTo);
  }

  if (!ALLOWED_STATUSES.has(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }
  if (profileId === guard.user.id) {
    return NextResponse.json({ error: "You cannot change your own status" }, { status: 400 });
  }

  const { data, error } = await createAdminClient()
    .from("profiles")
    .update({
      status: status as ProfileStatus, // validated against ALLOWED_STATUSES above
      ...(status === "active" ? { status_reason: null } : {}),
    })
    .eq("id", profileId)
    .in("role", expectedRoles)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Admin status update failed:", error);
    return NextResponse.json({ error: "Failed to update status" }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // Only redirect inside the admin area (prevents open redirects).
  const safeReturnTo = returnTo.startsWith("/dashboard/admin") ? returnTo : fallbackReturnTo;
  return NextResponse.redirect(new URL(safeReturnTo, request.url), 303);
}
