// src/app/api/assessment/route.ts
// Assessment-call booking for pending students and tutors.
// GET:  the caller's booking (if any), their saved phone, and the open slots.
// POST: { slot, phone } books or moves the caller's call to an open slot, then
//       emails the person (with a calendar file) and the team.
// Only the caller's own booking is touched; slots come from src/lib/assessment.ts.
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth-guards";
import { createAdminClient } from "@/lib/supabase-admin";
import { emailLayout, esc, sendEmail, siteUrl, teamEmails } from "@/lib/onboarding";
import {
  ASSESSMENT,
  assessmentSlots,
  slotIsChangeable,
  slotLabel,
  validPhone,
  whatsappLink,
} from "@/lib/assessment";

type Who = {
  full_name: string | null;
  email: string | null;
  role: string | null;
  status: string | null;
  phone: string | null;
  terms_accepted_at: string | null;
};

async function loadWho(userId: string): Promise<Who | null> {
  const { data } = await createAdminClient()
    .from("profiles")
    .select("full_name, email, role, status, phone, terms_accepted_at")
    .eq("id", userId)
    .maybeSingle();
  return (data as Who | null) ?? null;
}

/** Pending students and tutor applicants book an assessment. */
function canBook(p: Who): boolean {
  return p.role === "pending_tutor" || (p.role === "student" && p.status !== "active");
}

async function openSlots(userId: string): Promise<string[]> {
  const all = assessmentSlots();
  if (!all.length) return [];
  const { data } = await createAdminClient()
    .from("assessment_bookings")
    .select("user_id, slot_start")
    .gte("slot_start", all[0])
    .lte("slot_start", all[all.length - 1]);
  const taken = new Set(
    (data ?? []).filter((b) => b.user_id !== userId).map((b) => new Date(b.slot_start).toISOString())
  );
  return all.filter((s) => !taken.has(s));
}

export async function GET() {
  const guard = await requireUser();
  if (!guard.ok) return guard.response;
  const p = await loadWho(guard.user.id);
  if (!p || !canBook(p)) return NextResponse.json({ allowed: false });

  const [{ data: booking }, slots] = await Promise.all([
    createAdminClient()
      .from("assessment_bookings")
      .select("slot_start, phone")
      .eq("user_id", guard.user.id)
      .maybeSingle(),
    openSlots(guard.user.id),
  ]);

  return NextResponse.json({
    allowed: true,
    booking: booking ? { slot: new Date(booking.slot_start).toISOString(), phone: booking.phone } : null,
    phone: booking?.phone ?? p.phone ?? "",
    slots,
    slotMinutes: ASSESSMENT.slotMinutes,
  });
}

/** A one-event calendar file so the call lands in the person's calendar. */
function icsFile(slot: string, uid: string): Buffer {
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const start = new Date(slot);
  const end = new Date(start.getTime() + ASSESSMENT.slotMinutes * 60000);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//DGG Academy//Assessment//EN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:assessment-${uid}@dglobalgrowthfield.com`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(end)}`,
    "SUMMARY:DGG Academy assessment call",
    "DESCRIPTION:A short call with the DGG Academy team. We will call or WhatsApp you at this time.",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return Buffer.from(lines.join("\r\n"), "utf8");
}

