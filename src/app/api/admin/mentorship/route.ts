// POST /api/admin/mentorship — admin sets a mentorship request's status
// (pending → contacted → closed) so the Enquiries list shows what's handled.
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";

const Body = z.object({
  id: z.string().uuid(),
  status: z.enum(["pending", "contacted", "closed"]),
});

export async function POST(req: NextRequest) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const { error } = await createAdminClient()
    .from("mentorship_requests")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.id);
  if (error) return NextResponse.json({ error: "Could not update the request" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
