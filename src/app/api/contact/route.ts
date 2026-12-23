// POST /api/contact
// Public "Contact us" form. Saves the message and emails the team.
// The contact_messages table has name, email, subject and message only, so
// the phone number and topic are added to the subject and message.
import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase-admin";
import { emailLayout, sendEmail, siteUrl, teamEmails } from "@/lib/onboarding";

const text = (max: number) => z.string().trim().max(max);

const Schema = z.object({
  name: text(120).min(2, "Please enter your full name"),
  email: z.string().trim().toLowerCase().email("Please enter a valid email").max(200),
  phone: text(30).optional().default(""),
  topic: text(80).min(1, "Please choose a topic"),
  subject: text(150).optional().default(""),
  message: text(4000).min(5, "Please write a short message"),
  website: z.string().optional(), // honeypot: real people leave it empty
});

export async function POST(req: Request) {
  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check the form." }, { status: 400 });
  }
  const c = parsed.data;
  if (c.website) return NextResponse.json({ success: true });

  const db = createAdminClient();

  // One message per email every 2 minutes (stops double-clicks and spam).
  const since = new Date(Date.now() - 2 * 60 * 1000).toISOString();
  const { count: recent } = await db
    .from("contact_messages")
    .select("id", { count: "exact", head: true })
    .eq("email", c.email)
    .gte("created_at", since);
  if ((recent ?? 0) > 0) return NextResponse.json({ success: true, duplicate: true });

  const subject = `[${c.topic}] ${c.subject || c.topic}`.slice(0, 200);
  const message = c.phone ? `${c.message}\n\nPhone / WhatsApp: ${c.phone}` : c.message;

  const { error } = await db.from("contact_messages").insert({ name: c.name, email: c.email, subject, message });
  if (error) {
    console.error("contact insert failed", error.message);
    return NextResponse.json({ error: "We couldn't send your message. Please email us instead." }, { status: 500 });
  }

  await sendEmail({
    to: teamEmails(),
    replyTo: c.email,
    subject: `New contact message: ${c.subject || c.topic} (${c.name})`,
    html: emailLayout({
      heading: "New message from the Contact page",
      intro: "Reply to this email to answer them directly.",
      rows: [
        ["Name", c.name],
        ["Email", c.email],
        ["Phone / WhatsApp", c.phone || "-"],
        ["Topic", c.topic],
        ["Subject", c.subject || "-"],
        ["Message", c.message],
      ],
      button: { label: "Open Enquiries", href: `${siteUrl()}/dashboard/admin/enquiries` },
    }),
  }).catch((e) => console.error("contact email failed", e));

  return NextResponse.json({ success: true });
}
