// Pop-up alerts.
// GET:  the public half of the push key, so a browser can turn alerts on.
// POST: called by the database when an alert is added for someone with a device to
//       send it to. The body holds only the alert id. Each alert is claimed with
//       pushed_at, so it is sent once at most, and only while it is fresh. Goes to
//       browsers (web push) and to the DGG Academy phone app (Expo).
import { NextResponse } from "next/server";
import webpush from "web-push";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase-admin";
import { pushKeys } from "@/lib/push-keys";
import { chatOf, mailOf, MESSAGE_ALERT } from "@/lib/alert-chat";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ key: pushKeys()?.publicKey ?? null });
}

// answer: "reply" gives the pop-up a reply box (see public/sw.js).
type Message = { title: string; body: string; url: string; unread?: number; tag: string; answer?: "reply" };
type Db = ReturnType<typeof createAdminClient>;

async function toBrowsers(db: Db, userId: string, msg: Message) {
  const keys = pushKeys();
  if (!keys) return 0;
  const { data: subs } = await db.from("push_subscriptions").select("endpoint, p256dh, auth").eq("user_id", userId);
  const gone: string[] = [];
  let sent = 0;
  await Promise.all(
    (subs ?? []).map(async (s) => {
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          JSON.stringify(msg),
          { TTL: 60 * 60 * 12, urgency: "high", timeout: 8000, vapidDetails: keys }
        );
        sent++;
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) gone.push(s.endpoint);
        else console.error("Pop-up not sent:", code ?? "no answer");
      }
    })
  );
  // Devices that turned alerts off or removed the app.
  if (gone.length) await db.from("push_subscriptions").delete().in("endpoint", gone);
  return sent;
}

async function toPhoneApp(db: Db, userId: string, msg: Message) {
  const { data } = await db.from("push_tokens").select("token").eq("user_id", userId);
  const tokens = (data ?? []).map((t) => t.token).filter((t) => /^Expo(nent)?PushToken\[.+\]$/.test(t));
  if (!tokens.length) return 0;
  try {
    const res = await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        tokens.map((to) => ({
          to,
          title: msg.title,
          body: msg.body,
          data: { url: msg.url },
          badge: msg.unread,
          sound: "default",
          channelId: "default",
          priority: "high",
        }))
      ),
      signal: AbortSignal.timeout(8000),
    });
    const out = (await res.json()) as { data?: { status: string; details?: { error?: string } }[] };
    const gone = tokens.filter((_, i) => out.data?.[i]?.details?.error === "DeviceNotRegistered");
    if (gone.length) await db.from("push_tokens").delete().in("token", gone);
    return (out.data ?? []).filter((d) => d.status === "ok").length;
  } catch {
    console.error("Phone app pop-up not sent.");
    return 0;
  }
}

export async function POST(req: Request) {
  const parsed = z.object({ id: z.uuid() }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });

  const db = createAdminClient();
  const { data: alert } = await db
    .from("alerts")
    .update({ pushed_at: new Date().toISOString() })
    .eq("id", parsed.data.id)
    .is("pushed_at", null)
    .gte("created_at", new Date(Date.now() - 10 * 60 * 1000).toISOString())
    .select(MESSAGE_ALERT)
    .maybeSingle();
  if (!alert) return NextResponse.json({ ok: true, sent: 0 });

  // The red number for the app icon. The alert still goes out if this can't be read.
  const { data: unread } = await db.rpc("unread_for", { p_user: alert.user_id });
  // Mail shows its text too, so people know what they are answering.
  const mail = await mailOf(alert);
  const msg: Message = {
    title: alert.title,
    body: mail ? `${alert.body}\n${mail.body.slice(0, 300)}` : alert.body,
    url: alert.link,
    unread: typeof unread === "number" ? unread : undefined,
    tag: alert.id,
    answer: mail || chatOf(alert) ? "reply" : undefined,
  };
  const [web, phone] = await Promise.all([toBrowsers(db, alert.user_id, msg), toPhoneApp(db, alert.user_id, msg)]);
  return NextResponse.json({ ok: true, sent: web + phone });
}
