// src/app/api/mail/[id]/route.ts — a student replies to admin mail or marks it read.
// POST { action: "reply", body } | { action: "read" }. Only the thread's own student.
import { NextResponse } from "next/server";
import { requireUserFromRequest } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";
import { replyAsStudent } from "@/lib/mail";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  // Web (cookie) or the mobile app (Bearer token).
  const guard = await requireUserFromRequest(req);
  if (!guard.ok) return guard.response;

  const id = Number((await ctx.params).id);
  if (!Number.isSafeInteger(id) || id <= 0) return NextResponse.json({ error: "Invalid message." }, { status: 400 });

  const b = (await req.json().catch(() => null)) as { action?: string; body?: unknown } | null;

  if (b?.action === "read") {
    await createAdminClient()
      .from("mail_threads")
      .update({ student_unread: false })
      .eq("id", id)
      .eq("student_id", guard.user.id);
    return NextResponse.json({ ok: true });
  }

  const failed = await replyAsStudent(guard.user.id, id, b?.body);
  return failed ? NextResponse.json({ error: failed.error }, { status: failed.status }) : NextResponse.json({ ok: true });
}
