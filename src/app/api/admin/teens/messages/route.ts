// POST /api/admin/teens/messages  { id }  — hide a class-channel message.
// Hidden messages stay in the database (for safeguarding records) but no
// longer show to the class.
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";
import { logAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;
  const b = (await req.json().catch(() => ({}))) as { id?: unknown };
  const id = Number(b.id);
  if (!Number.isFinite(id)) return NextResponse.json({ error: "id is required" }, { status: 400 });
  const { error } = await createAdminClient()
    .from("teen_class_messages")
    .update({ hidden_at: new Date().toISOString(), hidden_by: guard.user.id })
    .eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await logAudit(guard.user.id, "class_message.hidden", { type: "class_message", id });
  return NextResponse.json({ ok: true });
}
