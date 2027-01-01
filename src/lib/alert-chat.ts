// Which conversation a message alert is about, so it can be answered from the pop-up.
import "server-only";
import { createAdminClient } from "@/lib/supabase-admin";

export type MessageAlert = { kind: string; link: string; user_id: string; actor_id: string | null; created_at: string };
export const MESSAGE_ALERT = "id, kind, title, body, link, user_id, actor_id, created_at";

/**
 * The mail message behind a mail alert. Both rows are written in the same database
 * transaction, so they carry exactly the same time; the student narrows it to one.
 */
export async function mailOf(a: MessageAlert) {
  const fromAdmin = a.link === "/dashboard/student/messages";
  const student = fromAdmin ? a.user_id : a.actor_id;
  if (a.kind !== "mail" || !student) return null;
  const db = createAdminClient();
  const { data: messages } = await db
    .from("mail_messages")
    .select("thread_id, body")
    .eq("created_at", a.created_at)
    .eq("from_admin", fromAdmin)
    .limit(1000);
  if (!messages?.length) return null;
  // A notice to many students writes many messages at once: find this student's.
  const { data: threads } = await db.from("mail_threads").select("id").eq("student_id", student).limit(1000);
  const mine = new Set((threads ?? []).map((t) => t.id));
  const found = messages.filter((m) => mine.has(m.thread_id));
  return found.length === 1 ? { threadId: found[0].thread_id, body: found[0].body, fromAdmin } : null;
}

/** The two people in a tutor chat alert: /dashboard/tutor?chat=<student> or /dashboard/student?chat=<tutor> */
export function chatOf(a: MessageAlert) {
  const m = a.kind === "chat" && a.link.match(/^\/dashboard\/(tutor|student)\?chat=([0-9a-f-]{36})$/i);
  if (!m) return null;
  return m[1] === "tutor" ? { tutor_id: a.user_id, student_id: m[2] } : { tutor_id: m[2], student_id: a.user_id };
}
