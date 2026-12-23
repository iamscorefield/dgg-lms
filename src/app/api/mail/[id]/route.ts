// src/app/api/mail/[id]/route.ts — a student replies to admin mail or marks it read.
// POST { action: "reply", body } | { action: "read" }. Only the thread's own student.
import { NextResponse } from "next/server";
import { requireUserFromRequest } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";
import { addMessage, cleanText, emailTeamReply } from "@/lib/mail";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  // Web (cookie) or the mobile app (Bearer token).
  const guard = await requireUserFromRequest(req);
  if (!guard.ok) return guard.response;

  const id = Number((await ctx.params).id);
  if (!Number.isSafeInteger(id) || id <= 0) return NextResponse.json({ error: "Invalid message." }, { status: 400 });

  const db = createAdminClient();
  const { data: thread } = await db
    .from("mail_threads")
    .select("id, subject, student_id")
    .eq("id", id)
    .maybeSingle();
  if (!thread || thread.student_id !== guard.user.id) {
    return NextResponse.json({ error: "Message not found." }, { status: 404 });
  }

  const b = (await req.json().catch(() => null)) as { action?: string; body?: unknown } | null;

  if (b?.action === "read") {
    await db.from("mail_threads").update({ student_unread: false }).eq("id", id);
    return NextResponse.json({ ok: true });
  }

  const body = cleanText(b?.body, 5000);
  if (!body) return NextResponse.json({ error: "Write a reply first." }, { status: 400 });

  // Simple flood guard: at most 10 replies per thread per hour.
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count } = await db
    .from("mail_messages")
    .select("id", { count: "exact", head: true })
    .eq("thread_id", id)
    .eq("from_admin", false)
    .gte("created_at", since);
  if ((count ?? 0) >= 10) {
    return NextResponse.json({ error: "Too many replies in a short time. Please wait a bit." }, { status: 429 });
  }

  try {
    await addMessage(id, guard.user.id, false, body);
  } catch {
    return NextResponse.json({ error: "Could not send your reply." }, { status: 500 });
  }
  const { data: me } = await db.from("profiles").select("id, email, full_name").eq("id", guard.user.id).maybeSingle();
  if (me) await emailTeamReply(me, thread.subject, body);
  return NextResponse.json({ ok: true });
}
