// src/app/api/admin/mail/[id]/route.ts — admin replies to a thread or marks it read.
// POST { action: "reply", body, email? } | { action: "read" }
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";
import { replyAsAdmin } from "@/lib/mail";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const id = Number((await ctx.params).id);
  if (!Number.isSafeInteger(id) || id <= 0) return NextResponse.json({ error: "Invalid message." }, { status: 400 });

  const b = (await req.json().catch(() => null)) as { action?: string; body?: unknown; email?: unknown } | null;

  if (b?.action === "read") {
    await createAdminClient().from("mail_threads").update({ admin_unread: false }).eq("id", id);
    return NextResponse.json({ ok: true });
  }

  const failed = await replyAsAdmin(guard.user.id, id, b?.body, b?.email !== false);
  return failed ? NextResponse.json({ error: failed.error }, { status: failed.status }) : NextResponse.json({ ok: true });
}
