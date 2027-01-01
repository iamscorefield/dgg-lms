// The buttons on a message pop-up: { id, text } sends a reply, { id } only marks it read.
// Only the person the alert belongs to, and only for mail and tutor chats.
import { NextResponse } from "next/server";
import { z } from "zod";
import { getRole, requireUser } from "@/lib/auth-guards";
import { createServer } from "@/lib/supabase-server";
import { createAdminClient } from "@/lib/supabase-admin";
import { chatOf, mailOf, MESSAGE_ALERT } from "@/lib/alert-chat";
import { replyAsAdmin, replyAsStudent } from "@/lib/mail";

const no = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  const parsed = z.object({ id: z.uuid(), text: z.string().trim().max(5000).optional() }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return no("That reply could not be read, or is too long.", 400);
  const { id, text } = parsed.data;

  const guard = await requireUser();
  if (!guard.ok) return no("Please sign in again, then reply.", 401);
  const me = guard.user.id;

  const db = createAdminClient();
  const { data: alert } = await db.from("alerts").select(MESSAGE_ALERT).eq("id", id).eq("user_id", me).maybeSingle();
  if (!alert) return no("Tap to open the message.", 404);

  const chat = chatOf(alert);
  const mail = chat ? null : await mailOf(alert);
  if (chat) {
    // As the signed-in person, so the database checks the chat is theirs.
    const mine = await createServer();
    const { data: room } = await mine.from("chat_rooms").select("id").match(chat).maybeSingle();
    if (!room) return no("This chat is no longer open.", 404);
    if (text) {
      // The app only opens chats between a learner and their present tutor.
      const { data: pairs } = await db.from("one_on_one_assignments").select("enrollment_id").eq("tutor_id", chat.tutor_id);
      const ids = (pairs ?? []).map((p) => p.enrollment_id).filter((x) => x !== null);
      const { count } = await db
        .from("enrollments")
        .select("id", { count: "exact", head: true })
        .eq("student_id", chat.student_id)
        .in("id", ids);
      if (!count || (await getRole(chat.student_id)) === "teen") return no("This chat is no longer open.", 403);
      const { error } = await mine.from("chat_messages").insert({ room_id: room.id, sender_id: me, message_text: text });
      if (error) return no("Please try again.", 500);
    }
    await mine.from("chat_messages").update({ is_read: true }).eq("room_id", room.id).neq("sender_id", me).not("is_read", "is", true);
    await mine.rpc("read_my_alerts", { p_link: alert.link });
  } else if (mail) {
    // Alerts to admins stop working if they are no longer one.
    if (!mail.fromAdmin && guard.role !== "admin") return no("Not allowed.", 403);
    if (text) {
      const failed = mail.fromAdmin ? await replyAsStudent(me, mail.threadId, text) : await replyAsAdmin(me, mail.threadId, text);
      if (failed) return no(failed.error, failed.status);
    } else {
      await db.from("mail_threads").update(mail.fromAdmin ? { student_unread: false } : { admin_unread: false }).eq("id", mail.threadId);
    }
    await db.from("alerts").update({ read_at: new Date().toISOString() }).eq("id", id);
  } else return no("Tap to open the message.", 404);

  const { data: unread } = await db.rpc("unread_for", { p_user: me });
  return NextResponse.json({ ok: true, unread: unread ?? undefined });
}