export async function POST(req: Request) {
  const guard = await requireUser();
  if (!guard.ok) return guard.response;
  const p = await loadWho(guard.user.id);
  if (!p || !canBook(p)) {
    return NextResponse.json({ error: "Assessment booking isn't open for this account." }, { status: 403 });
  }

  const body = (await req.json().catch(() => null)) as { slot?: unknown; phone?: unknown } | null;
  const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
  const slotIn = typeof body?.slot === "string" ? body.slot : "";
  if (!validPhone(phone)) {
    return NextResponse.json({ error: "Please enter a valid phone or WhatsApp number." }, { status: 400 });
  }
  const slot = Number.isNaN(Date.parse(slotIn)) ? "" : new Date(slotIn).toISOString();
  const open = await openSlots(guard.user.id);
  if (!slot || !open.includes(slot)) {
    return NextResponse.json({ error: "That time is no longer available. Please pick another." }, { status: 409 });
  }

  const db = createAdminClient();
  const { data: existing } = await db
    .from("assessment_bookings")
    .select("slot_start, phone")
    .eq("user_id", guard.user.id)
    .maybeSingle();
  const oldSlot = existing ? new Date(existing.slot_start).toISOString() : null;
  if (oldSlot && oldSlot !== slot && !slotIsChangeable(oldSlot)) {
    return NextResponse.json(
      { error: "Your call is less than 2 hours away, so it can't be moved now. Please message us instead." },
      { status: 400 }
    );
  }
  if (oldSlot === slot && existing?.phone === phone) {
    return NextResponse.json({ ok: true, booking: { slot, phone } });
  }

  const now = new Date().toISOString();
  const { error } = await db
    .from("assessment_bookings")
    .upsert({ user_id: guard.user.id, slot_start: slot, phone, updated_at: now }, { onConflict: "user_id" });
  if (error) {
    const taken = error.code === "23505";
    return NextResponse.json(
      { error: taken ? "Someone just booked that time. Please pick another." : "Couldn't save your booking. Please try again." },
      { status: taken ? 409 : 500 }
    );
  }

  // Keep the number on their profile too, if they hadn't added one.
  if (!p.phone) await db.from("profiles").update({ phone }).eq("id", guard.user.id);

  // Emails only when the time changes (a phone-only edit just saves).
  if (oldSlot !== slot) {
    const isTutor = p.role === "pending_tutor";
    const kind = isTutor ? "Tutor" : "Student";
    const name = p.full_name || p.email || "there";
    const when = slotLabel(slot);
    const moved = Boolean(oldSlot);
    const signed = Boolean(p.terms_accepted_at);

    const jobs: Promise<unknown>[] = [];
    if (p.email) {
      jobs.push(
        sendEmail({
          to: [p.email],
          subject: moved ? `Your DGG Academy assessment call has moved: ${when}` : `Your DGG Academy assessment call: ${when}`,
          html: emailLayout({
            heading: moved ? "Your assessment call has moved" : "Your assessment call is booked",
            intro: `Hi ${esc(name.split(" ")[0])}, thanks for booking. It's a short ${ASSESSMENT.slotMinutes}-minute call so we can get to know you and get your account approved. Our team will call or WhatsApp you at this time.${signed ? "" : " Before the call, please agree to the Terms on your pending page."}`,
            rows: [
              ["When", when],
              ["We'll contact you on", phone],
              ["Terms", signed ? "Agreed" : "Not yet agreed"],
            ],
            button: { label: "Open my pending page", href: `${siteUrl()}${isTutor ? "/pending-approval" : "/dashboard/student/pending"}` },
            footer: "Need a different time? You can change it on your pending page up to 2 hours before the call. The calendar file attached adds the call to your calendar.",
          }),
          attachments: [{ filename: "dgg-assessment-call.ics", content: icsFile(slot, guard.user.id) }],
        })
      );
    }
    const wa = whatsappLink(phone, `Hi ${name.split(" ")[0]}, this is DGG Academy about your assessment call on ${when}.`);
    jobs.push(
      sendEmail({
        to: teamEmails(),
        subject: `${moved ? "Assessment moved" : "Assessment booked"}: ${p.full_name || p.email} (${kind}), ${when}`,
        html: emailLayout({
          heading: `${kind} ${moved ? "moved their" : "booked an"} assessment call`,
          intro: signed
            ? `Terms agreed (consent ticked). This ${kind.toLowerCase()} is ready for approval after the assessment call.`
            : `This ${kind.toLowerCase()} has booked a call but hasn't agreed to the Terms yet.`,
          rows: [
            ["Name", p.full_name],
            ["Email", p.email],
            ["Phone / WhatsApp", phone],
            ["Account", kind],
            ["Call time", when],
            ["Previous time", moved && oldSlot ? slotLabel(oldSlot) : null],
            ["Terms / consent", signed ? `Agreed (${new Date(p.terms_accepted_at!).toLocaleString("en-NG", { timeZone: "Africa/Lagos" })})` : "Not yet"],
          ],
          button: wa
            ? { label: "Message on WhatsApp", href: wa }
            : { label: isTutor ? "Open Manage Tutors" : "Open Manage Students", href: `${siteUrl()}/dashboard/admin/${isTutor ? "tutors" : "students"}` },
        }),
      })
    );
    await Promise.allSettled(jobs);
  }

  return NextResponse.json({ ok: true, booking: { slot, phone } });
}
