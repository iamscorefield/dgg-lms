// src/app/api/admin/approve/route.ts
// Placeholder endpoint for the generic "requests" admin panel. There is no
// requests table yet, so this reports "not implemented" honestly instead of
// returning a fake success.
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-guards";

export async function POST() {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  return NextResponse.json(
    { error: "This action is not available yet." },
    { status: 501 }
  );
}
