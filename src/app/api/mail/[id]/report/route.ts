// src/app/api/mail/[id]/report/route.ts — the progress-report PDF attached to a message.
// GET → { url } (a link that works for 5 minutes), or 404 if this message has no PDF.
// ?download=1 saves the file; otherwise it opens in the browser.
// Only the person the message was sent to, or an admin. Web (cookie) or app (Bearer).
import { NextResponse } from "next/server";
import { requireUserFromRequest } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";
import { REPORT_BUCKET, reportPath } from "@/lib/report-files";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const guard = await requireUserFromRequest(req);
  if (!guard.ok) return guard.response;

  const id = Number((await ctx.params).id);
  if (!Number.isSafeInteger(id) || id <= 0) return NextResponse.json({ error: "Invalid message." }, { status: 400 });

  const db = createAdminClient();
  const { data: thread } = await db.from("mail_threads").select("id, student_id").eq("id", id).maybeSingle();
  if (!thread || (thread.student_id !== guard.user.id && guard.role !== "admin")) {
    return NextResponse.json({ error: "Message not found." }, { status: 404 });
  }

  const { data, error } = await db.storage
    .from(REPORT_BUCKET)
    .createSignedUrl(
      reportPath(id),
      300,
      new URL(req.url).searchParams.get("download") === "1" ? { download: `DGG-Academy-progress-report-${id}.pdf` } : undefined
    );
  if (error || !data?.signedUrl) return NextResponse.json({ error: "There's no PDF on this message." }, { status: 404 });
  return NextResponse.json({ ok: true, url: data.signedUrl }, { headers: { "Cache-Control": "no-store" } });
}
