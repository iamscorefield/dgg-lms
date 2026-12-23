// POST /api/mentorship-request
// Public "Request mentorship" form. Saves the request and emails the team
// (and the chosen tutor, if there is one) so someone follows up.
import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase-admin";
import { emailLayout, sendEmail, siteUrl, teamEmails } from "@/lib/onboarding";

const text = (max: number) => z.string().trim().max(max);

const Schema = z.object({
  tutorId: z.string().uuid().nullable().optional(),
  trackSlug: text(80).nullable().optional(),
  name: text(120).min(2, "Please enter your full name"),
  email: z.string().trim().toLowerCase().email("Please enter a valid email").max(200),
  phone: text(30).optional().default(""),
  schedule: text(200).optional().default(""),
  goal: text(2000).min(5, "Tell us what you want to learn"),
  website: z.string().optional(), // honeypot
});

export async function POST(req: Request) {
  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check the form." }, { status: 400 });
  }
  const c = parsed.data;
  if (c.website) return NextResponse.json({ success: true });

  const db = createAdminClient();

  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const { count: recent } = await db
    .from("mentorship_requests")
    .select("id", { count: "exact", head: true })
    .eq("student_email", c.email)
    .gte("created_at", since);
  if ((recent ?? 0) > 0) return NextResponse.json({ success: true, duplicate: true });

  // Only link a real, active tutor.
  let tutor: { id: string; full_name: string | null; email: string | null } | null = null;
  if (c.tutorId) {
    const { data } = await db
      .from("profiles")
      .select("id, full_name, email, role, status")
      .eq("id", c.tutorId)
      .maybeSingle();
    if (data?.role === "tutor" && data.status === "active") tutor = data;
  }

  const { error } = await db.from("mentorship_requests").insert({
    tutor_id: tutor?.id ?? null,
    track_slug: c.trackSlug || null,
    student_name: c.name,
    student_email: c.email,
    student_phone: c.phone || null,
    preferred_schedule: c.schedule || null,
    learning_goal: c.goal,
    status: "pending",
  });
  if (error) {
    console.error("mentorship insert failed", error.message);
    return NextResponse.json({ error: "We couldn't send your request. Please try again." }, { status: 500 });
  }

  const rows: [string, string | null][] = [
    ["Name", c.name],
    ["Email", c.email],
    ["Phone / WhatsApp", c.phone || "-"],
    ["Tutor", tutor?.full_name ?? "Any tutor"],
    ["Track", c.trackSlug || "-"],
    ["Best times", c.schedule || "-"],
    ["What they want to learn", c.goal],
  ];
  const to = [...teamEmails(), ...(tutor?.email ? [tutor.email] : [])];
  await sendEmail({
    to,
    replyTo: c.email,
    subject: `New mentorship request: ${c.name}`,
    html: emailLayout({
      heading: "New mentorship request",
      intro: "Someone asked for mentorship on the website. Reply to this email to contact them.",
      rows,
      button: { label: "Open Enquiries", href: `${siteUrl()}/dashboard/admin/enquiries` },
    }),
  }).catch((e) => console.error("mentorship email failed", e));

  return NextResponse.json({ success: true });
}
