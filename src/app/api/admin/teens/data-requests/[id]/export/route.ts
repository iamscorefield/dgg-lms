// GET /api/admin/teens/data-requests/:id/export — the subject's data as a
// JSON file, for an admin to send to the parent who asked for it.
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";
import { exportPersonData } from "@/lib/teen-data";
import { logAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  const { id } = await ctx.params;
  const { data: r } = await createAdminClient()
    .from("data_requests")
    .select("id, subject_id")
    .eq("id", Number(id))
    .maybeSingle();
  if (!r?.subject_id) return NextResponse.json({ error: "Request not found" }, { status: 404 });
  const data = await exportPersonData(r.subject_id);
  if (!data) return NextResponse.json({ error: "Person not found" }, { status: 404 });
  await logAudit(guard.user.id, "data_request.exported", { type: "data_request", id: r.id }, { subject_id: r.subject_id });
  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="dgg-data-request-${r.id}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
