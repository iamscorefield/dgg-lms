// POST /api/consultation
// Public "Book a FREE consultation call" form (sign-up page pop-up).
// Saves the request, assigns a team member in turn, emails the whole
// onboarding team, and sends the person a confirmation.
import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase-admin";
import { emailLayout, nextAssignee, sendEmail, siteUrl, teamEmails } from "@/lib/onboarding";
import { DGG_WHATSAPP } from "@/lib/onboarding-config";
import { slotFromDateTime } from "@/lib/assessment";
import { openCallSlots } from "@/lib/call-slots";

const text = (max: number) => z.string().trim().max(max);

const Schema = z.object({
  fullName: text(120).min(2, "Please enter your full name"),
  email: z.string().trim().toLowerCase().email("Please enter a valid email").max(200),
  phone: text(30).regex(/^[+\d][\d\s()-]{6,}$/, "Please enter a valid phone / WhatsApp number"),
  callMethod: z.enum(["whatsapp_call", "google_meet"]),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Please pick a date"),
  preferredTime: text(20).min(1, "Please pick a time"),
  discipline: text(150).min(1, "Please enter your discipline / course of study"),
  educationLevel: text(80).min(1, "Please choose your level of education"),
  institution: text(150).min(1, "Please enter your school / institution"),
  interestedSkill: text(150).min(1, "Please choose a skill or course"),
  existingSkills: text(1000).min(1, "Tell us any digital or tech skills you have (or 'none yet')"),
  goals: text(1000).min(1, "Tell us what you want to achieve"),
  heardFrom: text(60).min(1, "Please tell us how you heard about us"),
  website: z.string().optional(), // honeypot: real people leave it empty
});

function todayInLagos() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check the form." }, { status: 400 });
  }
  const c = parsed.data;

  // Bots fill hidden fields; pretend it worked.
  if (c.website) return NextResponse.json({ success: true });

  if (c.preferredDate < todayInLagos()) {
    return NextResponse.json({ error: "Please choose today or a future date." }, { status: 400 });
  }

    // The time must be one of the team's open call slots (shared with assessment calls).
  const slot = slotFromDateTime(c.preferredDate, c.preferredTime);
  if (!slot || !(await openCallSlots()).includes(slot)) {
    return NextResponse.json(
      { error: "That time is no longer available. Please pick another time." },
      { status: 409 }
    );
  }

  const db = createAdminClient();

  // One request per email every 10 minutes (stops double-clicks and spam).
  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const { count: recent } = await db
    .from("consultation_requests")
    .select("id", { count: "exact", head: true })
    .eq("email", c.email)
    .gte("created_at", since);
  if ((recent ?? 0) > 0) {
    return NextResponse.json({ success: true, duplicate: true });
  }

  const assigned = await nextAssignee("consultation_requests");
  const { data: saved, error } = await db
    .from("consultation_requests")
    .insert({
      full_name: c.fullName,
      email: c.email,
      phone: c.phone,
      call_method: c.callMethod,
      preferred_date: c.preferredDate,
      preferred_time: c.preferredTime,
      discipline: c.discipline ?? null,
      education_level: c.educationLevel ?? null,
      institution: c.institution ?? null,
      interested_skill: c.interestedSkill,
      existing_skills: c.existingSkills ?? null,
      goals: c.goals ?? null,
      heard_from: c.heardFrom ?? null,
      assigned_email: assigned,
    })
    .select("id")
    .single();

  if (error || !saved) {
    console.error("Consultation insert failed:", error?.message);
    return NextResponse.json({ error: "We couldn't save your request. Please try again." }, { status: 500 });
  }

  const method = c.callMethod === "google_meet" ? "Google Meet (video)" : "WhatsApp call";
  const when = `${new Date(`${c.preferredDate}T12:00:00`).toLocaleDateString("en-NG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric", timeZone: "Africa/Lagos" })} at ${c.preferredTime} (Nigeria time)`;
  const digits = c.phone.replace(/\D/g, "");
  const wa = `https://wa.me/${digits.startsWith("0") ? `234${digits.slice(1)}` : digits}`;

  await Promise.all([
    sendEmail({
      to: teamEmails(),
      replyTo: c.email,
      subject: `📞 Free consultation call booked: ${c.fullName}, ${when}`,
      html: emailLayout({
        heading: "New free consultation call request",
        intro: `<strong>${c.fullName}</strong> booked a free consultation by <strong>${method}</strong> for <strong>${when}</strong>. Please call them at that time. <a href="${wa}">Open their WhatsApp</a>.`,
        rows: [
          ["Name", c.fullName],
          ["Email", c.email],
          ["Phone / WhatsApp", c.phone],
          ["Call type", method],
          ["Preferred date & time", when],
          ["Interested skill / course", c.interestedSkill],
          ["Discipline of study", c.discipline],
          ["Level of education", c.educationLevel],
          ["School / institution", c.institution],
          ["Digital / tech skills already", c.existingSkills],
          ["Goals / questions", c.goals],
          ["Heard about us from", c.heardFrom],
          ["Assigned to", assigned],
          ["Request #", saved.id],
        ],
        button: { label: "Open Onboarding Tracker", href: `${siteUrl()}/dashboard/admin/onboarding?tab=calls` },
        footer:
          c.callMethod === "google_meet"
            ? "They chose Google Meet: create a Meet link and email it to them before the call."
            : "They chose a WhatsApp call: call the number above at the chosen time.",
      }),
    }),
    sendEmail({
      to: [c.email],
      subject: "Your free DGG Academy consultation call is booked ✅",
      html: emailLayout({
        heading: "Your free consultation is booked",
        intro: `Hi ${c.fullName.split(" ")[0]}, thank you for reaching out! A DGG Academy advisor will call you by <strong>${method}</strong> on <strong>${when}</strong> to help you choose the right path.${
          c.callMethod === "google_meet" ? " We'll email you the Google Meet link before the call." : " Please keep your WhatsApp line available at that time."
        }`,
        rows: [
          ["Call type", method],
          ["Date & time", when],
          ["Interested in", c.interestedSkill],
        ],
        button: { label: "Create your account", href: `${siteUrl()}/signup` },
        footer: `Need to change the time? Message us on WhatsApp: ${DGG_WHATSAPP}.`,
      }),
    }),
  ]);

  return NextResponse.json({ success: true });
}
