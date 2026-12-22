// src/app/api/admin/mail/[id]/route.ts — admin replies to a thread or marks it read.
// POST { action: "reply", body, email? } | { action: "read" }
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";
import { addMessage, cleanText, emailStudentReply, type MailKind } from "@/lib/mail";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const guard = await requireAdmin();
  if (!guard.ok) return guard.response;

  const id = Number((await ctx.params).id);
  if (!Number.isSafeInteger(id) || id <= 0) return NextResponse.json({ error: "Invalid message." }, { status: 400 });

  const db = createAdminClient();
  const { data: thread } = await db
    .from("mail_threads")
    .select("id, kind, subject, student_id")
    .eq("id", id)
    .maybeSingle();
  if (!thread) return NextResponse.json({ error: "Message not found." }, { status: 404 });

  const b = (await req.json().catch(() => null)) as { action?: string; body?: unknown; email?: unknown } | null;

  if (b?.action === "read") {
    await db.from("mail_threads").update({ admin_unread: false }).eq("id", id);
    return NextResponse.json({ ok: true });
  }

  const body = cleanText(b?.body, 5000);
  if (!body) return NextResponse.json({ error: "Write a reply first." }, { status: 400 });
  try {
    await addMessage(id, guard.user.id, true, body);
  } catch {
    return NextResponse.json({ error: "Could not send the reply." }, { status: 500 });
  }
  if (b?.email !== false) {
    const { data: student } = await db
      .from("profiles")
      .select("id, email, full_name")
      .eq("id", thread.student_id)
      .maybeSingle();
    if (student) await emailStudentReply(student, thread.kind as MailKind, thread.subject, body);
  }
  return NextResponse.json({ ok: true });
}
